"""
Shared hand landmark preprocessing for both training and inference in Hastivo.
Supports single-hand (63-dim) and two-hand (126-dim) wrist-relative, scale-invariant normalization.
"""
from typing import Any, Dict, List, Optional, Tuple
import numpy as np


def _points_to_array(landmarks: Any) -> Optional[np.ndarray]:
    if not landmarks or len(landmarks) < 21:
        return None
    pts = []
    for pt in landmarks[:21]:
        if isinstance(pt, dict):
            x, y, z = float(pt.get("x", 0.0)), float(pt.get("y", 0.0)), float(pt.get("z", 0.0))
        else:
            x, y, z = float(pt[0]), float(pt[1]), float(pt[2]) if len(pt) > 2 else 0.0
        if not (np.isfinite(x) and np.isfinite(y) and np.isfinite(z)):
            return None
        pts.append([x, y, z])
    arr = np.asarray(pts, dtype=np.float32)
    if arr.shape != (21, 3):
        return None
    return arr


def normalize_single_hand(landmarks: Any) -> Optional[np.ndarray]:
    """
    Normalize 21x3 landmarks relative to wrist (index 0) and unit max-norm scale.
    Returns 63-dim float32 vector, or None if landmarks are degenerate/invalid.
    """
    arr = _points_to_array(landmarks)
    if arr is None:
        return None
    rel = arr - arr[0]
    scale = float(np.max(np.linalg.norm(rel, axis=1)))
    if scale < 1e-5:
        return None
    rel /= scale
    return rel.flatten().astype(np.float32)


def extract_two_hand_features(hands: List[Dict[str, Any]]) -> Tuple[np.ndarray, Dict[str, bool]]:
    """
    Extracts a 126-dim normalized feature vector [Left 63, Right 63] plus presence mask.
    """
    feat = np.zeros(126, dtype=np.float32)
    presence = {"left": False, "right": False}
    if not hands:
        return feat, presence

    for h in hands:
        handedness = str(h.get("handedness", "Right")).strip().lower()
        lms = h.get("landmarks", [])
        norm = normalize_single_hand(lms)
        if norm is None:
            continue
        if handedness == "left":
            feat[0:63] = norm
            presence["left"] = True
        else:
            feat[63:126] = norm
            presence["right"] = True

    return feat, presence
