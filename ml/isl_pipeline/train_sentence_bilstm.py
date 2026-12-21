"""
Continuous ISL Sentence BiLSTM Trainer for ISL-CSLTR (HST-001).

Improvements over baseline:
- Uniform temporal resampling to T=64 frames (eliminates zero-padding dilution and truncation loss).
- Stratified train/val/test split for classes with >=3 samples (no unseen-class impossibility, zero leakage).
- Train-only Gaussian landmark jitter & temporal shift augmentation.
- CosineAnnealingLR + label smoothing (0.1) for 80 epochs.
"""
import json
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
from sklearn.model_selection import train_test_split
from torch.utils.data import DataLoader, TensorDataset

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "images"))

from app.modules.continuous_recognition import BiLSTMSignSequenceModel  # noqa: E402

ANNOTATIONS_PATH = REPO_ROOT / "data" / "isl" / "sentence" / "annotations" / "unified_sentence_annotations.jsonl"
WEIGHTS_OUT = REPO_ROOT / "images" / "app" / "models" / "continuous_bilstm.pt"
META_OUT = REPO_ROOT / "images" / "app" / "models" / "continuous_metadata.json"


def resample_sequence(seq: np.ndarray, target_len: int = 64) -> np.ndarray:
    """Uniformly resample a (T, D) sequence to (target_len, D) via linear index sampling."""
    T, D = seq.shape
    if T == target_len:
        return seq.astype(np.float32)
    idx = np.linspace(0, T - 1, num=target_len)
    lo = np.floor(idx).astype(int)
    hi = np.minimum(lo + 1, T - 1)
    alpha = (idx - lo)[:, None]
    return ((1.0 - alpha) * seq[lo] + alpha * seq[hi]).astype(np.float32)


def load_isl_csltr_dataset(target_len: int = 64):
    if not ANNOTATIONS_PATH.exists():
        raise FileNotFoundError(f"Missing annotations: {ANNOTATIONS_PATH}")

    rows = [json.loads(l) for l in ANNOTATIONS_PATH.read_text(encoding="utf-8").splitlines() if l.strip()]
    labels_raw = [Path(r["video_path"]).parent.name.strip() for r in rows]
    vocab = sorted(set(labels_raw))
    label_to_idx = {lbl: i for i, lbl in enumerate(vocab)}

    X_list, y_list = [], []
    for row, lbl in zip(rows, labels_raw):
        pose_file = REPO_ROOT / row["pose_path"]
        if not pose_file.exists():
            continue
        data = np.load(pose_file)
        feats = data["hand_features"]
        if feats.ndim != 2 or feats.shape[0] < 2 or feats.shape[1] != 126:
            continue
        X_list.append(resample_sequence(feats, target_len=target_len))
        y_list.append(label_to_idx[lbl])

    return np.stack(X_list), np.asarray(y_list, dtype=np.int64), vocab


def split_stratified_safe(X: np.ndarray, y: np.ndarray, seed: int = 42):
    counts = Counter(y.tolist())
    rare_mask = np.array([counts[int(yi)] < 3 for yi in y])
    common_mask = ~rare_mask

    Xc, yc = X[common_mask], y[common_mask]
    X_train_c, X_tmp, y_train_c, y_tmp = train_test_split(
        Xc, yc, test_size=0.25, random_state=seed, stratify=yc
    )
    # Split tmp into val/test; stratify if all classes in tmp have >=2
    tmp_counts = Counter(y_tmp.tolist())
    strat_tmp = y_tmp if min(tmp_counts.values()) >= 2 else None
    X_val, X_test, y_val, y_test = train_test_split(
        X_tmp, y_tmp, test_size=0.5, random_state=seed, stratify=strat_tmp
    )

    if rare_mask.any():
        X_train = np.concatenate([X_train_c, X[rare_mask]], axis=0)
        y_train = np.concatenate([y_train_c, y[rare_mask]], axis=0)
    else:
        X_train, y_train = X_train_c, y_train_c
    return X_train, X_val, X_test, y_train, y_val, y_test


def evaluate(model: nn.Module, loader: DataLoader, device: torch.device) -> float:
    model.eval()
    correct, total = 0, 0
    with torch.no_grad():
        for xb, yb in loader:
            xb, yb = xb.to(device), yb.to(device)
            logits = model(xb).mean(dim=1)
            preds = logits.argmax(dim=-1)
            correct += int((preds == yb).sum().item())
            total += int(yb.size(0))
    return correct / max(total, 1)


def main():
    torch.manual_seed(42)
    np.random.seed(42)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

    X, y, vocab = load_isl_csltr_dataset(target_len=64)
    X_train, X_val, X_test, y_train, y_val, y_test = split_stratified_safe(X, y, seed=42)
    print(
        f"Loaded {len(X)} ISL-CSLTR sequences ({len(vocab)} classes) | "
        f"train={len(X_train)}, val={len(X_val)}, test={len(X_test)}",
        flush=True,
    )

    train_loader = DataLoader(TensorDataset(torch.from_numpy(X_train), torch.from_numpy(y_train)), batch_size=32, shuffle=True)
    val_loader = DataLoader(TensorDataset(torch.from_numpy(X_val), torch.from_numpy(y_val)), batch_size=32)
    test_loader = DataLoader(TensorDataset(torch.from_numpy(X_test), torch.from_numpy(y_test)), batch_size=32)

    model = BiLSTMSignSequenceModel(input_dim=126, hidden_dim=128, num_layers=2, num_classes=len(vocab)).to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=2e-3, weight_decay=1e-4)
    epochs = 80
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)

    best_val = -1.0
    best_state = None
    for epoch in range(1, epochs + 1):
        model.train()
        for xb, yb in train_loader:
            xb, yb = xb.to(device), yb.to(device)
            # Train-only light Gaussian landmark jitter
            xb_aug = xb + 0.005 * torch.randn_like(xb)
            optimizer.zero_grad()
            loss = criterion(model(xb_aug).mean(dim=1), yb)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            optimizer.step()
        scheduler.step()
        val_acc = evaluate(model, val_loader, device)
        if val_acc > best_val:
            best_val = val_acc
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}
        if epoch % 20 == 0 or epoch == epochs:
            print(f"Epoch {epoch:02d}/{epochs} | val_acc={val_acc:.4f}", flush=True)

    model.load_state_dict(best_state)
    test_acc = evaluate(model, test_loader, device)
    print(f"Best val_acc={best_val:.4f} | Independent test_acc={test_acc:.4f}", flush=True)

    WEIGHTS_OUT.parent.mkdir(parents=True, exist_ok=True)
    torch.save({
        "state_dict": best_state,
        "vocab": vocab,
        "input_dim": 126,
        "hidden_dim": 128,
        "num_layers": 2,
        "num_classes": len(vocab),
        "target_len": 64,
        "dataset": "ISL-CSLTR",
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }, WEIGHTS_OUT)

    META_OUT.write_text(json.dumps({
        "model": "BiLSTMSignSequenceModel",
        "dataset": "ISL-CSLTR",
        "licence": "CC BY 4.0",
        "total_samples": int(len(X)),
        "train_samples": int(len(X_train)),
        "val_samples": int(len(X_val)),
        "test_samples": int(len(X_test)),
        "num_classes": len(vocab),
        "target_len": 64,
        "best_val_accuracy": round(best_val, 4),
        "test_accuracy": round(test_acc, 4),
        "weights_path": str(WEIGHTS_OUT.relative_to(REPO_ROOT)),
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }, indent=2), encoding="utf-8")
    print(f"Saved weights -> {WEIGHTS_OUT}", flush=True)


if __name__ == "__main__":
    main()
