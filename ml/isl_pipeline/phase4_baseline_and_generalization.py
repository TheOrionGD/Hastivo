"""
Phase 4 Task 1 & 2:
- Reproduces BiLSTM + CTC baseline from images/app/models/continuous_fs_ctc.pt
- Records checkpoint SHA-256, software versions, and exact test CER
- Analyzes per-signer feature distributions (left/right hand presence, missing-hand ratio, sequence length)
"""
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path

import numpy as np
import torch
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
CKPT_PATH = REPO_ROOT / "images" / "app" / "models" / "continuous_fs_ctc.pt"


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    ckpt_hash = sha256_file(CKPT_PATH)
    ckpt = torch.load(CKPT_PATH, map_location="cpu", weights_only=False)
    vocab = ckpt["vocab"]
    char_to_idx = {c: i for i, c in enumerate(vocab)}
    idx_to_char = {i: c for i, c in enumerate(vocab)}
    input_dim = int(ckpt["input_dim"])
    arch = ckpt["arch"]

    model = BiLSTMCTC(input_dim, len(vocab)) if arch == "bilstm_ctc" else TransformerCTC(input_dim, len(vocab))
    model.load_state_dict(ckpt["state_dict"])
    model.eval()

    ann_path = DATA_ISL / "annotations" / "isl_fingerspelling_normalized.jsonl"
    records = [json.loads(line) for line in ann_path.open("r", encoding="utf-8")]

    test_recs = [r for r in records if r["split"] == "test"]
    test_ds = ContinuousPoseDataset(test_recs, char_to_idx)
    test_loader = DataLoader(test_ds, batch_size=16, collate_fn=collate_ctc)
    repro = evaluate_model(model, test_loader, idx_to_char, torch.device("cpu"))

    # Per-signer feature distribution analysis
    signer_stats = {}
    for rec in records:
        npz_path = REPO_ROOT / rec["pose_path"]
        if not npz_path.exists():
            continue
        sg = rec.get("signer_id") or "unknown"
        d = np.load(npz_path)
        hf = d["hand_features"]  # (T, 126)
        mh = d["missing_hand"]
        left_active = float(np.mean(np.any(hf[:, :63] != 0, axis=1)))
        right_active = float(np.mean(np.any(hf[:, 63:126] != 0, axis=1)))
        st = signer_stats.setdefault(sg, {"samples": 0, "lengths": [], "missingHandRatios": [], "leftActive": [], "rightActive": []})
        st["samples"] += 1
        st["lengths"].append(int(hf.shape[0]))
        st["missingHandRatios"].append(float(np.mean(mh)))
        st["leftActive"].append(left_active)
        st["rightActive"].append(right_active)

    signer_summary = {}
    for sg, st in sorted(signer_stats.items()):
        signer_summary[sg] = {
            "extractedSamples": st["samples"],
            "meanFrames": round(float(np.mean(st["lengths"])), 2),
            "meanMissingHandRatio": round(float(np.mean(st["missingHandRatios"])), 4),
            "leftHandActiveRatio": round(float(np.mean(st["leftActive"])), 4),
            "rightHandActiveRatio": round(float(np.mean(st["rightActive"])), 4),
        }

    out = {
        "software": {"torch": torch.__version__, "numpy": np.__version__},
        "checkpoint": {
            "path": str(CKPT_PATH.relative_to(REPO_ROOT)).replace("\\", "/"),
            "sha256": ckpt_hash,
            "arch": arch,
            "inputDim": input_dim,
            "vocabSize": len(vocab),
            "sizeMB": round(CKPT_PATH.stat().st_size / (1024 * 1024), 3),
        },
        "reproducedTestEvaluation": repro,
        "signerFeatureDistributions": signer_summary,
    }
    out_path = DATA_ISL / "reports" / "phase4_baseline_generalization.json"
    out_path.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"Reproduced test CER={repro['cer']} (edits={repro['totalEdits']}/{repro['totalChars']}) | sha256={ckpt_hash[:12]}...")
    print("Signer distributions:", json.dumps(signer_summary, indent=2))


if __name__ == "__main__":
    main()
