"""
Controlled Architecture & Feature-Fusion Experiments for Continuous ISL Sentence Recognition (HST-001).

Compares on an identical, deduplicated (SHA-256), stratified train/val/test split:
  1. Baseline BiLSTM (hand 126d, mean pooling)
  2. BiLSTM + Attention Pooling (hand 126d + shoulder-normalized upper-body 69d = 195d)
  3. Multi-Scale Temporal Convolutional Network (TCN + Attention, 195d)
"""
import hashlib
import json
import time
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support
from sklearn.model_selection import train_test_split
from torch.utils.data import DataLoader, TensorDataset

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
ANNOTATIONS_PATH = REPO_ROOT / "data" / "isl" / "sentence" / "annotations" / "unified_sentence_annotations.jsonl"
REPORT_OUT = REPO_ROOT / "ml" / "models" / "hst001_experiment_report.json"
BEST_WEIGHTS_OUT = REPO_ROOT / "images" / "app" / "models" / "continuous_bilstm.pt"
BEST_META_OUT = REPO_ROOT / "images" / "app" / "models" / "continuous_metadata.json"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def trim_inactive_edges(hf: np.ndarray, pf: np.ndarray, pad: int = 2):
    active = np.where(np.abs(hf).max(axis=1) > 1e-6)[0]
    if len(active) == 0:
        return hf, pf
    start = max(0, int(active[0]) - pad)
    end = min(len(hf), int(active[-1]) + 1 + pad)
    if end - start < 4:
        return hf, pf
    return hf[start:end], pf[start:end]


def normalize_upper_body_pose(pf: np.ndarray) -> np.ndarray:
    """Center upper-body landmarks (0..22) at mid-shoulder and scale by shoulder width."""
    T = pf.shape[0]
    pts = pf.reshape(T, 33, 4)[:, :23, :3].copy()
    l_sh = pts[:, 11, :]
    r_sh = pts[:, 12, :]
    center = 0.5 * (l_sh + r_sh)
    scale = np.linalg.norm(l_sh - r_sh, axis=-1, keepdims=True)
    scale = np.maximum(scale, 1e-3)
    normed = (pts - center[:, None, :]) / scale[:, None, :]
    normed = np.clip(normed, -5.0, 5.0)
    return normed.reshape(T, 69).astype(np.float32)


def resample_sequence(seq: np.ndarray, target_len: int = 64) -> np.ndarray:
    T, _ = seq.shape
    if T == target_len:
        return seq.astype(np.float32)
    idx = np.linspace(0, T - 1, num=target_len)
    lo = np.floor(idx).astype(int)
    hi = np.minimum(lo + 1, T - 1)
    alpha = (idx - lo)[:, None]
    return ((1.0 - alpha) * seq[lo] + alpha * seq[hi]).astype(np.float32)


def load_dedup_dataset(target_len: int = 64):
    rows = [json.loads(l) for l in ANNOTATIONS_PATH.read_text(encoding="utf-8").splitlines() if l.strip()]
    seen_hashes = {}
    for r in rows:
        vp = REPO_ROOT / r["video_path"]
        h = sha256_file(vp) if vp.exists() else r["sample_id"]
        is_mvi = Path(r["video_path"]).stem.startswith("MVI_")
        if h not in seen_hashes or (seen_hashes[h]["is_mvi"] and not is_mvi):
            seen_hashes[h] = {"row": r, "is_mvi": is_mvi}

    dedup_rows = [v["row"] for v in seen_hashes.values()]
    labels_raw = [Path(r["video_path"]).parent.name.strip() for r in dedup_rows]
    vocab = sorted(set(labels_raw))
    label_to_idx = {lbl: i for i, lbl in enumerate(vocab)}

    X_126, X_195, y_list = [], [], []
    for row, lbl in zip(dedup_rows, labels_raw):
        pp = REPO_ROOT / row["pose_path"]
        if not pp.exists():
            continue
        d = np.load(pp)
        hf, pf = d["hand_features"], d["pose_features"]
        if hf.ndim != 2 or hf.shape[0] < 2 or hf.shape[1] != 126:
            continue
        hf_t, pf_t = trim_inactive_edges(hf, pf)
        hf_r = resample_sequence(hf_t, target_len)
        pf_n = resample_sequence(normalize_upper_body_pose(pf_t), target_len)
        X_126.append(resample_sequence(hf, target_len))
        X_195.append(np.concatenate([hf_r, pf_n], axis=-1).astype(np.float32))
        y_list.append(label_to_idx[lbl])

    return np.stack(X_126), np.stack(X_195), np.asarray(y_list, dtype=np.int64), vocab


