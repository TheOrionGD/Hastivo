"""
Anatomical Joint Schema & Mechanical Validation for HASTIVO Elbow-to-Fingertips Rig.
Shared contract with the Three.js frontend.
"""
import math
from typing import Dict, Any, List

SCHEMA_VERSION = "1.0.0"
COORDINATE_SYSTEM = "avatar-local"
ANGLE_UNIT = "radians"

JOINT_LIMITS = {
    "elbow_flex": (-0.35, 2.10),
    "wrist_flex": (-1.10, 1.10),
    "wrist_dev": (-0.50, 0.50),
    "finger_flex": (-0.15, 1.65),
    "finger_spread": (-0.35, 0.35),
    "thumb_opp": (-0.40, 1.35),
}


def clamp(val: float, low: float, high: float) -> float:
    return max(low, min(high, val))


def is_finite_number(val: Any) -> bool:
    return isinstance(val, (int, float)) and not isinstance(val, bool) and math.isfinite(val)


def validate_kinematics(kinematics: Dict[str, Any]) -> Dict[str, Any]:
    """
    Mechanical validation: verifies finite values, ordered timestamps,
    and presence of required hand keyframes.
    Does NOT assert linguistic validity.
    """
    errors: List[str] = []
    if not isinstance(kinematics, dict):
        return {"valid": False, "errors": ["kinematics must be a dict"]}

    if kinematics.get("status") != "resolved":
        return {"valid": False, "errors": [f"status is {kinematics.get('status')}"]}

    keyframes = kinematics.get("keyframes", [])
    if not isinstance(keyframes, list) or len(keyframes) == 0:
        errors.append("keyframes must be a non-empty list")
        return {"valid": False, "errors": errors}

    prev_t = -1.0
    for idx, kf in enumerate(keyframes):
        t = kf.get("timeMs")
        if not is_finite_number(t) or t < 0:
            errors.append(f"keyframe[{idx}].timeMs invalid: {t}")
        elif t < prev_t:
            errors.append(f"keyframe[{idx}].timeMs out of order: {t} < {prev_t}")
        prev_t = float(t) if is_finite_number(t) else prev_t

        if "left" not in kf and "right" not in kf:
            errors.append(f"keyframe[{idx}] missing both left and right hand data")

    return {"valid": len(errors) == 0, "errors": errors}
