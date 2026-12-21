"""
Task 1 & 2 Forensic Audit:
- Checks CTC input_len (T) vs target_len + repeated_adjacent_chars (min_ctc_T)
- Inspects 50 actual test/extracted samples: original annotation, normalized sequence,
  encoded target, pose shape, decoded prediction, and per-sample CER.
"""
import json
from pathlib import Path

import numpy as np
import torch

import sys
REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))
from train_continuous import BiLSTMCTC, TransformerCTC, compute_cer, greedy_ctc_decode  # noqa: E402

DATA_ISL = REPO_ROOT / "data" / "isl"
CKPT_PATH = REPO_ROOT / "images" / "app" / "models" / "continuous_fs_ctc.pt"


def min_ctc_timesteps(seq: str) -> int:
    if not seq:
        return 0
    repeats = sum(1 for i in range(1, len(seq)) if seq[i] == seq[i - 1])
    return len(seq) + repeats


def main():
    ann_path = DATA_ISL / "annotations" / "isl_fingerspelling_normalized.jsonl"
    records = [json.loads(line) for line in ann_path.open("r", encoding="utf-8")]

    ckpt = torch.load(CKPT_PATH, map_location="cpu", weights_only=False)
    vocab = ckpt["vocab"]
    char_to_idx = {c: i for i, c in enumerate(vocab)}
    idx_to_char = {i: c for i, c in enumerate(vocab)}
    input_dim = ckpt["input_dim"]

    model = BiLSTMCTC(input_dim, len(vocab)) if ckpt["arch"] == "bilstm_ctc" else TransformerCTC(input_dim, len(vocab))
    model.load_state_dict(ckpt["state_dict"])
    model.eval()

    diag_samples = []
    ctc_infeasible = 0
    blank_dominated = 0

    for rec in records:
        npz_path = REPO_ROOT / rec["pose_path"]
        if not npz_path.exists():
            continue
        d = np.load(npz_path)
        feats = d["hand_features"]
        if "pose_features" in d and feats.shape[1] + d["pose_features"].shape[1] == input_dim:
            feats = np.concatenate([feats, d["pose_features"]], axis=-1)
        t_len = int(feats.shape[0])
        text = rec["translated_sentence"]
        encoded = [char_to_idx[c] for c in text if c in char_to_idx]
        min_t = min_ctc_timesteps(text)
        feasible = t_len >= min_t
        if not feasible:
            ctc_infeasible += 1

        with torch.no_grad():
            x = torch.from_numpy(feats.astype(np.float32)).unsqueeze(0)
            logits = model(x)
            pred = greedy_ctc_decode(logits, torch.tensor([t_len]), idx_to_char)[0]
            top_toks = logits.argmax(dim=-1)[0].tolist()
            blank_ratio = sum(1 for tok in top_toks if tok == 0) / max(1, len(top_toks))
            if blank_ratio > 0.9:
                blank_dominated += 1

        cer, _, _ = compute_cer([text], [pred])
        diag_samples.append({
            "sample_id": rec["sample_id"],
            "split": rec["split"],
            "signer_id": rec["signer_id"],
            "text": text,
            "encoded_len": len(encoded),
            "min_ctc_T": min_t,
            "actual_T": t_len,
            "ctc_feasible": feasible,
            "pred": pred,
            "blank_ratio": round(blank_ratio, 4),
            "cer": round(cer, 4),
        })
        if len(diag_samples) >= 50:
            break

    report = {
        "totalInspected": len(diag_samples),
        "ctcInfeasibleCount": ctc_infeasible,
        "blankDominatedCount": blank_dominated,
        "samples": diag_samples[:50],
    }
    out = DATA_ISL / "reports" / "forensic_ctc_diagnostic_50.json"
    out.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Inspected {len(diag_samples)} samples | ctcInfeasible={ctc_infeasible} | blankDominated={blank_dominated}")


if __name__ == "__main__":
    main()
