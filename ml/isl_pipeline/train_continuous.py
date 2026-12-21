"""
Continuous ISL Fingerspelling Training & Architecture Comparison Pipeline:
  - Compares BiLSTM + CTC vs Temporal Transformer Encoder + CTC
  - Trains on signer-independent train/val splits and evaluates CER on unseen test signer
  - Measures inference latency, per-signer CER, and failure examples
"""
import argparse
import json
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Tuple

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader, Dataset

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
DATA_ISL = REPO_ROOT / "data" / "isl"
MODELS_OUT = REPO_ROOT / "images" / "app" / "models"
MODELS_OUT.mkdir(parents=True, exist_ok=True)


def levenshtein_distance(a: List[str], b: List[str]) -> int:
    dp = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        prev = dp[0]
        dp[0] = i
        for j, cb in enumerate(b, 1):
            cur = dp[j]
            dp[j] = prev if ca == cb else 1 + min(prev, dp[j], dp[j - 1])
            prev = cur
    return dp[-1]


def compute_cer(refs: List[str], hyps: List[str]) -> Tuple[float, int, int]:
    total_edits, total_chars = 0, 0
    for r, h in zip(refs, hyps):
        total_edits += levenshtein_distance(list(r), list(h))
        total_chars += max(1, len(r))
    return total_edits / max(1, total_chars), total_edits, total_chars


class ContinuousPoseDataset(Dataset):
    def __init__(self, records: List[dict], char_to_idx: dict, use_pose: bool = True):
        self.items = []
        self.char_to_idx = char_to_idx
        self.use_pose = use_pose
        for rec in records:
            npz_path = REPO_ROOT / rec["pose_path"]
            if not npz_path.exists():
                continue
            text = rec.get("translated_sentence", "")
            if not text:
                continue
            target = [char_to_idx[c] for c in text if c in char_to_idx]
            if not target:
                continue
            self.items.append((npz_path, target, text, rec.get("signer_id", "unknown"), rec["sample_id"]))

    def __len__(self):
        return len(self.items)

    def __getitem__(self, idx):
        npz_path, target, text, signer_id, sample_id = self.items[idx]
        d = np.load(npz_path)
        feats = d["hand_features"]  # (T, 126)
        if self.use_pose and "pose_features" in d:
            feats = np.concatenate([feats, d["pose_features"]], axis=-1)  # (T, 258)
        return (
            torch.from_numpy(feats.astype(np.float32)),
            torch.tensor(target, dtype=torch.long),
            text,
            signer_id,
            sample_id,
        )


def collate_ctc(batch):
    seqs, targets, texts, signers, sample_ids = zip(*batch)
    in_lens = torch.tensor([s.shape[0] for s in seqs], dtype=torch.long)
    tgt_lens = torch.tensor([t.shape[0] for t in targets], dtype=torch.long)
    max_t = int(in_lens.max())
    feat_dim = seqs[0].shape[1]
    padded = torch.zeros(len(seqs), max_t, feat_dim, dtype=torch.float32)
    mask = torch.ones(len(seqs), max_t, dtype=torch.bool)  # True = padded
    for i, s in enumerate(seqs):
        padded[i, : s.shape[0]] = s
        mask[i, : s.shape[0]] = False
    concat_targets = torch.cat(targets)
    return padded, mask, in_lens, concat_targets, tgt_lens, texts, signers, sample_ids


class BiLSTMCTC(nn.Module):
    def __init__(self, input_dim: int, num_classes: int, hidden_dim: int = 160):
        super().__init__()
        self.proj = nn.Sequential(nn.Linear(input_dim, hidden_dim), nn.LayerNorm(hidden_dim), nn.ReLU(), nn.Dropout(0.15))
        self.rnn = nn.LSTM(hidden_dim, hidden_dim, num_layers=2, batch_first=True, bidirectional=True, dropout=0.2)
        self.head = nn.Linear(hidden_dim * 2, num_classes)

    def forward(self, x, pad_mask=None):
        h = self.proj(x)
        h, _ = self.rnn(h)
        return self.head(h)


class PositionalEncoding(nn.Module):
    def __init__(self, d_model: int, max_len: int = 512):
        super().__init__()
        pe = torch.zeros(max_len, d_model)
        pos = torch.arange(0, max_len, dtype=torch.float32).unsqueeze(1)
        div = torch.exp(torch.arange(0, d_model, 2, dtype=torch.float32) * (-np.log(10000.0) / d_model))
        pe[:, 0::2] = torch.sin(pos * div)
        pe[:, 1::2] = torch.cos(pos * div)
        self.register_buffer("pe", pe.unsqueeze(0))

    def forward(self, x):
        return x + self.pe[:, : x.size(1)]


