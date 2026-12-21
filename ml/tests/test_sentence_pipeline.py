import json
import sys
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))

from sentence_pipeline import (  # noqa: E402
    build_dataset_registry,
    check_storage_budget,
    extract_sentence_video_poses,
    make_sentence_record,
    validate_sentence_record,
)


def test_registry_excludes_isign():
    reg = build_dataset_registry()
    assert reg["iSignExcluded"] is True
    ids = {d["id"] for d in reg["datasets"]}
    assert "isign" not in ids
    assert {"isl_csltr", "ish_news", "fdmse_isl"}.issubset(ids)


def test_storage_budget_enforcement():
    ok = check_storage_budget(1.0)
    assert ok["withinBudget"] is True
    assert ok["operationalReserveGB"] > 0
    over = check_storage_budget(99999.0)
    assert over["withinBudget"] is False


def test_schema_validation_positive_and_negative():
    valid = make_sentence_record(sample_id="csltr:001", source_dataset="isl_csltr", source_video_id="v001", sentence_start_ms=0, sentence_end_ms=1500)
    ok, errs = validate_sentence_record(valid)
    assert ok and errs == []

    bad_ts = make_sentence_record(sample_id="csltr:002", source_dataset="isl_csltr", sentence_start_ms=2000, sentence_end_ms=1000)
    ok2, errs2 = validate_sentence_record(bad_ts)
    assert not ok2 and "INVALID_SENTENCE_TIMESTAMP_RANGE" in errs2

    missing_vid = make_sentence_record(sample_id="csltr:003", source_dataset="isl_csltr", video_path="data/isl/sentence/raw/isl_csltr/nonexistent.mp4")
    ok3, errs3 = validate_sentence_record(missing_vid, check_video_exists=True)
    assert not ok3 and "MISSING_VIDEO_FILE" in errs3


def test_corrupt_or_missing_video_extraction(tmp_path):
    missing = tmp_path / "missing.mp4"
    res, info = extract_sentence_video_poses(missing, None)
    assert res is None and info["error"] == "MISSING_OR_EMPTY_VIDEO"

    corrupt = tmp_path / "corrupt.mp4"
    corrupt.write_bytes(b"not-a-valid-mp4")
    res2, info2 = extract_sentence_video_poses(corrupt, None)
    assert res2 is None and info2["error"] == "CORRUPT_OR_UNREADABLE_VIDEO"
