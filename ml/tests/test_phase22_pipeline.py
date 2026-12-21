import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))

from phase22_provenance_and_collection import audit_existing_provenance, build_collection_tracker  # noqa: E402


def test_phase22_provenance_never_fabricates_signers():
    prov = audit_existing_provenance()
    assert prov["total_existing_sequences"] == 682
    assert prov["known_distinct_signers"] == 0
    assert prov["signer_metadata_status"] == "UNSPECIFIED_IN_CORPUS"


def test_phase22_collection_tracker_and_retraining_gate():
    tracker = build_collection_tracker()
    assert tracker["retraining_authorized"] is False
    assert tracker["status"] == "PHASE 2.2: ADDITIONAL GENUINE DATA REQUIRED"
    assert tracker["total_shortage_for_25_per_class"] == 1793
    top = tracker["priority_classes_lowest_first"][0]
    assert top["label"] == "what have you planned for your career"
    assert top["existing_verified"] == 2
    assert top["shortage_for_25"] == 23
