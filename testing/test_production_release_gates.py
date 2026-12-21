import json
from pathlib import Path

from production_release_gates import evaluate_all_gates, evaluate_hst001, evaluate_hst016


def test_release_gates_require_real_evidence(tmp_path: Path):
    res = evaluate_all_gates(tmp_path)
    assert res["production_approved"] is False
    assert "NO-GO" in res["decision"]
    statuses = {g["gate"]: g["status"] for g in res["gates"]}
    assert statuses["HST-001"] == "NOT_TESTED"
    assert statuses["HST-015"] == "FAIL"
    assert statuses["HST-016"] == "BLOCKED_EXTERNAL_DEPENDENCY"
    assert statuses["Blocker 6"] == "BLOCKED_EXTERNAL_DEPENDENCY"
    assert statuses["HST-017"] == "NOT_TESTED"


def test_hst001_rejects_low_accuracy_from_production(tmp_path: Path):
    meta = tmp_path / "images" / "app" / "models" / "continuous_metadata.json"
    weights = tmp_path / "images" / "app" / "models" / "continuous_bilstm.pt"
    meta.parent.mkdir(parents=True, exist_ok=True)
    weights.write_bytes(b"pt")
    meta.write_text(json.dumps({"weights_path": "images/app/models/continuous_bilstm.pt", "test_accuracy": 0.35}))
    g = evaluate_hst001(tmp_path)
    assert g["status"] == "EXPERIMENTAL"


def test_hst001_requires_signer_independent_for_pass(tmp_path: Path):
    meta = tmp_path / "images" / "app" / "models" / "continuous_metadata.json"
    weights = tmp_path / "images" / "app" / "models" / "continuous_bilstm.pt"
    meta.parent.mkdir(parents=True, exist_ok=True)
    weights.write_bytes(b"pt")
    meta.write_text(json.dumps({
        "weights_path": "images/app/models/continuous_bilstm.pt",
        "test_accuracy": 0.78,
        "signer_independent": False,
    }))
    g = evaluate_hst001(tmp_path)
    assert g["status"] == "EXPERIMENTAL"


def test_hst016_never_counts_experimental_as_validated(tmp_path: Path):
    exp = tmp_path / "client" / "public" / "data" / "isl_experimental_trajectories.json"
    exp.parent.mkdir(parents=True, exist_ok=True)
    exp.write_text(json.dumps({"assets": [{"gloss": "HELLO", "validationStatus": "EXPERIMENTAL_POSE_TRAJECTORY"}]}))
    g = evaluate_hst016(tmp_path)
    assert g["validatedMotionCount"] == 0
    assert g["experimentalTrajectoryCount"] == 1
    assert g["status"] == "BLOCKED_EXTERNAL_DEPENDENCY"


def test_phase9_authoritative_flags_default_blocked(tmp_path: Path):
    res = evaluate_all_gates(tmp_path)
    assert res["release_gate_status"] == "NO-GO"
    assert res["production_approved"] is False
    assert res["webcam_testing_authorized"] is False
    assert res["dataset_collection_complete"] is False
    assert res["signer_independent"] is False
    assert res["offline_accuracy_gate"] is False
    assert res["human_validation_complete"] is False
    assert res["security_gate_passed"] is False
    assert res["deployment_gate_passed"] is False
