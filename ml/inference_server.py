"""
FastAPI real-time inference server for Hastivo sign-language recognition.
Run: uvicorn inference_server:app --host 0.0.0.0 --port 8000
"""
from pathlib import Path
from typing import List
import json
import joblib
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

ROOT = Path(__file__).resolve().parent
MODEL_PATH = ROOT / "models" / "sign_classifier.joblib"
LABELS_PATH = ROOT / "models" / "labels.json"

app = FastAPI(title="Hastivo Sign Language Inference API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load(MODEL_PATH) if MODEL_PATH.exists() else None
labels = json.loads(LABELS_PATH.read_text(encoding="utf-8")) if LABELS_PATH.exists() else []


class PredictRequest(BaseModel):
    landmarks: List[List[float]]  # 21 x 3 coordinates


def normalize_landmarks(points: List[List[float]]) -> np.ndarray:
    arr = np.asarray(points, dtype=np.float32)
    if arr.shape != (21, 3):
        raise ValueError(f"Expected 21x3 landmarks, got {arr.shape}")
    rel = arr - arr[0]
    scale = np.max(np.linalg.norm(rel, axis=1))
    if scale > 1e-6:
        rel /= scale
    return rel.flatten().reshape(1, -1)


@app.get("/health")
def health():
    return {
        "status": "ok",
        "modelLoaded": model is not None,
        "numLabels": len(labels),
    }


@app.post("/predict")
def predict(req: PredictRequest):
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not trained yet. Run train_classifier.py to generate models/sign_classifier.joblib.",
        )
    try:
        features = normalize_landmarks(req.landmarks)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    probs = model.predict_proba(features)[0]
    best_idx = int(np.argmax(probs))
    return {
        "gloss": str(model.classes_[best_idx]),
        "confidence": float(probs[best_idx]),
    }
