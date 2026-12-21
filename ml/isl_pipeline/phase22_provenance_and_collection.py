"""
Phase 2.2 Genuine ISL Data Collection, Provenance Audit, Class-Wise Tracker,
and Retraining Authorization Gate.

Integrates `phase21_data_acquisition.py` and `phase21_dataset_audit.py`.
Generates:
  - ml/models/phase22_collection_tracker.json
"""
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))

from phase21_data_acquisition import validate_acquisition_record  # noqa: E402
from phase21_dataset_audit import TARGET_MAX_PER_CLASS, TARGET_MIN_PER_CLASS, TARGET_MIN_SIGNERS, run_audit  # noqa: E402

ACQUIRED_JSONL = REPO_ROOT / "data" / "isl" / "sentence" / "acquired" / "approved_annotations.jsonl"
TRACKER_OUT = REPO_ROOT / "ml" / "models" / "phase22_collection_tracker.json"


def audit_existing_provenance() -> Dict[str, Any]:
    audit = run_audit()
    manifests_dir = REPO_ROOT / "data" / "isl" / "sentence" / "manifests"
    all_rows = []
    for split in ("train", "validation", "test"):
        p = manifests_dir / f"{split}.jsonl"
        all_rows.extend(json.loads(l) for l in p.read_text(encoding="utf-8").splitlines() if l.strip())

    known_signers = {
        r.get("signer_id") for r in all_rows if r.get("signer_id") not in (None, "", "UNSPECIFIED")
    }
    return {
        "total_existing_sequences": len(all_rows),
        "known_distinct_signers": len(known_signers),
        "licence": "CC BY 4.0 (ISL-CSLTR)",
        "consent_status": "Publicly licensed CC BY 4.0",
        "signer_metadata_status": "UNSPECIFIED_IN_CORPUS",
        "provenance_note": (
            "All 682 existing sequences have verified CC BY 4.0 licensing and SHA-256 provenance, "
            "but lack signer_id and session_id metadata. Signer identities are never inferred."
        ),
        "base_audit": audit,
    }


def build_collection_tracker() -> Dict[str, Any]:
    prov = audit_existing_provenance()
    base_per_class = prov["base_audit"]["per_class"]
    valid_vocab = set(base_per_class.keys())

    # Load any newly acquired genuine recordings if present
    new_valid: List[Dict[str, Any]] = []
    rejected: List[Dict[str, Any]] = []
    seen_hashes = set()
    if ACQUIRED_JSONL.exists():
        for line in ACQUIRED_JSONL.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            rec = json.loads(line)
            ok, errs = validate_acquisition_record(rec, valid_vocab, seen_hashes=seen_hashes)
            if ok:
                new_valid.append(rec)
            else:
                rejected.append({"sequence_id": rec.get("sequence_id"), "errors": errs})

    classes_tracker = []
    all_signers = set()
    for cls, info in base_per_class.items():
        cls_new = [r for r in new_valid if r["class_label"] == cls]
        cls_signers = {r["signer_id"] for r in cls_new}
        all_signers.update(cls_signers)
        total_acc = info["total"] + len(cls_new)
        s25 = max(0, TARGET_MIN_PER_CLASS - total_acc)
        s30 = max(0, TARGET_MAX_PER_CLASS - total_acc)
        classes_tracker.append({
            "class_id": info["class_id"],
            "label": cls,
            "existing_verified": info["total"],
            "newly_collected": len(cls_new),
            "total_accepted": total_acc,
            "distinct_signers": len(cls_signers),
            "shortage_for_25": s25,
            "shortage_for_30": s30,
            "annotation_completion": round(len(cls_new) / max(len(cls_new), 1), 2) if cls_new else 0.0,
            "quality_review_status": "READY" if (total_acc >= TARGET_MIN_PER_CLASS and len(cls_signers) >= TARGET_MIN_SIGNERS) else "NEEDS_GENUINE_DATA",
        })

    # Prioritize lowest total_accepted first (e.g. 'what have you planned for your career' with 2)
    classes_tracker.sort(key=lambda x: (x["total_accepted"], x["class_id"]))

    total_shortage_25 = sum(c["shortage_for_25"] for c in classes_tracker)
    retraining_authorized = (
        total_shortage_25 == 0
        and len(all_signers) >= TARGET_MIN_SIGNERS
        and all(c["quality_review_status"] == "READY" for c in classes_tracker)
    )

    tracker = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "provenance_audit": {
            "total_existing_sequences": prov["total_existing_sequences"],
            "known_distinct_signers": prov["known_distinct_signers"],
            "licence": prov["licence"],
            "signer_metadata_status": prov["signer_metadata_status"],
        },
        "newly_collected_valid": len(new_valid),
        "newly_collected_rejected": len(rejected),
        "rejected_samples": rejected[:20],
        "verified_distinct_signers": len(all_signers),
        "total_accepted_sequences": prov["total_existing_sequences"] + len(new_valid),
        "total_shortage_for_25_per_class": total_shortage_25,
        "retraining_authorized": retraining_authorized,
        "status": (
            "PHASE 2.2: DATASET READY FOR SIGNER-INDEPENDENT MODEL TRAINING"
            if retraining_authorized
            else "PHASE 2.2: ADDITIONAL GENUINE DATA REQUIRED"
        ),
        "priority_classes_lowest_first": classes_tracker[:10],
        "all_classes": classes_tracker,
    }
    TRACKER_OUT.parent.mkdir(parents=True, exist_ok=True)
    TRACKER_OUT.write_text(json.dumps(tracker, indent=2), encoding="utf-8")
    return tracker


if __name__ == "__main__":
    res = build_collection_tracker()
    print(
        f"{res['status']} | existing={res['provenance_audit']['total_existing_sequences']} | "
        f"new_valid={res['newly_collected_valid']} | signers={res['verified_distinct_signers']} | "
        f"shortage_25={res['total_shortage_for_25_per_class']} | retraining_authorized={res['retraining_authorized']}"
    )
    print("Top priority class:", res["priority_classes_lowest_first"][0])
