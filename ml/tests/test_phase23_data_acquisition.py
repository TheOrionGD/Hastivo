import json
import sys
from pathlib import Path

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))

from phase23_data_acquisition import (  # noqa: E402
    build_signer_independent_splits,
    import_approved_recording,
    validate_phase23_record,
)


def _make_pose_npz(path: Path, seed: int = 1) -> str:
    rng = np.random.default_rng(seed)
    hf = rng.normal(0.0, 0.2, size=(16, 126)).astype(np.float32)
    path.parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(path, hand_features=hf)
    return str(path)


def _valid_record(pose_rel: str, signer_id: str = "S001", seq_id: str = "seq_001") -> dict:
    return {
        "sequence_id": seq_id,
        "class_label": "help me",
        "recording_ref": f"rec_{seq_id}",
        "signer_id": signer_id,
        "session_id": "sess_001",
        "start_ms": 0,
        "end_ms": 2000,
        "pose_path": pose_rel,
        "annotation_status": "APPROVED",
        "recording_metadata": {"fps": 30},
        "consent_status": "GRANTED",
        "provenance": {"source": "hastivo_contributor_portal", "license": "CC BY 4.0"},
        "dataset_version": "2.3.0",
    }


def test_phase23_valid_import_and_duplicate_rejection(tmp_path: Path):
    pose_rel = "poses/s1.npz"
    _make_pose_npz(tmp_path / pose_rel, seed=10)
    vocab = {"help me"}
    approved_jsonl = tmp_path / "approved_annotations.jsonl"

    rec1 = _valid_record(pose_rel, signer_id="S001", seq_id="seq_001")
    ok, errs = import_approved_recording(rec1, vocab, approved_jsonl=approved_jsonl, pose_root=tmp_path)
    assert ok is True
    assert errs == []
    assert approved_jsonl.exists()

    # Duplicate pose file hash must be rejected
    seen = set()
    ok1, _ = validate_phase23_record(rec1, vocab, seen_hashes=seen, pose_root=tmp_path)
    assert ok1 is True
    rec_dup = _valid_record(pose_rel, signer_id="S002", seq_id="seq_002")
    ok2, errs2 = validate_phase23_record(rec_dup, vocab, seen_hashes=seen, pose_root=tmp_path)
    assert ok2 is False
    assert "DUPLICATE_SEQUENCE_HASH" in errs2


def test_phase23_rejects_invalid_annotation_signer_consent_provenance(tmp_path: Path):
    pose_rel = "poses/s2.npz"
    _make_pose_npz(tmp_path / pose_rel, seed=20)
    vocab = {"help me"}

    bad = _valid_record(pose_rel)
    bad["signer_id"] = "UNSPECIFIED"
    bad["consent_status"] = "DENIED"
    bad["provenance"] = "invalid_string"
    bad["annotation_status"] = "DRAFT"
    bad["session_id"] = ""

    ok, errs = validate_phase23_record(bad, vocab, pose_root=tmp_path)
    assert ok is False
    assert "MISSING_SIGNER_ID" in errs
    assert "INVALID_CONSENT_STATUS" in errs
    assert "INVALID_PROVENANCE" in errs
    assert "INVALID_ANNOTATION_STATUS" in errs
    assert "MISSING_FIELD:session_id" in errs


def test_phase23_signer_independent_splits_and_legacy_isolation():
    records = [
        {"sequence_id": "a1", "signer_id": "S001", "video_sha256": "h1"},
        {"sequence_id": "a2", "signer_id": "S002", "video_sha256": "h2"},
        {"sequence_id": "a3", "signer_id": "S003", "video_sha256": "h3"},
        {"sequence_id": "a4", "signer_id": "S004", "video_sha256": "h4"},
        {"sequence_id": "leg1", "signer_id": "UNSPECIFIED", "video_sha256": "h5"},
        {"sequence_id": "leg2", "signer_id": "", "video_sha256": "h6"},
    ]
    splits = build_signer_independent_splits(records)
    assert len(splits["legacy_unspecified"]) == 2
    assert splits["leakage_audit"]["passed"] is True
    assert splits["leakage_audit"]["signer_leaks"] == 0
    assert splits["signer_counts"]["total_documented"] == 4
