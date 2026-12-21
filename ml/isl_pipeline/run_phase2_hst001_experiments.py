"""
Phase 2 HST-001: Dataset Manifests (SHA-256) + Controlled Architecture Experiments.

Preserves Phase 1 baseline report (ml/models/hst001_experiment_report.json).
Generates:
  - data/isl/sentence/manifests/{train,validation,test}.jsonl
  - data/isl/sentence/manifests/dataset_sha256_manifest.json
  - ml/models/hst001_phase2_experiment_report.json
And updates images/app/models/continuous_bilstm.pt + continuous_metadata.json with the best
deployable 126d streaming model if it improves validation accuracy over baseline_bilstm_126d.
"""
import hashlib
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
from sklearn.model_selection import train_test_split
from torch.utils.data import DataLoader, TensorDataset

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))

from train_sentence_experiments import (  # noqa: E402
    AttentionPooling,
    BaselineBiLSTM,
    BiLSTMAttentionModel,
    TemporalConvModel,
    compute_ece,
    fit_temperature,
    normalize_upper_body_pose,
    resample_sequence,
    sha256_file,
    split_indices_stratified,
    trim_inactive_edges,
)

ANNOTATIONS_PATH = REPO_ROOT / "data" / "isl" / "sentence" / "annotations" / "unified_sentence_annotations.jsonl"
MANIFESTS_DIR = REPO_ROOT / "data" / "isl" / "sentence" / "manifests"
PHASE2_REPORT_OUT = REPO_ROOT / "ml" / "models" / "hst001_phase2_experiment_report.json"
WEIGHTS_OUT = REPO_ROOT / "images" / "app" / "models" / "continuous_bilstm.pt"
META_OUT = REPO_ROOT / "images" / "app" / "models" / "continuous_metadata.json"


class TransformerTemporalModel(nn.Module):
    """Lightweight 2-layer Transformer Encoder + Attention Pooling for real-time sign inference."""

    def __init__(self, input_dim: int = 126, d_model: int = 128, nhead: int = 4, num_classes: int = 99):
        super().__init__()
        self.proj = nn.Sequential(nn.Linear(input_dim, d_model), nn.LayerNorm(d_model), nn.GELU())
        self.pos = nn.Parameter(torch.zeros(1, 64, d_model))
        enc_layer = nn.TransformerEncoderLayer(
            d_model=d_model,
            nhead=nhead,
            dim_feedforward=d_model * 2,
            dropout=0.2,
            activation="gelu",
            batch_first=True,
        )
        self.encoder = nn.TransformerEncoder(enc_layer, num_layers=2)
        self.pool = AttentionPooling(d_model)
        self.head = nn.Sequential(nn.Dropout(0.25), nn.Linear(d_model, num_classes))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        h = self.proj(x) + self.pos[:, : x.size(1), :]
        h = self.encoder(h)
        return self.head(self.pool(h))


def load_dedup_with_records(target_len: int = 64):
    rows = [json.loads(l) for l in ANNOTATIONS_PATH.read_text(encoding="utf-8").splitlines() if l.strip()]
    seen_hashes = {}
    for r in rows:
        vp = REPO_ROOT / r["video_path"]
        h = sha256_file(vp) if vp.exists() else r["sample_id"]
        is_mvi = Path(r["video_path"]).stem.startswith("MVI_")
        if h not in seen_hashes or (seen_hashes[h]["is_mvi"] and not is_mvi):
            seen_hashes[h] = {"row": r, "is_mvi": is_mvi, "video_sha256": h}

    dedup_items = list(seen_hashes.values())
    labels_raw = [Path(it["row"]["video_path"]).parent.name.strip() for it in dedup_items]
    vocab = sorted(set(labels_raw))
    label_to_idx = {lbl: i for i, lbl in enumerate(vocab)}

    X_126, X_195, y_list, valid_records = [], [], [], []
    for item, lbl in zip(dedup_items, labels_raw):
        row = item["row"]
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

        rec = dict(row)
        rec["label"] = lbl
        rec["label_idx"] = label_to_idx[lbl]
        rec["signer_id"] = row.get("signer_id") or "UNSPECIFIED"
        rec["video_sha256"] = item["video_sha256"]
        rec["pose_sha256"] = sha256_file(pp)
        rec["num_frames"] = int(hf.shape[0])
        valid_records.append(rec)

    return np.stack(X_126), np.stack(X_195), np.asarray(y_list, dtype=np.int64), vocab, valid_records


