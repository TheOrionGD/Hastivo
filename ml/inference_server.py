"""
FastAPI real-time inference server for Hastivo sign-language recognition.
Run: uvicorn inference_server:app --host 0.0.0.0 --port 8002
"""
import json
import os
from pathlib import Path
from typing import Any, Dict, List, Optional

import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from preprocessing import extract_two_hand_features, normalize_single_hand

ROOT = Path(__file__).resolve().parent
MODEL_PATH = ROOT / "models" / "sign_classifier.joblib"
LABELS_PATH = ROOT / "models" / "labels.json"
META_PATH = ROOT / "models" / "model_metadata.json"

ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:3000,http://localhost:5173,http://localhost:5000,http://127.0.0.1:3000,http://127.0.0.1:5000",
    ).split(",")
    if o.strip() and o.strip() != "*"
]

app = FastAPI(title="Hastivo Sign Language Inference API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "x-session-id", "x-hastivo-client"],
)

model = joblib.load(MODEL_PATH) if MODEL_PATH.exists() else None
labels = json.loads(LABELS_PATH.read_text(encoding="utf-8")) if LABELS_PATH.exists() else []
metadata = json.loads(META_PATH.read_text(encoding="utf-8")) if META_PATH.exists() else {}


class PredictRequest(BaseModel):
    landmarks: Optional[List[Any]] = None  # 21 x 3 coordinates or [{x, y, z}, ...]
    handedness: str = "Right"
    hands: Optional[List[Dict[str, Any]]] = None


@app.get("/health")
def health():
    return {
        "status": "ok" if model is not None else "degraded",
        "modelLoaded": model is not None,
        "numLabels": len(labels),
        "modelVersion": metadata.get("modelVersion", "unavailable"),
        "language": metadata.get("language", "ISL"),
        "heldOutAccuracy": metadata.get("heldOutAccuracy"),
    }


@app.post("/predict")
@app.post("/api/v1/vision/classify-landmarks")
def predict(req: PredictRequest):
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not trained yet. Run train_isl_parquet.py to generate models/sign_classifier.joblib.",
        )

    if req.hands:
        features_126, presence = extract_two_hand_features(req.hands)
        if not (presence["left"] or presence["right"]):
            raise HTTPException(status_code=400, detail="No valid hand landmarks provided.")
        features = features_126.reshape(1, -1)
    elif req.landmarks:
        raw_landmarks = [
            [float(pt["x"]), float(pt["y"]), float(pt.get("z", 0.0))]
            if isinstance(pt, dict)
            else pt
            for pt in req.landmarks
        ]
        norm_63 = normalize_single_hand(raw_landmarks)
        if norm_63 is None:
            raise HTTPException(status_code=400, detail="Expected valid 21x3 landmarks.")
        expected_dim = getattr(model, "n_features_in_", 126)
        if expected_dim == 126:
            features_126, _ = extract_two_hand_features([{"handedness": req.handedness, "landmarks": raw_landmarks}])
            features = features_126.reshape(1, -1)
        else:
            features = norm_63.reshape(1, -1)
    else:
        raise HTTPException(status_code=400, detail="Provide either hands or 21x3 landmarks.")

    probs = model.predict_proba(features)[0]
    best_idx = int(np.argmax(probs))
    gloss = str(model.classes_[best_idx])
    conf = round(float(probs[best_idx]), 4)
    return {
        "gloss": gloss,
        "confidence": conf,
        "recognizedSigns": [{"label": gloss, "confidence": conf}],
        "modelVersion": metadata.get("modelVersion", "unknown"),
    }