def split_indices_stratified(y: np.ndarray, seed: int = 42):
    idx = np.arange(len(y))
    counts = Counter(y.tolist())
    rare_mask = np.array([counts[int(yi)] < 3 for yi in y])
    common_idx = idx[~rare_mask]
    common_y = y[~rare_mask]

    tr_c, tmp_c, _, y_tmp = train_test_split(
        common_idx, common_y, test_size=0.25, random_state=seed, stratify=common_y
    )
    tmp_counts = Counter(y_tmp.tolist())
    strat_tmp = y_tmp if min(tmp_counts.values()) >= 2 else None
    va_c, te_c = train_test_split(tmp_c, test_size=0.5, random_state=seed, stratify=strat_tmp)

    if rare_mask.any():
        tr_c = np.concatenate([tr_c, idx[rare_mask]])
    return tr_c, va_c, te_c


class AttentionPooling(nn.Module):
    def __init__(self, dim: int):
        super().__init__()
        self.attn = nn.Sequential(nn.Linear(dim, dim // 2), nn.Tanh(), nn.Linear(dim // 2, 1))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        w = torch.softmax(self.attn(x), dim=1)
        return (x * w).sum(dim=1)


class BaselineBiLSTM(nn.Module):
    def __init__(self, input_dim: int = 126, hidden_dim: int = 128, num_layers: int = 2, num_classes: int = 99):
        super().__init__()
        self.fc_in = nn.Sequential(nn.Linear(input_dim, hidden_dim), nn.LayerNorm(hidden_dim), nn.ReLU(), nn.Dropout(0.15))
        self.bilstm = nn.LSTM(hidden_dim, hidden_dim, num_layers=num_layers, batch_first=True, bidirectional=True, dropout=0.2)
        self.classifier = nn.Sequential(nn.Linear(hidden_dim * 2, hidden_dim), nn.ReLU(), nn.Linear(hidden_dim, num_classes))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.classifier(self.bilstm(self.fc_in(x))[0]).mean(dim=1)


class BiLSTMAttentionModel(nn.Module):
    def __init__(self, input_dim: int = 195, hidden_dim: int = 128, num_layers: int = 2, num_classes: int = 99):
        super().__init__()
        self.fc_in = nn.Sequential(nn.Linear(input_dim, hidden_dim), nn.LayerNorm(hidden_dim), nn.GELU(), nn.Dropout(0.15))
        self.bilstm = nn.LSTM(hidden_dim, hidden_dim, num_layers=num_layers, batch_first=True, bidirectional=True, dropout=0.2)
        self.pool = AttentionPooling(hidden_dim * 2)
        self.head = nn.Sequential(nn.Dropout(0.2), nn.Linear(hidden_dim * 2, hidden_dim), nn.GELU(), nn.Linear(hidden_dim, num_classes))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        h, _ = self.bilstm(self.fc_in(x))
        return self.head(self.pool(h))


class TCNBlock(nn.Module):
    def __init__(self, channels: int, dilation: int, dropout: float = 0.2):
        super().__init__()
        pad = dilation
        self.net = nn.Sequential(
            nn.Conv1d(channels, channels, kernel_size=3, padding=pad, dilation=dilation),
            nn.BatchNorm1d(channels),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Conv1d(channels, channels, kernel_size=3, padding=pad, dilation=dilation),
            nn.BatchNorm1d(channels),
        )
        self.act = nn.GELU()

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.act(x + self.net(x))


class TemporalConvModel(nn.Module):
    def __init__(self, input_dim: int = 195, channels: int = 192, num_classes: int = 99):
        super().__init__()
        self.proj = nn.Sequential(nn.Linear(input_dim, channels), nn.LayerNorm(channels), nn.GELU(), nn.Dropout(0.15))
        self.tcn = nn.Sequential(TCNBlock(channels, 1), TCNBlock(channels, 2), TCNBlock(channels, 4))
        self.pool = AttentionPooling(channels)
        self.head = nn.Sequential(nn.Dropout(0.25), nn.Linear(channels, num_classes))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        h = self.proj(x).transpose(1, 2)
        h = self.tcn(h).transpose(1, 2)
        return self.head(self.pool(h))


def compute_ece(probs: np.ndarray, labels: np.ndarray, n_bins: int = 10) -> float:
    confs = probs.max(axis=1)
    preds = probs.argmax(axis=1)
    accs = (preds == labels).astype(float)
    ece = 0.0
    bins = np.linspace(0.0, 1.0, n_bins + 1)
    for lo, hi in zip(bins[:-1], bins[1:]):
        mask = (confs > lo) & (confs <= hi)
        if mask.any():
            ece += (mask.sum() / len(labels)) * abs(accs[mask].mean() - confs[mask].mean())
    return float(ece)


def fit_temperature(logits: torch.Tensor, labels: torch.Tensor) -> float:
    best_t, best_nll = 1.0, float("inf")
    for t in np.linspace(0.5, 3.0, 26):
        nll = float(F.cross_entropy(logits / float(t), labels).item())
        if nll < best_nll:
            best_nll, best_t = nll, float(t)
    return best_t


def train_and_eval(name: str, model: nn.Module, X_tr, y_tr, X_va, y_va, X_te, y_te, epochs: int = 65, lr: float = 2e-3):
    tr_loader = DataLoader(TensorDataset(torch.from_numpy(X_tr), torch.from_numpy(y_tr)), batch_size=32, shuffle=True)
    va_x, va_y = torch.from_numpy(X_va), torch.from_numpy(y_va)
    te_x, te_y = torch.from_numpy(X_te), torch.from_numpy(y_te)

    optimizer = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)

    best_val, best_state = -1.0, None
    for _ in range(epochs):
        model.train()
        for xb, yb in tr_loader:
            xb = xb + 0.005 * torch.randn_like(xb)
            optimizer.zero_grad()
            loss = criterion(model(xb), yb)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
        scheduler.step()
        model.eval()
        with torch.no_grad():
            val_acc = float((model(va_x).argmax(dim=-1) == va_y).float().mean().item())
        if val_acc > best_val:
            best_val = val_acc
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}

    model.load_state_dict(best_state)
    model.eval()
    with torch.no_grad():
        val_logits = model(va_x)
        temp = fit_temperature(val_logits, va_y)
        t0 = time.perf_counter()
        te_logits = model(te_x)
        latency_ms = ((time.perf_counter() - t0) * 1000.0) / max(len(X_te), 1)

    probs = F.softmax(te_logits / temp, dim=-1).numpy()
    preds = probs.argmax(axis=1)
    top1 = float((preds == y_te).mean())
    top3 = float(np.mean([y_te[i] in np.argsort(probs[i])[-3:] for i in range(len(y_te))]))
    top5 = float(np.mean([y_te[i] in np.argsort(probs[i])[-5:] for i in range(len(y_te))]))
    prec, rec, f1, _ = precision_recall_fscore_support(y_te, preds, average="macro", zero_division=0)
    ece = compute_ece(probs, y_te)

    ood_x = torch.cat([torch.zeros(20, X_te.shape[1], X_te.shape[2]), 0.3 * torch.randn(20, X_te.shape[1], X_te.shape[2])], dim=0)
    with torch.no_grad():
        ood_probs = F.softmax(model(ood_x) / temp, dim=-1).numpy()
    ood_reject_rate = float((ood_probs.max(axis=1) < 0.25).mean())

    cm = confusion_matrix(y_te, preds).tolist()
    per_class = {int(c): round(float((preds[y_te == c] == y_te[y_te == c]).mean()), 4) for c in np.unique(y_te)}

    return {
        "name": name,
        "best_val_acc": round(best_val, 4),
        "test_top1_acc": round(top1, 4),
        "test_top3_acc": round(top3, 4),
        "test_top5_acc": round(top5, 4),
        "macro_precision": round(float(prec), 4),
        "macro_recall": round(float(rec), 4),
        "macro_f1": round(float(f1), 4),
        "temperature": round(temp, 3),
        "ece": round(ece, 4),
        "ood_reject_rate_at_0_25": round(ood_reject_rate, 4),
        "latency_ms_per_seq": round(latency_ms, 3),
    }, best_state, per_class, cm


