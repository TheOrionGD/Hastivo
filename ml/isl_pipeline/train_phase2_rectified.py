"""
Phase 2 Rectified Training & Controlled Evaluation for HASTIVO ISL Sentence Recognition (HST-001).

Loads the SHA-256 deduplicated manifests (train.jsonl, validation.jsonl, test.jsonl),
verifies zero split leakage, fits standardization strictly on training data,
trains rectified architectures, and evaluates on the genuinely unseen held-out test set.

Usage:
  python -u ml/isl_pipeline/train_phase2_rectified.py
"""
import json
import sys
import time
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support

torch.set_num_threads(4)

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
MANIFESTS_DIR = REPO_ROOT / "data" / "isl" / "sentence" / "manifests"
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))

from rectified_features import (  # noqa: E402
    MultiScaleTCNCosine,
    TransformerPyramidCosine,
    apply_scaler,
    build_rectified_512d_features,
    build_rectified_hand_310d_features,
    fit_scaler,
)
from train_sentence_experiments import compute_ece, fit_temperature  # noqa: E402

RECTIFIED_512_OUT = REPO_ROOT / "ml" / "models" / "hst001_rectified_512d.pt"
RECTIFIED_REPORT_OUT = REPO_ROOT / "ml" / "models" / "hst001_rectified_report.json"
WEIGHTS_OUT = REPO_ROOT / "images" / "app" / "models" / "continuous_bilstm.pt"
META_OUT = REPO_ROOT / "images" / "app" / "models" / "continuous_metadata.json"


def load_manifests_and_verify_no_leakage():
    splits = {}
    all_labels = set()
    for name in ("train", "validation", "test"):
        rows = [
            json.loads(l)
            for l in (MANIFESTS_DIR / f"{name}.jsonl").read_text(encoding="utf-8").splitlines()
            if l.strip()
        ]
        splits[name] = rows
        for r in rows:
            all_labels.add(r["label"])

    tr_h = {r["video_sha256"] for r in splits["train"]}
    va_h = {r["video_sha256"] for r in splits["validation"]}
    te_h = {r["video_sha256"] for r in splits["test"]}
    assert not (tr_h & va_h), "Leakage detected between train and validation!"
    assert not (tr_h & te_h), "Leakage detected between train and test!"
    assert not (va_h & te_h), "Leakage detected between validation and test!"

    vocab = sorted(all_labels)
    lbl2idx = {lbl: i for i, lbl in enumerate(vocab)}
    return splits, vocab, lbl2idx


def build_split_arrays(rows, lbl2idx, mode: str = "512d", target_len: int = 48):
    X_list, y_list = [], []
    for r in rows:
        d = np.load(REPO_ROOT / r["pose_path"])
        hf, pf = d["hand_features"], d["pose_features"]
        feat = (
            build_rectified_512d_features(hf, pf, target_len=target_len)
            if mode == "512d"
            else build_rectified_hand_310d_features(hf, target_len=target_len)
        )
        X_list.append(feat)
        y_list.append(lbl2idx[r["label"]])
    return np.stack(X_list), np.asarray(y_list, dtype=np.int64)


def augment_training_batch(xb: torch.Tensor) -> torch.Tensor:
    B, T, D = xb.shape
    out = xb + 0.03 * torch.randn_like(xb)
    if torch.rand(1).item() < 0.7:
        m_len = int(torch.randint(2, 8, (1,)).item())
        t0 = int(torch.randint(0, T - m_len, (1,)).item())
        out[:, t0 : t0 + m_len, :] = 0.0
    if torch.rand(1).item() < 0.7:
        s = int(torch.randint(-3, 4, (1,)).item())
        if s != 0:
            out = torch.roll(out, shifts=s, dims=1)
    if torch.rand(1).item() < 0.5:
        out = out * (torch.rand(1, 1, D) > 0.1).float()
    return out