def write_manifests(records, tr_idx, va_idx, te_idx, vocab):
    MANIFESTS_DIR.mkdir(parents=True, exist_ok=True)
    splits = {"train": tr_idx, "validation": va_idx, "test": te_idx}
    manifest_hashes = {}
    for name, indices in splits.items():
        out_path = MANIFESTS_DIR / f"{name}.jsonl"
        lines = []
        for idx in indices:
            rec = dict(records[int(idx)])
            rec["split"] = name
            rec["split_method"] = "stratified_no_signer_id_limitation"
            lines.append(json.dumps(rec))
        out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        manifest_hashes[name] = {
            "path": str(out_path.relative_to(REPO_ROOT)),
            "count": int(len(indices)),
            "sha256": sha256_file(out_path),
        }

    class_dist = Counter(r["label"] for r in records)
    summary = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "dataset": "ISL-CSLTR (SHA-256 deduplicated)",
        "licence": "CC BY 4.0",
        "total_deduplicated_samples": len(records),
        "num_classes": len(vocab),
        "signer_independent": False,
        "signer_limitation_note": "ISL-CSLTR metadata in this corpus does not provide per-video signer_id; split is stratified by class, not signer-disjoint.",
        "splits": manifest_hashes,
        "class_distribution": {
            "min_samples_per_class": min(class_dist.values()),
            "max_samples_per_class": max(class_dist.values()),
            "mean_samples_per_class": round(sum(class_dist.values()) / len(class_dist), 2),
        },
    }
    (MANIFESTS_DIR / "dataset_sha256_manifest.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


def train_and_eval_full(name, model, X_tr, y_tr, X_va, y_va, X_te, y_te, vocab, epochs=45, lr=2e-3):
    tr_loader = DataLoader(TensorDataset(torch.from_numpy(X_tr), torch.from_numpy(y_tr)), batch_size=64, shuffle=True)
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

    # OOD / unsupported-sign rejection (zeros + Gaussian noise)
    ood_x = torch.cat([torch.zeros(20, X_te.shape[1], X_te.shape[2]), 0.3 * torch.randn(20, X_te.shape[1], X_te.shape[2])], dim=0)
    with torch.no_grad():
        ood_probs = F.softmax(model(ood_x) / temp, dim=-1).numpy()
    ood_reject_025 = float((ood_probs.max(axis=1) < 0.25).mean())
    ood_reject_070 = float((ood_probs.max(axis=1) < 0.70).mean())

    param_count = sum(p.numel() for p in model.parameters())
    mem_mb = round(sum(p.numel() * p.element_size() for p in model.parameters()) / (1024 * 1024), 3)

    cm = confusion_matrix(y_te, preds).tolist()
    per_cls_p, per_cls_r, _, _ = precision_recall_fscore_support(y_te, preds, labels=list(range(len(vocab))), zero_division=0)
    per_class = {
        vocab[i]: {"precision": round(float(per_cls_p[i]), 4), "recall": round(float(per_cls_r[i]), 4)}
        for i in np.unique(y_te)
    }

    return {
        "name": name,
        "input_dim": int(X_te.shape[2]),
        "param_count": int(param_count),
        "model_memory_mb": mem_mb,
        "best_val_acc": round(best_val, 4),
        "test_top1_acc": round(top1, 4),
        "test_top3_acc": round(top3, 4),
        "test_top5_acc": round(top5, 4),
        "macro_precision": round(float(prec), 4),
        "macro_recall": round(float(rec), 4),
        "macro_f1": round(float(f1), 4),
        "temperature": round(temp, 3),
        "ece": round(ece, 4),
        "ood_reject_rate_at_0_25": round(ood_reject_025, 4),
        "ood_reject_rate_at_0_70": round(ood_reject_070, 4),
        "false_recognition_rate_ood_0_70": round(1.0 - ood_reject_070, 4),
        "latency_ms_per_seq": round(latency_ms, 3),
    }, best_state, per_class, cm


def main():
    torch.set_num_threads(4)
    torch.manual_seed(42)
    np.random.seed(42)
    X_126, X_195, y, vocab, records = load_dedup_with_records(target_len=64)
    tr_idx, va_idx, te_idx = split_indices_stratified(y, seed=42)
    manifest_summary = write_manifests(records, tr_idx, va_idx, te_idx, vocab)
    print(f"Manifests written: train={len(tr_idx)}, val={len(va_idx)}, test={len(te_idx)}", flush=True)

    experiments = [
        ("baseline_bilstm_126d", "BiLSTMSignSequenceModel", BaselineBiLSTM(126, 128, 2, len(vocab)), X_126),
        ("tcn_attn_126d", "TemporalConvSignModel", TemporalConvModel(126, 192, len(vocab)), X_126),
        ("transformer_126d", "TransformerTemporalModel", TransformerTemporalModel(126, 128, 4, len(vocab)), X_126),
        ("bilstm_attn_195d", "BiLSTMAttentionModel", BiLSTMAttentionModel(195, 128, 2, len(vocab)), X_195),
        ("tcn_attn_195d", "TemporalConvSignModel", TemporalConvModel(195, 192, len(vocab)), X_195),
        ("transformer_195d", "TransformerTemporalModel", TransformerTemporalModel(195, 128, 4, len(vocab)), X_195),
    ]

    results = []
    best_overall, best_126d, best_126d_state, best_126d_arch = None, None, None, None
    best_details = None
    for name, arch, model, X_feat in experiments:
        m, st, per_cls, cm = train_and_eval_full(
            name, model, X_feat[tr_idx], y[tr_idx], X_feat[va_idx], y[va_idx], X_feat[te_idx], y[te_idx], vocab
        )
        m["arch"] = arch
        results.append(m)
        print(f"[{name}] val={m['best_val_acc']} | top1={m['test_top1_acc']} | top5={m['test_top5_acc']} | f1={m['macro_f1']} | lat={m['latency_ms_per_seq']}ms", flush=True)

        if best_overall is None or m["best_val_acc"] > best_overall["best_val_acc"]:
            best_overall = m
            best_details = (per_cls, cm)
        if m["input_dim"] == 126 and (best_126d is None or m["best_val_acc"] > best_126d["best_val_acc"]):
            best_126d = m
            best_126d_state = st
            best_126d_arch = arch

    report = {
        "phase": "Phase 2",
        "dataset_manifest": manifest_summary,
        "experiments": results,
        "best_overall_model": best_overall,
        "best_deployable_126d_model": best_126d,
        "per_class_metrics_test": best_details[0],
        "confusion_matrix_shape": [len(best_details[1]), len(best_details[1][0])],
        "production_threshold": 0.70,
        "threshold_met": bool(best_overall["test_top1_acc"] >= 0.70),
        "generated_at": datetime.now(timezone.utc).isoformat(),
    }
    PHASE2_REPORT_OUT.write_text(json.dumps(report, indent=2), encoding="utf-8")

    # Deploy best 126d model if it is TemporalConvSignModel (or BaselineBiLSTM) and compatible with ContinuousSignRecognizer
    if best_126d_arch in ("TemporalConvSignModel", "BiLSTMSignSequenceModel"):
        ckpt = {
            "arch": best_126d_arch,
            "state_dict": best_126d_state,
            "vocab": vocab,
            "input_dim": 126,
            "channels": 192 if best_126d_arch == "TemporalConvSignModel" else 128,
            "hidden_dim": 128,
            "num_layers": 2,
            "num_classes": len(vocab),
            "target_len": 64,
            "temperature": best_126d["temperature"],
            "dataset": "ISL-CSLTR (SHA-256 deduplicated)",
            "trained_at": datetime.now(timezone.utc).isoformat(),
        }
        torch.save(ckpt, WEIGHTS_OUT)
        META_OUT.write_text(json.dumps({
            "model": best_126d["name"],
            "arch": best_126d_arch,
            "dataset": "ISL-CSLTR (SHA-256 deduplicated)",
            "licence": "CC BY 4.0",
            "signer_independent": False,
            "total_samples": int(len(y)),
            "train_samples": int(len(tr_idx)),
            "val_samples": int(len(va_idx)),
            "test_samples": int(len(te_idx)),
            "num_classes": len(vocab),
            "target_len": 64,
            "temperature": best_126d["temperature"],
            "best_val_accuracy": best_126d["best_val_acc"],
            "test_accuracy": best_126d["test_top1_acc"],
            "test_top3_accuracy": best_126d["test_top3_acc"],
            "test_top5_accuracy": best_126d["test_top5_acc"],
            "macro_precision": best_126d["macro_precision"],
            "macro_recall": best_126d["macro_recall"],
            "macro_f1": best_126d["macro_f1"],
            "ece": best_126d["ece"],
            "latency_ms_per_seq": best_126d["latency_ms_per_seq"],
            "best_overall_195d_arch": best_overall["name"],
            "best_overall_195d_test_accuracy": best_overall["test_top1_acc"],
            "phase1_baseline_test_accuracy": 0.2824,
            "phase1_best_experiment_test_accuracy": 0.4235,
            "experiment_report": "ml/models/hst001_phase2_experiment_report.json",
            "weights_path": str(WEIGHTS_OUT.relative_to(REPO_ROOT)),
            "trained_at": datetime.now(timezone.utc).isoformat(),
        }, indent=2), encoding="utf-8")
        print(f"Deployed {best_126d['name']} ({best_126d_arch}) -> {WEIGHTS_OUT}", flush=True)


if __name__ == "__main__":
    main()
