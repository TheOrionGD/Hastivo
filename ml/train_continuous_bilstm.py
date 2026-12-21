"""
Continuous ISL BiLSTM Training & Evaluation Pipeline.

Requires genuine continuous ISL pose/landmark sequences:
  - JSONL format: {"gloss": "HELLO", "frames": [[{"handedness": "Right", "landmarks": [...]}], ...]}
  - Or BridgeConn DWPose `.npz` directory (`data/bridgeconn_isl/samples/`)

Never generates synthetic/fake training sequences or placeholder weights.
"""
import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
from sklearn.model_selection import train_test_split
from torch.utils.data import DataLoader, TensorDataset

ROOT = Path(__file__).resolve().parent
REPO_ROOT = ROOT.parent
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(REPO_ROOT / "images"))

from preprocessing import extract_two_hand_features  # noqa: E402
from app.modules.continuous_recognition import (  # noqa: E402
    BiLSTMSignSequenceModel,
    CONTINUOUS_VOCAB,
    VOCAB_TO_IDX,
)

WEIGHTS_OUT = REPO_ROOT / "images" / "app" / "models" / "continuous_bilstm.pt"
META_OUT = REPO_ROOT / "images" / "app" / "models" / "continuous_metadata.json"


def pad_or_truncate(seq: np.ndarray, window_size: int = 30) -> np.ndarray:
    if len(seq) >= window_size:
        return seq[:window_size]
    pad = np.zeros((window_size - len(seq), seq.shape[1]), dtype=np.float32)
    return np.vstack([seq, pad])


def load_jsonl_sequences(jsonl_path: Path, window_size: int = 30):
    X, y = [], []
    with jsonl_path.open("r", encoding="utf-8") as f:
        for line in f:
            row = json.loads(line)
            gloss = str(row.get("gloss", "")).upper().strip()
            if gloss not in VOCAB_TO_IDX:
                continue
            frames = row.get("frames", [])
            if len(frames) < 5:
                continue
            seq = np.stack([extract_two_hand_features(frame_hands)[0] for frame_hands in frames])
            X.append(pad_or_truncate(seq, window_size))
            y.append(VOCAB_TO_IDX[gloss])
    return np.stack(X), np.asarray(y, dtype=np.int64)


def main():
    parser = argparse.ArgumentParser(description="Train Continuous ISL BiLSTM on genuine pose sequences.")
    parser.add_argument("--dataset-jsonl", type=str, default=str(ROOT / "datasets" / "continuous_isl_sequences.jsonl"))
    parser.add_argument("--window-size", type=int, default=30)
    parser.add_argument("--epochs", type=int, default=25)
    parser.add_argument("--batch-size", type=int, default=32)
    parser.add_argument("--lr", type=float, default=1e-3)
    args = parser.parse_args()

    jsonl_path = Path(args.dataset_jsonl)
    bridgeconn_samples = REPO_ROOT / "data" / "bridgeconn_isl" / "samples"

    if not jsonl_path.exists():
        print(
            "[EXTERNAL_DATASET_REQUIRED] No genuine continuous ISL sequence dataset found.\n"
            f"  Checked JSONL: {jsonl_path} (missing)\n"
            f"  Checked BridgeConn samples: {bridgeconn_samples} (exists={bridgeconn_samples.exists()})\n"
            "Cannot train continuous_bilstm.pt without authentic labeled ISL pose/video sequences.",
            file=sys.stderr,
        )
        sys.exit(2)

    X, y = load_jsonl_sequences(jsonl_path, window_size=args.window_size)
    X_train, X_val, y_train, y_val = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    train_loader = DataLoader(TensorDataset(torch.from_numpy(X_train), torch.from_numpy(y_train)), batch_size=args.batch_size, shuffle=True)
    val_loader = DataLoader(TensorDataset(torch.from_numpy(X_val), torch.from_numpy(y_val)), batch_size=args.batch_size)

    model = BiLSTMSignSequenceModel(input_dim=126, hidden_dim=128, num_layers=2, num_classes=len(CONTINUOUS_VOCAB))
    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=1e-4)
    criterion = nn.CrossEntropyLoss()

    best_val_acc = 0.0
    WEIGHTS_OUT.parent.mkdir(parents=True, exist_ok=True)

    for epoch in range(1, args.epochs + 1):
        model.train()
        for xb, yb in train_loader:
            optimizer.zero_grad()
            logits = model(xb).mean(dim=1)
            loss = criterion(logits, yb)
            loss.backward()
            optimizer.step()

        model.eval()
        correct, total = 0, 0
        with torch.no_grad():
            for xb, yb in val_loader:
                preds = model(xb).mean(dim=1).argmax(dim=-1)
                correct += int((preds == yb).sum())
                total += len(yb)
        val_acc = correct / max(1, total)
        if val_acc >= best_val_acc:
            best_val_acc = val_acc
            torch.save(model.state_dict(), WEIGHTS_OUT)

    META_OUT.write_text(
        json.dumps(
            {
                "modelVersion": "isl-bilstm-126d-v1.0.0",
                "vocabSize": len(CONTINUOUS_VOCAB),
                "windowSize": args.window_size,
                "trainSamples": int(len(X_train)),
                "valSamples": int(len(X_val)),
                "bestValAccuracy": round(best_val_acc, 4),
                "trainedAt": datetime.now(timezone.utc).isoformat(),
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"Saved continuous BiLSTM weights to {WEIGHTS_OUT} (val_acc={best_val_acc:.4f})")


if __name__ == "__main__":
    main()