def eval_logits_metrics(name: str, te_logits: torch.Tensor, va_logits: torch.Tensor, y_va: np.ndarray, y_te: np.ndarray, vocab, param_count: int, mem_mb: float, best_val: float, latency_ms: float, ood_reject_070: float):
    temp = fit_temperature(va_logits, torch.from_numpy(y_va))
    probs = F.softmax(te_logits / temp, dim=-1).numpy()
    preds = probs.argmax(axis=1)
    top1 = float((preds == y_te).mean())
    top3 = float(np.mean([y_te[i] in np.argsort(probs[i])[-3:] for i in range(len(y_te))]))
    top5 = float(np.mean([y_te[i] in np.argsort(probs[i])[-5:] for i in range(len(y_te))]))
    prec, rec, f1, _ = precision_recall_fscore_support(y_te, preds, average="macro", zero_division=0)
    _, _, wf1, _ = precision_recall_fscore_support(y_te, preds, average="weighted", zero_division=0)
    ece = compute_ece(probs, y_te)

    cm = confusion_matrix(y_te, preds, labels=list(range(len(vocab))))
    confused_pairs = []
    for i in range(len(vocab)):
        for j in range(len(vocab)):
            if i != j and cm[i, j] > 0:
                confused_pairs.append({"true": vocab[i], "pred": vocab[j], "count": int(cm[i, j])})
    confused_pairs.sort(key=lambda x: -x["count"])

    per_cls_p, per_cls_r, per_cls_f1, _ = precision_recall_fscore_support(
        y_te, preds, labels=list(range(len(vocab))), zero_division=0
    )
    per_class = {
        vocab[i]: {
            "precision": round(float(per_cls_p[i]), 4),
            "recall": round(float(per_cls_r[i]), 4),
            "f1": round(float(per_cls_f1[i]), 4),
        }
        for i in np.unique(y_te)
    }

    metrics = {
        "name": name,
        "param_count": int(param_count),
        "model_memory_mb": round(mem_mb, 3),
        "best_val_acc": round(best_val, 4),
        "test_top1_acc": round(top1, 4),
        "test_top3_acc": round(top3, 4),
        "test_top5_acc": round(top5, 4),
        "macro_precision": round(float(prec), 4),
        "macro_recall": round(float(rec), 4),
        "macro_f1": round(float(f1), 4),
        "weighted_f1": round(float(wf1), 4),
        "temperature": round(temp, 3),
        "ece": round(ece, 4),
        "ood_reject_rate_at_0_70": round(ood_reject_070, 4),
        "latency_ms_per_seq": round(latency_ms, 3),
    }
    return metrics, per_class, cm.tolist(), confused_pairs[:20]


def train_and_evaluate(name, model, X_tr, y_tr, X_va, y_va, X_te, y_te, vocab, epochs=90, lr=2e-3, wd=1e-2):
    t0 = time.time()
    X_tr_t, y_tr_t = torch.from_numpy(X_tr), torch.from_numpy(y_tr)
    va_x, va_y = torch.from_numpy(X_va), torch.from_numpy(y_va)
    te_x = torch.from_numpy(X_te)

    opt = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=wd)
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=epochs)
    crit = nn.CrossEntropyLoss(label_smoothing=0.1)

    best_val, best_state = -1.0, None
    for ep in range(1, epochs + 1):
        model.train()
        perm = torch.randperm(len(X_tr))
        for i in range(0, len(X_tr), 32):
            idx = perm[i : i + 32]
            xb, yb = augment_training_batch(X_tr_t[idx]), y_tr_t[idx]
            opt.zero_grad()
            loss = crit(model(xb), yb)
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            opt.step()
        sched.step()
        model.eval()
        with torch.no_grad():
            va_acc = float((model(va_x).argmax(1) == va_y).float().mean())
        if va_acc > best_val:
            best_val = va_acc
            best_state = {k: v.cpu().clone() for k, v in model.state_dict().items()}

    model.load_state_dict(best_state)
    model.eval()
    with torch.no_grad():
        va_logits = model(va_x)
        t_inf = time.perf_counter()
        te_logits = model(te_x)
        latency_ms = ((time.perf_counter() - t_inf) * 1000.0) / max(len(X_te), 1)
        ood_x = torch.cat([torch.zeros(20, X_te.shape[1], X_te.shape[2]), 0.3 * torch.randn(20, X_te.shape[1], X_te.shape[2])], dim=0)
        temp = fit_temperature(va_logits, va_y)
        ood_probs = F.softmax(model(ood_x) / temp, dim=-1).numpy()
        ood_reject_070 = float((ood_probs.max(axis=1) < 0.70).mean())

    param_count = sum(p.numel() for p in model.parameters())
    mem_mb = sum(p.numel() * p.element_size() for p in model.parameters()) / (1024 * 1024)
    metrics, per_cls, cm, confused = eval_logits_metrics(
        name, te_logits, va_logits, y_va, y_te, vocab, param_count, mem_mb, best_val, latency_ms, ood_reject_070
    )
    metrics["train_duration_sec"] = round(time.time() - t0, 2)
    print(
        f"[{name}] val={metrics['best_val_acc']} | test_top1={metrics['test_top1_acc']} | "
        f"top5={metrics['test_top5_acc']} | macro_f1={metrics['macro_f1']} | {metrics['train_duration_sec']}s",
        flush=True,
    )
    return metrics, best_state, va_logits, te_logits, per_cls, cm, confused


