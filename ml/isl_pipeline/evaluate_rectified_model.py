"""
Reproducible Standalone Held-Out Evaluation Command for HASTIVO ISL Model (HST-001).

Independently loads the saved checkpoint from disk and evaluates it on the unseen
held-out test manifest (data/isl/sentence/manifests/test.jsonl).
Never uses cached or hardcoded accuracy values.

Usage:
  python ml/isl_pipeline/evaluate_rectified_model.py
"""
import json
import sys
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F
from sklearn.metrics import precision_recall_fscore_support

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))

from rectified_features import (  # noqa: E402
    MultiScaleTCNCosine,
    TransformerPyramidCosine,
    apply_scaler,
    build_rectified_512d_features,
    build_rectified_hand_310d_features,
)

CKPT_512 = REPO_ROOT / "ml" / "models" / "hst001_rectified_512d.pt"
TEST_MANIFEST = REPO_ROOT / "data" / "isl" / "sentence" / "manifests" / "test.jsonl"
THRESHOLD = 0.70


def evaluate_checkpoint(ckpt_path: Path = CKPT_512, manifest_path: Path = TEST_MANIFEST):
    ckpt = torch.load(ckpt_path, map_location="cpu", weights_only=False)
    vocab = ckpt["vocab"]
    lbl2idx = {l: i for i, l in enumerate(vocab)}
    arch = ckpt["arch"]
    input_dim = int(ckpt["input_dim"])
    target_len = int(ckpt.get("target_len", 48))
    temp = float(ckpt.get("temperature", 1.0))

    if arch == "TransformerPyramidCosine":
        model = TransformerPyramidCosine(input_dim, d_model=int(ckpt.get("channels", 128)), num_classes=len(vocab), max_len=target_len)
    else:
        model = MultiScaleTCNCosine(input_dim, channels=int(ckpt.get("channels", 128)), num_classes=len(vocab))
    model.load_state_dict(ckpt["state_dict"])
    model.eval()

    rows = [json.loads(l) for l in manifest_path.read_text(encoding="utf-8").splitlines() if l.strip()]
    X_list, y_list = [], []
    for r in rows:
        d = np.load(REPO_ROOT / r["pose_path"])
        feat = (
            build_rectified_512d_features(d["hand_features"], d["pose_features"], target_len=target_len)
            if input_dim == 512
            else build_rectified_hand_310d_features(d["hand_features"], target_len=target_len)
        )
        X_list.append(feat)
        y_list.append(lbl2idx[r["label"]])

    X_te = apply_scaler(np.stack(X_list), ckpt["scaler_mean"], ckpt["scaler_std"])
    y_te = np.asarray(y_list, dtype=np.int64)

    with torch.no_grad():
        logits = model(torch.from_numpy(X_te))
        probs = F.softmax(logits / temp, dim=-1).numpy()

    preds = probs.argmax(axis=1)
    top1 = float((preds == y_te).mean())
    top5 = float(np.mean([y_te[i] in np.argsort(probs[i])[-5:] for i in range(len(y_te))]))
    _, _, macro_f1, _ = precision_recall_fscore_support(y_te, preds, average="macro", zero_division=0)
    return {
        "arch": arch,
        "test_samples": len(y_te),
        "num_classes": len(vocab),
        "test_top1_acc": round(top1, 4),
        "test_top5_acc": round(top5, 4),
        "macro_f1": round(float(macro_f1), 4),
        "threshold": THRESHOLD,
        "gate_passed": top1 >= THRESHOLD,
    }


if __name__ == "__main__":
    res = evaluate_checkpoint()
    print(json.dumps(res, indent=2))
    if not res["gate_passed"]:
        print("OFFLINE MODEL GATE: NO-GO — WEBCAM TESTING REMAINS LOCKED.")
        sys.exit(1)
    print("OFFLINE MODEL GATE: PASS — PHYSICAL WEBCAM TESTING MAY BEGIN.")
