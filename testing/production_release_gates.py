"""
Centralized Production Release-Gate Verifier for HASTIVO.
Inspects real artifacts, model metadata, GLB binary headers, security audit outputs,
and hardware/human verification evidence. Never trusts manually edited status strings.
"""
import json
import struct
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

REPO_ROOT = Path(__file__).resolve().parent.parent

VALID_STATES = {
    "PASS",
    "FAIL",
    "BLOCKED_EXTERNAL_DEPENDENCY",
    "NOT_TESTED",
    "EXPERIMENTAL",
}

HST001_PROD_THRESHOLD = 0.70


def _read_json(path: Path) -> Dict[str, Any]:
    if not path.exists():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return {}


def _inspect_glb_morph_targets(glb_path: Path) -> int:
    if not glb_path.exists():
        return 0
    try:
        data = glb_path.read_bytes()
        if len(data) < 20 or data[:4] != b"glTF":
            return 0
        chunk_len, _ = struct.unpack("<II", data[12:20])
        gltf = json.loads(data[20 : 20 + chunk_len].decode("utf-8"))
        names = set()
        for m in gltf.get("meshes", []):
            for n in m.get("extras", {}).get("targetNames", []) or []:
                names.add(n)
            for p in m.get("primitives", []):
                for n in p.get("extras", {}).get("targetNames", []) or []:
                    names.add(n)
        return len(names)
    except Exception:
        return 0


def evaluate_hst001(repo_root: Path = REPO_ROOT) -> Dict[str, Any]:
    meta_path = repo_root / "images" / "app" / "models" / "continuous_metadata.json"
    meta = _read_json(meta_path)
    weights_rel = meta.get("weights_path")
    weights_exists = bool(weights_rel and (repo_root / weights_rel).exists())
    test_acc = meta.get("test_accuracy")

    if not meta or not weights_exists or test_acc is None:
        return {
            "gate": "HST-001",
            "status": "NOT_TESTED",
            "reason": "Missing continuous sentence model weights or evaluation metadata.",
            "evidence": [str(meta_path.relative_to(repo_root))],
        }
    offline_pass = float(test_acc) >= HST001_PROD_THRESHOLD
    if offline_pass and meta.get("signer_independent") is True:
        status = "PASS"
    elif float(test_acc) >= 0.20:
        status = "EXPERIMENTAL"
    else:
        status = "FAIL"

    return {
        "gate": "HST-001",
        "status": status,
        "offline_accuracy_gate": "PASS" if offline_pass else "BLOCKED",
        "webcam_testing_authorized": offline_pass,
        "test_accuracy": test_acc,
        "signer_independent": bool(meta.get("signer_independent", False)),
        "threshold": HST001_PROD_THRESHOLD,
        "trained_at": meta.get("trained_at"),
        "evidence": [str(meta_path.relative_to(repo_root)), str(weights_rel)],
    }


def evaluate_hst009(repo_root: Path = REPO_ROOT) -> Dict[str, Any]:
    ev_path = repo_root / "testing" / "webcam_browser_evidence.json"
    ev = _read_json(ev_path)
    if not ev:
        return {
            "gate": "HST-009",
            "status": "NOT_TESTED",
            "reason": "Missing testing/webcam_browser_evidence.json",
            "evidence": [],
        }
    browser_ok = bool(ev.get("browserCameraFlowVerified"))
    human_ok = bool(ev.get("humanSigningVerified"))
    tracks_released = bool(ev.get("mediaTracksReleased"))
    if browser_ok and human_ok and tracks_released:
        status = "PASS"
    else:
        status = "BLOCKED_EXTERNAL_DEPENDENCY"
    return {
        "gate": "HST-009",
        "status": status,
        "browserCameraFlowVerified": browser_ok,
        "humanSigningVerified": human_ok,
        "mediaTracksReleased": tracks_released,
        "timestamp": ev.get("timestamp"),
        "evidence": [str(ev_path.relative_to(repo_root))],
    }


def evaluate_hst015(repo_root: Path = REPO_ROOT) -> Dict[str, Any]:
    glb_path = repo_root / "client" / "public" / "models" / "mpfb-cc0.glb"
    lic_path = repo_root / "client" / "public" / "models" / "LICENSES.md"
    webgl_ev = _read_json(repo_root / "testing" / "avatar_webgl_evidence.json")
    morph_count = _inspect_glb_morph_targets(glb_path)

    if morph_count == 0 or not lic_path.exists():
        return {
            "gate": "HST-015",
            "status": "FAIL",
            "morphTargetCount": morph_count,
            "reason": "Facially rigged CC-licensed GLB avatar or license record missing.",
            "evidence": [],
        }
    if not webgl_ev.get("hasFacialRig") or not webgl_ev.get("sceneReady"):
        return {
            "gate": "HST-015",
            "status": "NOT_TESTED",
            "morphTargetCount": morph_count,
            "reason": "WebGL runtime facial rig verification evidence missing or incomplete.",
            "evidence": [str(glb_path.relative_to(repo_root))],
        }
    return {
        "gate": "HST-015",
        "status": "PASS",
        "morphTargetCount": morph_count,
        "licenseVerified": "CC0-1.0",
        "timestamp": webgl_ev.get("timestamp"),
        "evidence": [
            str(glb_path.relative_to(repo_root)),
            str(lic_path.relative_to(repo_root)),
            "testing/avatar_webgl_evidence.json",
        ],
    }