class TransformerCTC(nn.Module):
    def __init__(self, input_dim: int, num_classes: int, d_model: int = 160, nhead: int = 4, num_layers: int = 3):
        super().__init__()
        self.proj = nn.Sequential(nn.Linear(input_dim, d_model), nn.LayerNorm(d_model), nn.Dropout(0.1))
        self.pos_enc = PositionalEncoding(d_model)
        enc_layer = nn.TransformerEncoderLayer(
            d_model=d_model, nhead=nhead, dim_feedforward=d_model * 2, dropout=0.1, batch_first=True, norm_first=True
        )
        self.encoder = nn.TransformerEncoder(enc_layer, num_layers=num_layers)
        self.head = nn.Linear(d_model, num_classes)

    def forward(self, x, pad_mask=None):
        h = self.pos_enc(self.proj(x))
        h = self.encoder(h, src_key_padding_mask=pad_mask)
        return self.head(h)


def greedy_ctc_decode(logits: torch.Tensor, in_lens: torch.Tensor, idx_to_char: dict) -> List[str]:
    preds = logits.argmax(dim=-1).cpu().numpy()
    decoded = []
    for i, length in enumerate(in_lens.tolist()):
        prev = 0
        chars = []
        for tok in preds[i, :length]:
            if tok != 0 and tok != prev:
                chars.append(idx_to_char.get(int(tok), ""))
            prev = tok
        decoded.append("".join(chars))
    return decoded


def evaluate_model(model, loader, idx_to_char, device):
    model.eval()
    refs, hyps, signers_all, ids_all = [], [], [], []
    latencies_ms = []
    with torch.no_grad():
        for x, mask, in_lens, _, _, texts, signers, sample_ids in loader:
            t0 = time.perf_counter()
            logits = model(x.to(device), mask.to(device))
            latencies_ms.append((time.perf_counter() - t0) * 1000.0)
            preds = greedy_ctc_decode(logits, in_lens, idx_to_char)
            refs.extend(texts)
            hyps.extend(preds)
            signers_all.extend(signers)
            ids_all.extend(sample_ids)

    cer, edits, total_chars = compute_cer(refs, hyps)
    per_signer = {}
    for s in sorted(set(signers_all)):
        s_refs = [r for r, sg in zip(refs, signers_all) if sg == s]
        s_hyps = [h for h, sg in zip(hyps, signers_all) if sg == s]
        s_cer, _, _ = compute_cer(s_refs, s_hyps)
        per_signer[s] = {"samples": len(s_refs), "cer": round(s_cer, 4)}

    examples = [
        {"sample_id": sid, "signer": sg, "ref": r, "hyp": h}
        for sid, sg, r, h in list(zip(ids_all, signers_all, refs, hyps))[:15]
    ]
    return {
        "cer": round(cer, 4),
        "totalEdits": edits,
        "totalChars": total_chars,
        "samples": len(refs),
        "meanBatchLatencyMs": round(float(np.mean(latencies_ms)), 2) if latencies_ms else 0.0,
        "perSigner": per_signer,
        "samplePredictions": examples,
    }


def train_arch(arch_name: str, model, train_loader, val_loader, idx_to_char, epochs: int, lr: float, device, patience: int = 15):
    optimizer = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="min", factor=0.5, patience=6)
    ctc_loss = nn.CTCLoss(blank=0, zero_infinity=True)
    best_val_cer = 1e9
    best_state = None
    history = []
    no_improve = 0

    for epoch in range(1, epochs + 1):
        model.train()
        total_loss = 0.0
        for x, mask, in_lens, tgts, tgt_lens, _, _, _ in train_loader:
            optimizer.zero_grad()
            logits = model(x.to(device), mask.to(device))
            log_probs = F.log_softmax(logits, dim=-1).transpose(0, 1)  # (T, B, C)
            loss = ctc_loss(log_probs, tgts.to(device), in_lens, tgt_lens)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 2.0)
            optimizer.step()
            total_loss += float(loss.item())

        avg_loss = total_loss / max(1, len(train_loader))
        val_metrics = evaluate_model(model, val_loader, idx_to_char, device)
        scheduler.step(avg_loss)
        history.append({"epoch": epoch, "trainLoss": round(avg_loss, 4), "valCer": val_metrics["cer"]})
        if epoch % 5 == 0 or epoch == 1 or val_metrics["cer"] < best_val_cer:
            print(f"[{arch_name}] Epoch {epoch}/{epochs} | loss={avg_loss:.4f} | val_CER={val_metrics['cer']:.4f}", flush=True)
        if val_metrics["cer"] < best_val_cer:
            best_val_cer = val_metrics["cer"]
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}
            no_improve = 0
        else:
            no_improve += 1
            if no_improve >= patience and epoch >= 30:
                print(f"[{arch_name}] Early stopping at epoch {epoch} (best_val_CER={best_val_cer:.4f})", flush=True)
                break

    if best_state is not None:
        model.load_state_dict(best_state)
    return model, best_val_cer, history