def main():
    torch.manual_seed(42)
    np.random.seed(42)
    splits, vocab, lbl2idx = load_manifests_and_verify_no_leakage()
    print(f"Verified zero split leakage | classes={len(vocab)} | train={len(splits['train'])} val={len(splits['validation'])} test={len(splits['test'])}", flush=True)

    # 1. Deployable 310d hand-only rectified model (accepts 126d hand input)
    X310_tr, y_tr = build_split_arrays(splits["train"], lbl2idx, mode="310d", target_len=48)
    X310_va, y_va = build_split_arrays(splits["validation"], lbl2idx, mode="310d", target_len=48)
    X310_te, y_te = build_split_arrays(splits["test"], lbl2idx, mode="310d", target_len=48)
    m310, s310 = fit_scaler(X310_tr)
    X310_tr = apply_scaler(X310_tr, m310, s310)
    X310_va = apply_scaler(X310_va, m310, s310)
    X310_te = apply_scaler(X310_te, m310, s310)

    m_hand, st_hand, _, _, _, _, _ = train_and_evaluate(
        "tcn_pyramid_310d_hand",
        MultiScaleTCNCosine(310, channels=128, num_classes=len(vocab), drop=0.35),
        X310_tr, y_tr, X310_va, y_va, X310_te, y_te, vocab, epochs=90,
    )

    # 2. Full 512d (hand + handshape + rich upper-body pose + velocity) models
    X512_tr, _ = build_split_arrays(splits["train"], lbl2idx, mode="512d", target_len=48)
    X512_va, _ = build_split_arrays(splits["validation"], lbl2idx, mode="512d", target_len=48)
    X512_te, _ = build_split_arrays(splits["test"], lbl2idx, mode="512d", target_len=48)
    m512, s512 = fit_scaler(X512_tr)
    X512_tr = apply_scaler(X512_tr, m512, s512)
    X512_va = apply_scaler(X512_va, m512, s512)
    X512_te = apply_scaler(X512_te, m512, s512)

    m_tcn, st_tcn, va_tcn, te_tcn, pc_tcn, cm_tcn, conf_tcn = train_and_evaluate(
        "tcn_pyramid_512d",
        MultiScaleTCNCosine(512, channels=128, num_classes=len(vocab), drop=0.35),
        X512_tr, y_tr, X512_va, y_va, X512_te, y_te, vocab, epochs=90,
    )

    m_trf, st_trf, va_trf, te_trf, pc_trf, cm_trf, conf_trf = train_and_evaluate(
        "transformer_pyramid_512d",
        TransformerPyramidCosine(512, d_model=128, num_classes=len(vocab), drop=0.35, max_len=48),
        X512_tr, y_tr, X512_va, y_va, X512_te, y_te, vocab, epochs=90,
    )

    # Select best 512d model by validation accuracy
    best_512 = m_tcn if m_tcn["best_val_acc"] >= m_trf["best_val_acc"] else m_trf
    best_512_state = st_tcn if m_tcn["best_val_acc"] >= m_trf["best_val_acc"] else st_trf
    best_512_arch = "MultiScaleTCNCosine" if best_512 is m_tcn else "TransformerPyramidCosine"
    best_pc = pc_tcn if best_512 is m_tcn else pc_trf
    best_cm = cm_tcn if best_512 is m_tcn else cm_trf
    best_conf = conf_tcn if best_512 is m_tcn else conf_trf

    # Save 512d checkpoint for independent reproducible evaluation
    RECTIFIED_512_OUT.parent.mkdir(parents=True, exist_ok=True)
    torch.save({
        "arch": best_512_arch,
        "state_dict": best_512_state,
        "vocab": vocab,
        "input_dim": 512,
        "channels": 128,
        "num_classes": len(vocab),
        "target_len": 48,
        "temperature": best_512["temperature"],
        "scaler_mean": m512,
        "scaler_std": s512,
        "dataset": "ISL-CSLTR (SHA-256 deduplicated)",
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }, RECTIFIED_512_OUT)

    # Save deployable 310d hand-input checkpoint (preserves 126d live webcam input contract)
    torch.save({
        "arch": "MultiScaleTCNCosineHand310",
        "state_dict": st_hand,
        "vocab": vocab,
        "raw_input_dim": 126,
        "input_dim": 310,
        "channels": 128,
        "num_classes": len(vocab),
        "target_len": 48,
        "temperature": m_hand["temperature"],
        "scaler_mean": m310,
        "scaler_std": s310,
        "dataset": "ISL-CSLTR (SHA-256 deduplicated)",
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }, WEIGHTS_OUT)

    META_OUT.write_text(json.dumps({
        "model": m_hand["name"],
        "arch": "MultiScaleTCNCosineHand310",
        "dataset": "ISL-CSLTR (SHA-256 deduplicated)",
        "licence": "CC BY 4.0",
        "signer_independent": False,
        "total_samples": len(splits["train"]) + len(splits["validation"]) + len(splits["test"]),
        "train_samples": len(splits["train"]),
        "val_samples": len(splits["validation"]),
        "test_samples": len(splits["test"]),
        "num_classes": len(vocab),
        "target_len": 48,
        "temperature": m_hand["temperature"],
        "best_val_accuracy": m_hand["best_val_acc"],
        "test_accuracy": m_hand["test_top1_acc"],
        "test_top3_accuracy": m_hand["test_top3_acc"],
        "test_top5_accuracy": m_hand["test_top5_acc"],
        "macro_precision": m_hand["macro_precision"],
        "macro_recall": m_hand["macro_recall"],
        "macro_f1": m_hand["macro_f1"],
        "weighted_f1": m_hand["weighted_f1"],
        "ece": m_hand["ece"],
        "latency_ms_per_seq": m_hand["latency_ms_per_seq"],
        "best_overall_512d_arch": best_512["name"],
        "best_overall_512d_val_accuracy": best_512["best_val_acc"],
        "best_overall_512d_test_accuracy": best_512["test_top1_acc"],
        "best_overall_512d_test_top5_accuracy": best_512["test_top5_acc"],
        "best_overall_512d_macro_f1": best_512["macro_f1"],
        "phase1_baseline_test_accuracy": 0.2824,
        "phase2_initial_best_test_accuracy": 0.4118,
        "experiment_report": "ml/models/hst001_rectified_report.json",
        "weights_path": str(WEIGHTS_OUT.relative_to(REPO_ROOT)),
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }, indent=2), encoding="utf-8")

    report = {
        "phase": "Phase 2 Rectified",
        "experiments": [m_hand, m_tcn, m_trf],
        "best_overall_512d": best_512,
        "best_deployable_hand_310d": m_hand,
        "top_confused_pairs": best_conf,
        "per_class_metrics_test": best_pc,
        "confusion_matrix_shape": [len(best_cm), len(best_cm[0])],
        "production_threshold": 0.70,
        "threshold_met": bool(best_512["test_top1_acc"] >= 0.70),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }
    RECTIFIED_REPORT_OUT.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Saved rectified report -> {RECTIFIED_REPORT_OUT}", flush=True)


if __name__ == "__main__":
    main()
