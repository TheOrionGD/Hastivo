"""
Phase 2.3 Genuine ISL Dataset Expansion, Contributor Consent Workflow,
Signer-Independent Splitting, and Provenance Integration.

Integrates with:
  - ml/isl_pipeline/phase21_data_acquisition.py
  - ml/isl_pipeline/phase22_provenance_and_collection.py
Generates:
  - ml/models/phase23_collection_tracker.json
  - ml/models/phase23_dataset_manifest.json
"""
import json
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))

from phase21_data_acquisition import (  # noqa: E402
    ACQUIRED_DIR,
    check_split_leakage,
    validate_acquisition_record,
)
from phase22_provenance_and_collection import (  # noqa: E402
    ACQUIRED_JSONL,
    audit_existing_provenance,
    build_collection_tracker,
)

PHASE23_TRACKER_OUT = REPO_ROOT / "ml" / "models" / "phase23_collection_tracker.json"
PHASE23_MANIFEST_OUT = REPO_ROOT / "ml" / "models" / "phase23_dataset_manifest.json"
ISL_CSLTR_ZIP = REPO_ROOT / "ISL_CSLRT_Corpus.zip"


def validate_phase23_record(
    rec: Dict[str, Any],
    valid_vocab: Set[str],
    seen_hashes: Optional[Set[str]] = None,
    pose_root: Path = REPO_ROOT,
) -> Tuple[bool, List[str]]:
    """
    Extends Phase 2.1 12-point integrity check with Phase 2.3 requirements:
    session_id, explicit consent_status == 'GRANTED', and provenance dict/source.
    """
    ok, errors = validate_acquisition_record(rec, valid_vocab, seen_hashes=seen_hashes, pose_root=pose_root)

    session_id = str(rec.get("session_id") or "").strip()
    if not session_id:
        errors.append("MISSING_FIELD:session_id")

    consent = str(rec.get("consent_status") or "").strip().upper()
    if consent not in ("GRANTED", "VERIFIED", "SIGNED"):
        errors.append("INVALID_CONSENT_STATUS")

    prov = rec.get("provenance")
    if not isinstance(prov, dict) or not prov.get("source"):
        errors.append("INVALID_PROVENANCE")

    return len(errors) == 0, errors


def build_signer_independent_splits(
    records: List[Dict[str, Any]],
    train_ratio: float = 0.70,
    val_ratio: float = 0.15,
) -> Dict[str, Any]:
    """
    Splits verified genuine records into strictly signer-disjoint train/validation/test sets.
    Isolates legacy records with unspecified signer_id into `legacy_unspecified` so they
    never contaminate signer-independent evaluation.
    """
    signer_groups: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    legacy_unspecified: List[Dict[str, Any]] = []

    for r in records:
        sid = str(r.get("signer_id") or "").strip()
        if not sid or sid.upper() == "UNSPECIFIED":
            legacy_unspecified.append(r)
        else:
            signer_groups[sid].append(r)

    signers = sorted(signer_groups.keys())
    n_signers = len(signers)
    n_train = max(1, int(round(n_signers * train_ratio))) if n_signers >= 3 else n_signers
    n_val = max(1, int(round(n_signers * val_ratio))) if n_signers >= 3 else 0
    if n_signers >= 3 and n_train + n_val >= n_signers:
        n_train = max(1, n_signers - 2)
        n_val = 1

    train_signers = set(signers[:n_train])
    val_signers = set(signers[n_train : n_train + n_val])
    test_signers = set(signers[n_train + n_val :])

    train_rows = [r for s in train_signers for r in signer_groups[s]]
    val_rows = [r for s in val_signers for r in signer_groups[s]]
    test_rows = [r for s in test_signers for r in signer_groups[s]]

    leakage = check_split_leakage(train_rows, val_rows, test_rows, require_signer_disjoint=True)

    return {
        "train": train_rows,
        "validation": val_rows,
        "test": test_rows,
        "legacy_unspecified": legacy_unspecified,
        "signer_counts": {
            "train": len(train_signers),
            "validation": len(val_signers),
            "test": len(test_signers),
            "total_documented": n_signers,
        },
        "leakage_audit": leakage,
    }


def import_approved_recording(
    rec: Dict[str, Any],
    valid_vocab: Set[str],
    approved_jsonl: Path = ACQUIRED_JSONL,
    pose_root: Path = REPO_ROOT,
) -> Tuple[bool, List[str]]:
    """
    Validates a genuine human signer recording and appends it to approved_annotations.jsonl
    if and only if all Phase 2.1 + Phase 2.3 integrity, consent, and provenance checks pass.
    """
    seen_hashes: Set[str] = set()
    if approved_jsonl.exists():
        for line in approved_jsonl.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            existing = json.loads(line)
            h = existing.get("video_sha256")
            if h:
                seen_hashes.add(h)

    ok, errors = validate_phase23_record(rec, valid_vocab, seen_hashes=seen_hashes, pose_root=pose_root)
    if not ok:
        return False, errors

    approved_jsonl.parent.mkdir(parents=True, exist_ok=True)
    with approved_jsonl.open("a", encoding="utf-8") as f:
        f.write(json.dumps(rec) + "\n")
    return True, []


def run_phase23_pipeline() -> Dict[str, Any]:
    """
    Executes Phase 2.3 data acquisition audit, updates Phase 2.2 tracker,
    and generates phase23_collection_tracker.json and phase23_dataset_manifest.json.
    """
    p22_tracker = build_collection_tracker()
    prov = audit_existing_provenance()
    valid_vocab = set(prov["base_audit"]["per_class"].keys())

    acquired_records: List[Dict[str, Any]] = []
    if ACQUIRED_JSONL.exists():
        seen_hashes: Set[str] = set()
        for line in ACQUIRED_JSONL.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            rec = json.loads(line)
            ok, _ = validate_phase23_record(rec, valid_vocab, seen_hashes=seen_hashes)
            if ok:
                acquired_records.append(rec)

    splits = build_signer_independent_splits(acquired_records)
    corpus_bytes = ISL_CSLTR_ZIP.stat().st_size if ISL_CSLTR_ZIP.exists() else 0
    corpus_gib = round(corpus_bytes / (1024 ** 3), 4)

    manifest = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "dataset_version": "2.3.0",
        "primary_corpus": {
            "name": "ISL-CSLTR",
            "license": "CC BY 4.0",
            "archive_bytes": corpus_bytes,
            "archive_gib": corpus_gib,
            "sequences": prov["total_existing_sequences"],
            "documented_signers": prov["known_distinct_signers"],
            "isolated_from_signer_independent_eval": True,
        },
        "newly_acquired_genuine": {
            "total_valid": len(acquired_records),
            "signer_counts": splits["signer_counts"],
            "leakage_audit": splits["leakage_audit"],
        },
        "retraining_authorized": p22_tracker["retraining_authorized"],
        "offline_accuracy_gate": 0.70,
    }

    PHASE23_TRACKER_OUT.parent.mkdir(parents=True, exist_ok=True)
    PHASE23_TRACKER_OUT.write_text(json.dumps(p22_tracker, indent=2), encoding="utf-8")
    PHASE23_MANIFEST_OUT.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest


if __name__ == "__main__":
    res = run_phase23_pipeline()
    print(json.dumps(res, indent=2))
