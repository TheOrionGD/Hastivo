"""
Kinematic Pose & Keyframe Generator.
Transforms resolved dataset trajectories into versioned, constrained
anatomical joint keyframes for the elbow-to-fingertips rig.
"""
import time
from typing import Dict, Any, List, Optional
from .joint_schema import (
    SCHEMA_VERSION,
    COORDINATE_SYSTEM,
    ANGLE_UNIT,
    JOINT_LIMITS,
    clamp,
    validate_kinematics,
)
from .gesture_resolver import resolve_gesture_asset


def _map_finger(finger_data: Any) -> Dict[str, float]:
    lo, hi = JOINT_LIMITS["finger_flex"]
    s_lo, s_hi = JOINT_LIMITS["finger_spread"]
    if isinstance(finger_data, (int, float)):
        flex = clamp(float(finger_data) * 1.4, lo, hi)
        return {"mcp": flex, "pip": flex * 0.85, "dip": flex * 0.6, "spread": 0.0}
    if isinstance(finger_data, dict):
        flex = clamp(float(finger_data.get("flex", finger_data.get("curl", 0.0))), lo, hi)
        return {
            "mcp": flex,
            "pip": clamp(float(finger_data.get("middle", flex * 0.85)), lo, hi),
            "dip": clamp(float(finger_data.get("distal", flex * 0.6)), lo, hi),
            "spread": clamp(float(finger_data.get("spread", 0.0)), s_lo, s_hi),
        }
    return {"mcp": 0.0, "pip": 0.0, "dip": 0.0, "spread": 0.0}


def _map_hand(hand_data: Optional[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    if not isinstance(hand_data, dict):
        return None
    wrist = hand_data.get("wristRotation") or [0.0, 0.0, 0.0]
    palm = hand_data.get("palmOrientation") or [0.0, 0.0, 0.0]
    fingers = hand_data.get("fingers") or {}

    w_lo, w_hi = JOINT_LIMITS["wrist_flex"]
    d_lo, d_hi = JOINT_LIMITS["wrist_dev"]

    wx = wrist[0] if isinstance(wrist, list) and len(wrist) > 0 else 0.0
    wy = wrist[1] if isinstance(wrist, list) and len(wrist) > 1 else 0.0
    wz = wrist[2] if isinstance(wrist, list) and len(wrist) > 2 else 0.0

    px = palm[0] if isinstance(palm, list) and len(palm) > 0 else 0.0
    py = palm[1] if isinstance(palm, list) and len(palm) > 1 else 0.0
    pz = palm[2] if isinstance(palm, list) and len(palm) > 2 else 0.0

    return {
        "elbow": {"flex": 0.0},
        "forearm": {"pronation": 0.0},
        "wrist": {
            "flex": clamp(float(wx), w_lo, w_hi),
            "deviation": clamp(float(wy), d_lo, d_hi),
            "rotation": clamp(float(wz), d_lo, d_hi),
        },
        "palm": {"x": float(px), "y": float(py), "z": float(pz)},
        "fingers": {
            "thumb": _map_finger(fingers.get("thumb")),
            "index": _map_finger(fingers.get("index")),
            "middle": _map_finger(fingers.get("middle")),
            "ring": _map_finger(fingers.get("ring")),
            "little": _map_finger(fingers.get("little")),
        },
    }


def generate_token_kinematics(token: Dict[str, Any]) -> Dict[str, Any]:
    gloss = token.get("gloss", "")
    is_fs = bool(token.get("isFingerspelled", False))
    letter = token.get("letter")
    duration_ms = int(token.get("durationMs") or 800)

    asset, source_tier = resolve_gesture_asset(gloss, is_fingerspelled=is_fs, letter=letter)
    if not asset:
        return {
            "schemaVersion": SCHEMA_VERSION,
            "status": "unresolved",
            "sourceTier": "none",
            "coordinateSystem": COORDINATE_SYSTEM,
            "unit": ANGLE_UNIT,
            "keyframes": [],
            "mechanicalValidation": {"valid": False, "errors": ["No matching trajectory asset"]},
            "linguisticValidation": "unverified",
        }

    keyframes: List[Dict[str, Any]] = []
    if source_tier == "fingerspelling_letter":
        hands = asset.get("hands") or {}
        left_h = _map_hand(hands.get("left"))
        right_h = _map_hand(hands.get("right"))
        for t_ms in (0, duration_ms):
            kf: Dict[str, Any] = {"timeMs": t_ms}
            if left_h:
                kf["left"] = left_h
            if right_h:
                kf["right"] = right_h
            keyframes.append(kf)
    else:
        raw_kfs = asset.get("keyframes") or []
        total = len(raw_kfs)
        for idx, rkf in enumerate(raw_kfs):
            t_norm = rkf.get("t")
            if not isinstance(t_norm, (int, float)):
                t_norm = idx / max(1, total - 1) if total > 1 else 0.0
            kf = {"timeMs": int(round(float(t_norm) * duration_ms))}
            hands = rkf.get("hands") or {}
            left_h = _map_hand(hands.get("left"))
            right_h = _map_hand(hands.get("right"))
            if left_h:
                kf["left"] = left_h
            if right_h:
                kf["right"] = right_h
            keyframes.append(kf)

    result = {
        "schemaVersion": SCHEMA_VERSION,
        "status": "resolved",
        "sourceTier": source_tier,
        "assetId": asset.get("assetId"),
        "coordinateSystem": COORDINATE_SYSTEM,
        "unit": ANGLE_UNIT,
        "keyframes": keyframes,
        "linguisticValidation": asset.get("linguisticValidation", "unverified"),
        "provenance": asset.get("provenance"),
    }
    result["mechanicalValidation"] = validate_kinematics(result)
    if not result["mechanicalValidation"]["valid"]:
        result["status"] = "unresolved"
    return result


def resolve_sequence_kinematics(animation_sequence: List[Dict[str, Any]]) -> Dict[str, Any]:
    t0 = time.perf_counter()
    for token in animation_sequence:
        token["kinematics"] = generate_token_kinematics(token)
    t1 = time.perf_counter()
    return {
        "kinematicsDurationMs": round((t1 - t0) * 1000, 3),
        "resolvedCount": sum(1 for t in animation_sequence if t["kinematics"]["status"] == "resolved"),
        "unresolvedCount": sum(1 for t in animation_sequence if t["kinematics"]["status"] != "resolved"),
    }