def evaluate_hst016(repo_root: Path = REPO_ROOT) -> Dict[str, Any]:
    val_path = repo_root / "client" / "public" / "data" / "isl_validated_mocap.json"
    exp_path = repo_root / "client" / "public" / "data" / "isl_experimental_trajectories.json"
    val_data = _read_json(val_path)
    exp_data = _read_json(exp_path)

    validated_assets = [
        a for a in (val_data.get("assets") or [])
        if a.get("validationStatus") == "VALIDATED_ISL_MOCAP"
        and a.get("linguisticValidation") == "APPROVED"
        and a.get("provenance", {}).get("source")
    ]
    if len(validated_assets) > 0:
        status = "PASS"
    else:
        status = "BLOCKED_EXTERNAL_DEPENDENCY"

    return {
        "gate": "HST-016",
        "status": status,
        "validatedMotionCount": len(validated_assets),
        "experimentalTrajectoryCount": len(exp_data.get("assets") or []),
        "evidence": [p for p in ["client/public/data/isl_experimental_trajectories.json", "client/public/data/isl_validated_mocap.json"] if (repo_root / p).exists()],
    }


def evaluate_blocker6(repo_root: Path = REPO_ROOT) -> Dict[str, Any]:
    proto = repo_root / "docs" / "production-readiness" / "ISL_PILOT_PROTOCOL.md"
    ev_path = repo_root / "testing" / "pilot_evaluation_evidence.json"
    ev = _read_json(ev_path)
    interp = int(ev.get("qualifiedInterpreters", 0) or 0)
    deaf = int(ev.get("deafHohParticipants", 0) or 0)
    s0 = int(ev.get("s0Issues", 0) or 0)

    if interp >= 2 and deaf >= 5 and s0 == 0 and ev.get("signedReportPath"):
        status = "PASS"
    else:
        status = "BLOCKED_EXTERNAL_DEPENDENCY"

    return {
        "gate": "Blocker 6",
        "status": status,
        "protocolReady": proto.exists(),
        "qualifiedInterpreters": interp,
        "deafHohParticipants": deaf,
        "evidence": [str(proto.relative_to(repo_root))] if proto.exists() else [],
    }


def evaluate_hst017(repo_root: Path = REPO_ROOT) -> Dict[str, Any]:
    ev_path = repo_root / "testing" / "security_audit_evidence.json"
    ev = _read_json(ev_path)
    if not ev:
        return {
            "gate": "HST-017",
            "status": "NOT_TESTED",
            "reason": "Missing testing/security_audit_evidence.json",
            "evidence": [],
        }
    srv = ev.get("serverHighCritical", -1)
    cli = ev.get("clientHighCritical", -1)
    status = "PASS" if (srv == 0 and cli == 0) else "FAIL"
    return {
        "gate": "HST-017",
        "status": status,
        "serverHighCritical": srv,
        "clientHighCritical": cli,
        "timestamp": ev.get("timestamp"),
        "evidence": [str(ev_path.relative_to(repo_root))],
    }


def evaluate_all_gates(repo_root: Path = REPO_ROOT) -> Dict[str, Any]:
    hst001 = evaluate_hst001(repo_root)
    hst009 = evaluate_hst009(repo_root)
    hst015 = evaluate_hst015(repo_root)
    hst016 = evaluate_hst016(repo_root)
    blocker6 = evaluate_blocker6(repo_root)
    hst017 = evaluate_hst017(repo_root)

    gates: List[Dict[str, Any]] = [
        hst001,
        hst009,
        hst015,
        hst016,
        blocker6,
        hst017,
    ]
    all_pass = all(g["status"] == "PASS" for g in gates)
    any_fail = any(g["status"] == "FAIL" or g["status"] == "NOT_TESTED" for g in gates)
    if all_pass:
        decision = "GO — FULL PUBLIC PRODUCTION ROLLOUT"
        release_gate_status = "GO"
    elif any_fail:
        decision = "NO-GO — RELEASE BLOCKED"
        release_gate_status = "NO-GO"
    else:
        # Only EXPERIMENTAL / BLOCKED_EXTERNAL_DEPENDENCY remain (no FAIL/NOT_TESTED)
        decision = "NO-GO — RELEASE BLOCKED (CONDITIONAL GO FOR CONTROLLED STAGING)"
        release_gate_status = "NO-GO"

    tracker = _read_json(repo_root / "ml" / "models" / "phase22_collection_tracker.json")
    total_sequences = tracker.get("total_sequences", 0)
    distinct_signers = tracker.get("distinct_signers", 0)
    dataset_collection_complete = bool(
        total_sequences >= 2475 and distinct_signers >= 10 and tracker.get("classes_below_target", 99) == 0
    )

    signer_independent = bool(hst001.get("signer_independent", False))
    offline_accuracy_gate = hst001.get("offline_accuracy_gate", "BLOCKED") == "PASS"
    webcam_testing_authorized = bool(hst001.get("webcam_testing_authorized", False)) and signer_independent
    human_validation_complete = (
        hst009["status"] == "PASS"
        and hst016["status"] == "PASS"
        and blocker6["status"] == "PASS"
    )
    security_gate_passed = hst017["status"] == "PASS"
    deployment_gate_passed = all_pass

    return {
        "evaluated_at": datetime.now(timezone.utc).isoformat(),
        "decision": decision,
        "release_gate_status": release_gate_status,
        "production_approved": all_pass,
        "webcam_testing_authorized": webcam_testing_authorized,
        "dataset_collection_complete": dataset_collection_complete,
        "signer_independent": signer_independent,
        "offline_accuracy_gate": offline_accuracy_gate,
        "human_validation_complete": human_validation_complete,
        "security_gate_passed": security_gate_passed,
        "deployment_gate_passed": deployment_gate_passed,
        "gates": gates,
    }


if __name__ == "__main__":
    result = evaluate_all_gates()
    print(json.dumps(result, indent=2))
