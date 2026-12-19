"""
Train and evaluate a genuine Indian Sign Language (ISL) landmark classifier
using the local ISL dataset parquet (data/isl_dataset/data/train-*.parquet, 35 classes: 1-9, A-Z).

Usage:
  python ml/train_isl_parquet.py --samples-per-class 120
"""
import argparse
import io
import json
from datetime import datetime, timezone
from pathlib import Path

import cv2
import joblib
import mediapipe as mp
import numpy as np
import pandas as pd
from PIL import Image
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report, f1_score
from sklearn.model_selection import train_test_split

from preprocessing import extract_two_hand_features

ROOT = Path(__file__).resolve().parent
REPO_ROOT = ROOT.parent
PARQUET_PATH = REPO_ROOT / "data" / "isl_dataset" / "data" / "train-00000-of-00001-a1731e778755d263.parquet"
MODELS_DIR = ROOT / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

CLASS_NAMES = [
    "1", "2", "3", "4", "5", "6", "7", "8", "9",
    "A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
    "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
    "U", "V", "W", "X", "Y", "Z",
]


def decode_image_bytes(img_entry):
    raw = img_entry["bytes"] if isinstance(img_entry, dict) else img_entry
    pil_img = Image.open(io.BytesIO(raw)).convert("RGB")
    return np.array(pil_img)


def main():
    parser = argparse.ArgumentParser(description="Train ISL classifier from local ISL parquet dataset.")
    parser.add_argument("--samples-per-class", type=int, default=120, help="Stratified samples per class")
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    if not PARQUET_PATH.exists():
        raise FileNotFoundError(f"ISL dataset parquet not found at {PARQUET_PATH}")

    print(f"Loading ISL dataset from {PARQUET_PATH}...")
    df = pd.read_parquet(PARQUET_PATH)
    print(f"Total rows: {len(df)}, unique labels: {df['label'].nunique()}")

    sampled_df = (
        df.sample(frac=1, random_state=args.seed)
        .groupby("label", as_index=False)
        .head(args.samples_per_class)
        .reset_index(drop=True)
    )
    print(f"Stratified sample size: {len(sampled_df)} images")

    task_model_path = MODELS_DIR / "hand_landmarker.task"
    if not task_model_path.exists():
        raise FileNotFoundError(f"MediaPipe hand_landmarker.task not found at {task_model_path}")

    base_options = mp.tasks.BaseOptions(model_asset_path=str(task_model_path))
    options = mp.tasks.vision.HandLandmarkerOptions(
        base_options=base_options,
        running_mode=mp.tasks.vision.RunningMode.IMAGE,
        num_hands=2,
        min_hand_detection_confidence=0.45,
    )

    X_list, y_list = [], []
    skipped = 0

    with mp.tasks.vision.HandLandmarker.create_from_options(options) as detector:
        for idx, row in sampled_df.iterrows():
            if idx > 0 and idx % 100 == 0:
                print(f"Processed {idx}/{len(sampled_df)} images (extracted={len(X_list)}, skipped={skipped})...", flush=True)
            rgb = decode_image_bytes(row["image"])
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
            res = detector.detect(mp_image)
            if not res.hand_landmarks:
                skipped += 1
                continue

            hands = []
            for h_idx, h_lm in enumerate(res.hand_landmarks):
                handedness = (
                    res.handedness[h_idx][0].category_name
                    if res.handedness and len(res.handedness) > h_idx and len(res.handedness[h_idx]) > 0
                    else "Right"
                )
                pts = [{"x": lm.x, "y": lm.y, "z": lm.z} for lm in h_lm]
                hands.append({"handedness": handedness, "landmarks": pts})

            feat, presence = extract_two_hand_features(hands)
            if not (presence["left"] or presence["right"]):
                skipped += 1
                continue

            label_idx = int(row["label"])
            label_name = CLASS_NAMES[label_idx] if 0 <= label_idx < len(CLASS_NAMES) else str(label_idx)
            X_list.append(feat)
            y_list.append(label_name)

    X = np.stack(X_list)
    y = np.asarray(y_list)
    labels = sorted(set(y.tolist()))
    print(f"Extracted {len(X)} valid landmark samples ({skipped} skipped) across {len(labels)} classes.")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=args.seed, stratify=y
    )

    clf = RandomForestClassifier(n_estimators=250, random_state=args.seed, n_jobs=-1)
    clf.fit(X_train, y_train)

    preds = clf.predict(X_test)
    acc = float(accuracy_score(y_test, preds))
    macro_f1 = float(f1_score(y_test, preds, average="macro"))
    print(f"Held-out Test Accuracy: {acc:.4f} | Macro F1: {macro_f1:.4f}")
    print(classification_report(y_test, preds, zero_division=0))

    model_path = MODELS_DIR / "sign_classifier.joblib"
    labels_path = MODELS_DIR / "labels.json"
    meta_path = MODELS_DIR / "model_metadata.json"

    joblib.dump(clf, model_path)
    labels_path.write_text(json.dumps(labels, indent=2), encoding="utf-8")
    metadata = {
        "modelVersion": "isl-rf-126d-v1.0.0",
        "language": "ISL",
        "datasetSource": "data/isl_dataset/data/train-00000-of-00001-a1731e778755d263.parquet",
        "featureDim": 126,
        "numClasses": len(labels),
        "totalExtractedSamples": int(len(X)),
        "skippedNoHand": int(skipped),
        "trainSamples": int(len(X_train)),
        "testSamples": int(len(X_test)),
        "heldOutAccuracy": round(acc, 4),
        "heldOutMacroF1": round(macro_f1, 4),
        "trainedAt": datetime.now(timezone.utc).isoformat(),
    }
    meta_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    print(f"Saved model, labels, and metadata to {MODELS_DIR}")


if __name__ == "__main__":
    main()
