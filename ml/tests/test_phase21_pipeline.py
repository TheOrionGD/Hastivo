import json
import sys
from pathlib import Path

import numpy as np
import pytest

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))

from phase21_data_acquisition import (  # noqa: E402
    check_split_leakage,
    make_acquisition_record,
    validate_acquisition_record,
)
from phase21_dataset_audit import run_audit  # noqa: E402
from phase21_segmentation_eval import evaluate_controlled_segmentation  # noqa: E402


def test_phase21_99_class_audit_completeness():
    audit = run_audit()
    assert audit["num_classes"] == 99
    assert audit["total_deduplicated_sequences"] == 682
    assert len(audit["per_class"]) == 99
    assert audit["total_additional_sequences_needed_for_25_per_class"] == 1793


def test_phase21_acquisition_validator_positive_and_negative(tmp_path: Path):
    pose_file = tmp_path / "valid.npz"
    hf = np.random.randn(24, 126).astype(np.float32) * 0.2
    np.savez_compressed(pose_file, hand_features=hf)

    vocab = {"are you free today", "help me"}
    rec = make_acquisition_record(
        sequence_id="seq-001",
        class_label="help me",
        recording_ref="cam-01.mp4",
        signer_id="SIGNER_01",
        start_ms=0,
        end_ms=1500,
        pose_path="valid.npz",
        annotation_status="APPROVED",
        recording_metadata={"fps": 25},
        consent_status="SIGNED_CONSENT",
        provenance="studio_capture_2026",
    )
    seen = set()
    ok, errs = validate_acquisition_record(rec, vocab, seen_hashes=seen, pose_root=tmp_path)
    assert ok and errs == []

    # Duplicate hash must be rejected
    ok_dup, errs_dup = validate_acquisition_record(rec, vocab, seen_hashes=seen, pose_root=tmp_path)
    assert not ok_dup and "DUPLICATE_SEQUENCE_HASH" in errs_dup

    # Missing signer_id and unknown class must be rejected
    bad_rec = dict(rec, signer_id="UNSPECIFIED", class_label="unknown_class", end_ms=0)
    ok_bad, errs_bad = validate_acquisition_record(bad_rec, vocab, pose_root=tmp_path)
    assert not ok_bad
    assert "MISSING_SIGNER_ID" in errs_bad
    assert "UNKNOWN_CLASS_LABEL:unknown_class" in errs_bad
    assert "INVALID_SENTENCE_BOUNDARIES" in errs_bad


def test_phase21_split_leakage_detection():
    tr = [{"video_sha256": "h1", "signer_id": "S1"}]
    va = [{"video_sha256": "h2", "signer_id": "S2"}]
    te = [{"video_sha256": "h3", "signer_id": "S1"}]
    res_hash = check_split_leakage(tr, va, te, require_signer_disjoint=False)
    assert res_hash["passed"] is True
    res_signer = check_split_leakage(tr, va, te, require_signer_disjoint=True)
    assert res_signer["passed"] is False
    assert res_signer["signer_leaks"] == 1


def test_phase21_segmentation_boundary_metrics():
    res = evaluate_controlled_segmentation()
    assert res["precision"] == 1.0
    assert res["recall"] == 1.0
    assert res["f1"] == 1.0
    assert res["false_segmentation_rate"] == 0.0
    assert res["missed_segmentation_rate"] == 0.0
