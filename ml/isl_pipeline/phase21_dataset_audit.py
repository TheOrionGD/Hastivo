"""
Phase 2.1 Complete 99-Class Dataset Quality Audit for HASTIVO ISL-CSLTR.

Generates:
  - ml/models/phase21_dataset_audit.json
"""
import json
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
MANIFESTS_DIR = REPO_ROOT / "data" / "isl" / "sentence" / "manifests"
ANNOTATIONS_PATH = REPO_ROOT / "data" / "isl" / "sentence" / "annotations" / "unified_sentence_annotations.jsonl"
OUT_PATH = REPO_ROOT / "ml" / "models" / "phase21_dataset_audit.json"

TARGET_MIN_PER_CLASS = 25
TARGET_MAX_PER_CLASS = 30
TARGET_MIN_SIGNERS = 10


def run_audit() -> dict:
    split_rows = {}
    for split in ("train", "validation", "test"):
        p = MANIFESTS_DIR / f"{split}.jsonl"
        split_rows[split] = [
            json.loads(l) for l in p.read_text(encoding="utf-8").splitlines() if l.strip()
        ]

    all_rows = split_rows["train"] + split_rows["validation"] + split_rows["test"]
    vocab = sorted({r["label"] for r in all_rows})

    per_class = {}
    for idx, cls in enumerate(vocab):
        tr = [r for r in split_rows["train"] if r["label"] == cls]
        va = [r for r in split_rows["validation"] if r["label"] == cls]
        te = [r for r in split_rows["test"] if r["label"] == cls]
        tot = tr + va + te
        lengths = [int(r.get("num_frames", 0)) for r in tot]
        signers = sorted({str(r.get("signer_id") or "UNSPECIFIED") for r in tot})

        mh_ratios = []
        for r in tot:
            pp = REPO_ROOT / r["pose_path"]
            if pp.exists():
                d = np.load(pp)
                mh_ratios.append(float(d["missing_hand"].mean()))

        shortage_25 = max(0, TARGET_MIN_PER_CLASS - len(tot))
        shortage_30 = max(0, TARGET_MAX_PER_CLASS - len(tot))
        issues = []
        if len(tot) < TARGET_MIN_PER_CLASS:
            issues.append(f"INSUFFICIENT_SAMPLES({len(tot)}<{TARGET_MIN_PER_CLASS})")
        if len(va) == 0:
            issues.append("MISSING_IN_VALIDATION")
        if len(te) == 0:
            issues.append("MISSING_IN_TEST")
        if signers == ["UNSPECIFIED"]:
            issues.append("MISSING_SIGNER_ID")
        if mh_ratios and np.mean(mh_ratios) > 0.35:
            issues.append(f"HIGH_MISSING_HAND({np.mean(mh_ratios):.2f})")

        per_class[cls] = {
            "class_id": idx,
            "label": cls,
            "total": len(tot),
            "train": len(tr),
            "validation": len(va),
            "test": len(te),
            "min_frames": int(min(lengths)) if lengths else 0,
            "median_frames": float(np.median(lengths)) if lengths else 0.0,
            "max_frames": int(max(lengths)) if lengths else 0,
            "mean_missing_hand": round(float(np.mean(mh_ratios)), 4) if mh_ratios else 0.0,
            "signers": signers,
            "shortage_for_25": shortage_25,
            "shortage_for_30": shortage_30,
            "issues": issues,
        }

    total_shortage_25 = sum(v["shortage_for_25"] for v in per_class.values())
    total_shortage_30 = sum(v["shortage_for_30"] for v in per_class.values())

    audit = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "dataset": "ISL-CSLTR (SHA-256 deduplicated)",
        "num_classes": len(vocab),
        "total_deduplicated_sequences": len(all_rows),
        "split_counts": {k: len(v) for k, v in split_rows.items()},
        "classes_missing_in_val": sum(1 for v in per_class.values() if v["validation"] == 0),
        "classes_missing_in_test": sum(1 for v in per_class.values() if v["test"] == 0),
        "classes_below_target_25": sum(1 for v in per_class.values() if v["total"] < TARGET_MIN_PER_CLASS),
        "total_additional_sequences_needed_for_25_per_class": total_shortage_25,
        "total_additional_sequences_needed_for_30_per_class": total_shortage_30,
        "target_min_signers": TARGET_MIN_SIGNERS,
        "distinct_known_signers": 0,
        "signer_independent_possible": False,
        "per_class": per_class,
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(audit, indent=2), encoding="utf-8")
    return audit


if __name__ == "__main__":
    res = run_audit()
    print(
        f"Audited {res['num_classes']} classes, {res['total_deduplicated_sequences']} sequences | "
        f"missing_val={res['classes_missing_in_val']}, missing_test={res['classes_missing_in_test']} | "
        f"shortage_for_25={res['total_additional_sequences_needed_for_25_per_class']}"
    )
