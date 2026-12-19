"""
Hastivo — ISL Static & Two-Handed Gesture Classifier
Uses the trained ISL landmark classifier (ml/models/sign_classifier.joblib) with
shared wrist-relative, scale-invariant preprocessing.
Never fabricates confidence scores: returns MODEL_UNAVAILABLE if weights are absent.
"""
import json
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional

import joblib
import numpy as np

_REPO_ROOT = Path(__file__).resolve().parent.parent.parent.parent
_ML_DIR = _REPO_ROOT / "ml"
if str(_ML_DIR) not in sys.path:
    sys.path.insert(0, str(_ML_DIR))

from preprocessing import extract_two_hand_features  # noqa: E402

_MODEL_PATH = _ML_DIR / "models" / "sign_classifier.joblib"
_META_PATH = _ML_DIR / "models" / "model_metadata.json"

_MODEL = None
_META: Dict[str, Any] = {}


def reload_classifier() -> bool:
    global _MODEL, _META
    if _MODEL_PATH.exists():
        _MODEL = joblib.load(_MODEL_PATH)
        _META = json.loads(_META_PATH.read_text(encoding="utf-8")) if _META_PATH.exists() else {}
        return True
    _MODEL = None
    _META = {}
    return False


reload_classifier()


def get_classifier_status() -> Dict[str, Any]:
    return {
        "modelLoaded": _MODEL is not None,
        "modelVersion": _META.get("modelVersion", "unavailable"),
        "numClasses": _META.get("numClasses", 0),
        "heldOutAccuracy": _META.get("heldOutAccuracy"),
    }


def classify_hands_ml(hands: List[Dict[str, Any]], threshold: float = 0.35) -> Dict[str, Any]:
    """
    Classify 1 or 2 hands using the trained ISL RandomForest landmark model.
    """
    if _MODEL is None:
        return {
            "label": "MODEL_UNAVAILABLE",
            "confidence": 0.0,
            "category": "unavailable",
            "modelLoaded": False,
            "modelVersion": "unavailable",
            "description": "Trained ISL classifier weights are not loaded.",
        }

    feat, presence = extract_two_hand_features(hands)
    if not (presence["left"] or presence["right"]):
        return {
            "label": "INVALID_LANDMARKS",
            "confidence": 0.0,
            "category": "none",
            "modelLoaded": True,
            "modelVersion": _META.get("modelVersion", "unknown"),
            "description": "Degenerate or incomplete hand landmarks.",
        }

    probs = _MODEL.predict_proba(feat.reshape(1, -1))[0]
    best_idx = int(np.argmax(probs))
    best_conf = float(probs[best_idx])
    best_label = str(_MODEL.classes_[best_idx])

    if best_conf < threshold:
        return {
            "label": "UNCERTAIN",
            "confidence": round(best_conf, 4),
            "category": "uncertain",
            "modelLoaded": True,
            "modelVersion": _META.get("modelVersion", "unknown"),
            "topCandidate": best_label,
            "description": f"Low-confidence prediction (top candidate: {best_label}).",
        }

    return {
        "label": best_label,
        "confidence": round(best_conf, 4),
        "category": "number" if best_label.isdigit() else "alphabet",
        "modelLoaded": True,
        "modelVersion": _META.get("modelVersion", "unknown"),
        "handsUsed": [k for k, v in presence.items() if v],
        "description": f"ISL {('number' if best_label.isdigit() else 'alphabet')} sign '{best_label}'",
    }


def classify_hand_gesture(
    landmarks: List[Dict[str, float]],
    finger_states: Optional[Dict[str, bool]] = None,
    handedness: str = "Right",
) -> Dict[str, Any]:
    """
    Backward-compatible single-hand entry point delegating to the trained ML model.
    """
    if not landmarks or len(landmarks) < 21:
        return {"label": "UNKNOWN", "confidence": 0.0, "category": "none", "modelLoaded": _MODEL is not None, "description": "Insufficient landmarks."}
    return classify_hands_ml([{"handedness": handedness, "landmarks": landmarks}])
