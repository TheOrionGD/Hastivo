"""
Task 3: Small-Scale Overfitting Test (12 samples).
Proves CTC alignment, target encoding, and decoding work before full training.
"""
import json
import sys
from pathlib import Path

import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))
from train_continuous import (  # noqa: E402
    BiLSTMCTC,
    ContinuousPoseDataset,
    TransformerCTC,
    collate_ctc,
    evaluate_model,
)

DATA_ISL = REPO_ROOT / "data" / "isl"


def overfit_arch(name: str, model, loader, idx_to_char, device, epochs: int = 120):
    opt = torch.optim.AdamW(model.parameters(), lr=2e-3, weight_decay=0.0)
    ctc = nn.CTCLoss(blank=0, zero_infinity=True)
    history = []
    for ep in range(1, epochs + 1):
        model.train()
        tot_loss = 0.0
        for x, mask, in_lens, tgts, tgt_lens, _, _, _ in loader:
            opt.zero_grad()
            logits = model(x.to(device), mask.to(device))
            log_probs = F.log_softmax(logits, dim=-1).transpose(0, 1)
            loss = ctc(log_probs, tgts.to(device), in_lens, tgt_lens)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 2.0)
            opt.step()
            tot_loss += float(loss.item())
        if ep % 20 == 0 or ep == epochs:
            m = evaluate_model(model, loader, idx_to_char, device)
            history.append({"epoch": ep, "loss": round(tot_loss / len(loader), 4), "trainCER": m["cer"]})
            print(f"[OVERFIT {name}] ep={ep} loss={history[-1]['loss']:.4f} train_CER={m['cer']:.4f}", flush=True)
            if m["cer"] <= 0.05:
                break
    final = evaluate_model(model, loader, idx_to_char, device)
    return {"finalCER": final["cer"], "history": history, "samplePredictions": final["samplePredictions"][:5]}


def main():
    torch.manual_seed(42)
    ann_path = DATA_ISL / "annotations" / "isl_fingerspelling_normalized.jsonl"
    records = [json.loads(line) for line in ann_path.open("r", encoding="utf-8")]
    all_chars = sorted({c for r in records for c in r.get("translated_sentence", "")})
    vocab = ["<BLANK>"] + all_chars
    char_to_idx = {c: i for i, c in enumerate(vocab)}
    idx_to_char = {i: c for i, c in enumerate(vocab)}

    train_recs = [r for r in records if r["split"] == "train" and (REPO_ROOT / r["pose_path"]).exists()][:12]
    ds = ContinuousPoseDataset(train_recs, char_to_idx)
    loader = DataLoader(ds, batch_size=6, shuffle=True, collate_fn=collate_ctc)
    input_dim = ds[0][0].shape[1]
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    bilstm_res = overfit_arch("BiLSTM", BiLSTMCTC(input_dim, len(vocab)).to(device), loader, idx_to_char, device)
    tf_res = overfit_arch("Transformer", TransformerCTC(input_dim, len(vocab)).to(device), loader, idx_to_char, device)

    report = {"samples": len(ds), "bilstm": bilstm_res, "transformer": tf_res}
    (DATA_ISL / "reports" / "overfit_test_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Overfit complete: BiLSTM CER={bilstm_res['finalCER']}, Transformer CER={tf_res['finalCER']}")


if __name__ == "__main__":
    main()
