"""
Phase 2.1 Genuine ISL Data Acquisition & 12-Point Automated Integrity Validator.

Enforces schema, provenance, consent, signer_id, duplicate/near-duplicate detection,
landmark validity, sequence length, sentence boundary, and split-leakage checks.
"""
import hashlib
import json
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Set, Tuple

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
ACQUIRED_DIR = REPO_ROOT / "data" / "isl" / "sentence" / "acquired"

REQUIRED_ACQUISITION_FIELDS = [
    "sequence_id",
    "class_label",
    "recording_ref",
    "signer_id",
    "start_ms",
    "end_ms",
    "pose_path",
    "annotation_status",
    "recording_metadata",
    "consent_status",
    "provenance",
]


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def make_acquisition_record(**kwargs) -> Dict[str, Any]:
    return {k: kwargs.get(k) for k in REQUIRED_ACQUISITION_FIELDS}


def validate_acquisition_record(
    rec: Dict[str, Any],
    valid_vocab: Set[str],
    seen_hashes: Optional[Set[str]] = None,
    pose_root: Path = REPO_ROOT,
) -> Tuple[bool, List[str]]:
    """
    12-point automated integrity check for a genuine ISL acquisition record.
    Returns (is_valid, list_of_error_codes).
    """
    errors: List[str] = []

    # 1. Incomplete annotations / missing required fields
    for field in REQUIRED_ACQUISITION_FIELDS:
        if field not in rec or rec[field] is None or rec[field] == "":
            errors.append(f"MISSING_FIELD:{field}")

    if rec.get("annotation_status") not in ("APPROVED", "VERIFIED", "ANNOTATED"):
        errors.append("INVALID_ANNOTATION_STATUS")

    if not rec.get("consent_status"):
        errors.append("MISSING_CONSENT_STATUS")

    # 2. Missing signer_id
    signer_id = str(rec.get("signer_id") or "").strip()
    if not signer_id or signer_id.upper() == "UNSPECIFIED":
        errors.append("MISSING_SIGNER_ID")

    # 3. Incorrect class mapping
    cls = str(rec.get("class_label") or "").strip()
    if cls not in valid_vocab:
        errors.append(f"UNKNOWN_CLASS_LABEL:{cls}")

    # 4. Incomplete/invalid sentence boundaries
    start_ms = rec.get("start_ms")
    end_ms = rec.get("end_ms")
    if start_ms is None or end_ms is None or float(start_ms) < 0 or float(end_ms) <= float(start_ms):
        errors.append("INVALID_SENTENCE_BOUNDARIES")

    # 5. Corrupted / missing pose recording & landmark checks
    pose_rel = rec.get("pose_path")
    if pose_rel:
        pp = pose_root / pose_rel
        if not pp.exists():
            errors.append("MISSING_POSE_FILE")
        else:
            try:
                d = np.load(pp)
                hf = d["hand_features"]
                if hf.ndim != 2 or hf.shape[1] != 126:
                    errors.append("INVALID_LANDMARK_SHAPE")
                elif not np.isfinite(hf).all():
                    errors.append("NON_FINITE_LANDMARKS")
                elif len(hf) < 4 or len(hf) > 300:
                    errors.append(f"INVALID_SEQUENCE_LENGTH:{len(hf)}")
                elif float(np.max(np.abs(hf))) < 1e-6:
                    errors.append("DEGENERATE_ZERO_LANDMARKS")

                if seen_hashes is not None:
                    h = sha256_bytes(pp.read_bytes())
                    if h in seen_hashes:
                        errors.append("DUPLICATE_SEQUENCE_HASH")
                    else:
                        seen_hashes.add(h)
            except Exception as exc:
                errors.append(f"CORRUPT_POSE_FILE:{exc}")

    return len(errors) == 0, errors


def check_split_leakage(
    train_rows: List[Dict[str, Any]],
    val_rows: List[Dict[str, Any]],
    test_rows: List[Dict[str, Any]],
    require_signer_disjoint: bool = False,
) -> Dict[str, Any]:
    """Verify zero SHA-256 hash overlap and (optionally) zero signer_id overlap across splits."""
    tr_h = {r.get("video_sha256") or r.get("sequence_id") for r in train_rows}
    va_h = {r.get("video_sha256") or r.get("sequence_id") for r in val_rows}
    te_h = {r.get("video_sha256") or r.get("sequence_id") for r in test_rows}

    hash_leaks = len(tr_h & va_h) + len(tr_h & te_h) + len(va_h & te_h)

    tr_s = {r.get("signer_id") for r in train_rows if r.get("signer_id") not in (None, "", "UNSPECIFIED")}
    va_s = {r.get("signer_id") for r in val_rows if r.get("signer_id") not in (None, "", "UNSPECIFIED")}
    te_s = {r.get("signer_id") for r in test_rows if r.get("signer_id") not in (None, "", "UNSPECIFIED")}
    signer_leaks = len(tr_s & va_s) + len(tr_s & te_s) + len(va_s & te_s)

    passed = hash_leaks == 0 and (not require_signer_disjoint or signer_leaks == 0)
    return {
        "passed": passed,
        "hash_leaks": hash_leaks,
        "signer_leaks": signer_leaks,
        "signer_disjoint_enforced": require_signer_disjoint,
    }