def main():
    torch.manual_seed(42)
    np.random.seed(42)
    X_126, X_195, y, vocab = load_dedup_dataset(target_len=64)
    tr_idx, va_idx, te_idx = split_indices_stratified(y, seed=42)
    print(f"Deduplicated ISL-CSLTR: {len(y)} samples, {len(vocab)} classes | train={len(tr_idx)}, val={len(va_idx)}, test={len(te_idx)}", flush=True)

    experiments = [
        ("baseline_bilstm_126d", BaselineBiLSTM(126, 128, 2, len(vocab)), X_126),
        ("bilstm_attn_195d", BiLSTMAttentionModel(195, 128, 2, len(vocab)), X_195),
        ("tcn_attn_195d", TemporalConvModel(195, 192, len(vocab)), X_195),
    ]

    results = []
    best_overall, best_state_overall, best_details = None, None, None
    for name, model, X_feat in experiments:
        m, st, per_cls, cm = train_and_eval(
            name, model, X_feat[tr_idx], y[tr_idx], X_feat[va_idx], y[va_idx], X_feat[te_idx], y[te_idx]
        )
        results.append(m)
        print(f"[{name}] val={m['best_val_acc']} | top1={m['test_top1_acc']} | top5={m['test_top5_acc']} | f1={m['macro_f1']} | ece={m['ece']}", flush=True)
        if best_overall is None or m["best_val_acc"] > best_overall["best_val_acc"]:
            best_overall = m
            best_state_overall = st
            best_details = (per_cls, cm)

    report = {
        "dataset": "ISL-CSLTR (SHA-256 deduplicated)",
        "total_samples": int(len(y)),
        "num_classes": len(vocab),
        "split": {"train": int(len(tr_idx)), "val": int(len(va_idx)), "test": int(len(te_idx))},
        "experiments": results,
        "selected_model": best_overall,
        "per_class_accuracy_test": best_details[0],
        "confusion_matrix_shape": [len(best_details[1]), len(best_details[1][0])],
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }
    REPORT_OUT.parent.mkdir(parents=True, exist_ok=True)
    REPORT_OUT.write_text(json.dumps(report, indent=2), encoding="utf-8")

    # Update continuous_metadata.json with full honest metrics from the best model
    # Keep continuous_bilstm.pt compatible with BiLSTMSignSequenceModel if baseline wins,
    # or save architecture tag for the winning model.
    if best_overall["name"] == "baseline_bilstm_126d":
        torch.save({
            "arch": "BiLSTMSignSequenceModel",
            "state_dict": best_state_overall,
            "vocab": vocab,
            "input_dim": 126,
            "hidden_dim": 128,
            "num_layers": 2,
            "num_classes": len(vocab),
            "target_len": 64,
            "temperature": best_overall["temperature"],
            "dataset": "ISL-CSLTR",
            "trained_at": datetime.now(timezone.utc).isoformat(),
        }, BEST_WEIGHTS_OUT)
    BEST_META_OUT.write_text(json.dumps({
        "model": best_overall["name"],
        "dataset": "ISL-CSLTR",
        "licence": "CC BY 4.0",
        "total_samples": int(len(y)),
        "train_samples": int(len(tr_idx)),
        "val_samples": int(len(va_idx)),
        "test_samples": int(len(te_idx)),
        "num_classes": len(vocab),
        "target_len": 64,
        "temperature": best_overall["temperature"],
        "best_val_accuracy": best_overall["best_val_acc"],
        "test_accuracy": best_overall["test_top1_acc"],
        "test_top3_accuracy": best_overall["test_top3_acc"],
        "test_top5_accuracy": best_overall["test_top5_acc"],
        "macro_precision": best_overall["macro_precision"],
        "macro_recall": best_overall["macro_recall"],
        "macro_f1": best_overall["macro_f1"],
        "ece": best_overall["ece"],
        "ood_reject_rate": best_overall["ood_reject_rate_at_0_25"],
        "latency_ms_per_seq": best_overall["latency_ms_per_seq"],
        "weights_path": str(BEST_WEIGHTS_OUT.relative_to(REPO_ROOT)),
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }, indent=2), encoding="utf-8")
    print("Experiment report saved ->", REPORT_OUT, flush=True)


if __name__ == "__main__":
    main()