def main():
    parser = argparse.ArgumentParser(description="Train & compare BiLSTM vs Transformer CTC on ISL-Fingerspelling.")
    parser.add_argument("--epochs", type=int, default=20)
    parser.add_argument("--batch-size", type=int, default=16)
    parser.add_argument("--lr", type=float, default=1e-3)
    args = parser.parse_args()

    ann_path = DATA_ISL / "annotations" / "isl_fingerspelling_normalized.jsonl"
    records = [json.loads(line) for line in ann_path.open("r", encoding="utf-8")]

    all_chars = sorted({c for r in records for c in r.get("translated_sentence", "")})
    vocab = ["<BLANK>"] + all_chars
    char_to_idx = {c: i for i, c in enumerate(vocab)}
    idx_to_char = {i: c for i, c in enumerate(vocab)}

    train_recs = [r for r in records if r["split"] == "train"]
    val_recs = [r for r in records if r["split"] == "val"]
    test_recs = [r for r in records if r["split"] == "test"]

    train_ds = ContinuousPoseDataset(train_recs, char_to_idx)
    val_ds = ContinuousPoseDataset(val_recs, char_to_idx)
    test_ds = ContinuousPoseDataset(test_recs, char_to_idx)

    if len(train_ds) == 0 or len(test_ds) == 0:
        raise RuntimeError(f"Insufficient extracted pose sequences: train={len(train_ds)}, val={len(val_ds)}, test={len(test_ds)}")

    input_dim = train_ds[0][0].shape[1]
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    train_loader = DataLoader(train_ds, batch_size=args.batch_size, shuffle=True, collate_fn=collate_ctc)
    val_loader = DataLoader(val_ds, batch_size=args.batch_size, collate_fn=collate_ctc)
    test_loader = DataLoader(test_ds, batch_size=args.batch_size, collate_fn=collate_ctc)

    bilstm = BiLSTMCTC(input_dim, len(vocab)).to(device)
    bilstm, bilstm_val_cer, bilstm_hist = train_arch("BiLSTM", bilstm, train_loader, val_loader, idx_to_char, args.epochs, args.lr, device)
    bilstm_test = evaluate_model(bilstm, test_loader, idx_to_char, device)

    transformer = TransformerCTC(input_dim, len(vocab)).to(device)
    transformer, tf_val_cer, tf_hist = train_arch("Transformer", transformer, train_loader, val_loader, idx_to_char, args.epochs, args.lr, device)
    tf_test = evaluate_model(transformer, test_loader, idx_to_char, device)

    best_name, best_model, best_test = (
        ("bilstm_ctc", bilstm, bilstm_test) if bilstm_test["cer"] <= tf_test["cer"] else ("transformer_ctc", transformer, tf_test)
    )

    ckpt_path = MODELS_OUT / "continuous_fs_ctc.pt"
    torch.save({"arch": best_name, "input_dim": input_dim, "vocab": vocab, "state_dict": best_model.state_dict()}, ckpt_path)

    meta = {
        "modelVersion": f"isl-fs-{best_name}-v1.0.0",
        "architecture": best_name,
        "dataset": "kirandevraj/ISL-Fingerspelling",
        "inputDim": input_dim,
        "vocabSize": len(vocab),
        "trainSamples": len(train_ds),
        "valSamples": len(val_ds),
        "testSamples": len(test_ds),
        "unseenSignerTestCER": best_test["cer"],
        "trainedAt": datetime.now(timezone.utc).isoformat(),
    }
    (MODELS_OUT / "continuous_fs_metadata.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")

    eval_report = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "dataset": "kirandevraj/ISL-Fingerspelling",
        "splitStrategy": "signer_independent_test (signer_split.csv) + video_grouped_val",
        "selectedBestModel": best_name,
        "bilstm": {"bestValCER": bilstm_val_cer, "unseenSignerTest": bilstm_test, "history": bilstm_hist},
        "transformer": {"bestValCER": tf_val_cer, "unseenSignerTest": tf_test, "history": tf_hist},
    }
    (DATA_ISL / "reports" / "continuous_eval_report.json").write_text(json.dumps(eval_report, indent=2), encoding="utf-8")
    print(f"Best model: {best_name} | BiLSTM test CER={bilstm_test['cer']} | Transformer test CER={tf_test['cer']}")


if __name__ == "__main__":
    main()
