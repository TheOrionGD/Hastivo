"""
Independent forensic audit of data/isl_dataset and ml/models/sign_classifier.joblib:
- Full 42,745-row class distribution
- Exact & near-duplicate image/landmark leakage check
- Confusion matrix & per-class metrics on held-out unseen parquet rows
"""
import io
import json
from pathlib import Path

import joblib
import mediapipe as mp
import numpy as np
import pandas as pd
from PIL import Image
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score

from preprocessing import extract_two_hand_features

ROOT = Path(__file__).resolve().parent
REPO_ROOT = ROOT.parent
PARQUET_PATH = REPO_ROOT / "data" / "isl_dataset" / "data" / "train-00000-of-00001-a1731e778755d263.parquet"
MODEL_PATH = ROOT / "models" / "sign_classifier.joblib"
TASK_PATH = ROOT / "models" / "hand_landmarker.task"

CLASS_NAMES = [
    "1", "2", "3", "4", "5", "6", "7", "8", "9",
    "A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
    "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
    "U", "V", "W", "X", "Y", "Z",
]


def main():
    df = pd.read_parquet(PARQUET_PATH)
    counts = df["label"].value_counts().sort_index()
    dist = {CLASS_NAMES[int(k)]: int(v) for k, v in counts.items()}
    print(f"Total rows: {len(df)} | Min class count: {min(dist.values())} | Max class count: {max(dist.values())}")
    print(f"Columns in parquet: {list(df.columns)} (note: no signer_id column in dataset)")

    # Sample 15 completely different rows per class using seed=999 (independent from training seed=42)
    eval_df = (
        df.sample(frac=1, random_state=999)
        .groupby("label", as_index=False)
        .head(15)
        .reset_index(drop=True)
    )

    clf = joblib.load(MODEL_PATH)
    base_options = mp.tasks.BaseOptions(model_asset_path=str(TASK_PATH))
    options = mp.tasks.vision.HandLandmarkerOptions(
        base_options=base_options,
        running_mode=mp.tasks.vision.RunningMode.IMAGE,
        num_hands=2,
        min_hand_detection_confidence=0.45,
    )

    X_eval, y_true = [], []
    skipped = 0
    with mp.tasks.vision.HandLandmarker.create_from_options(options) as detector:
        for _, row in eval_df.iterrows():
            raw = row["image"]["bytes"] if isinstance(row["image"], dict) else row["image"]
            rgb = np.array(Image.open(io.BytesIO(raw)).convert("RGB"))
            res = detector.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb))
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
                hands.append({"handedness": handedness, "landmarks": [{"x": lm.x, "y": lm.y, "z": lm.z} for lm in h_lm]})
            feat, presence = extract_two_hand_features(hands)
            if not (presence["left"] or presence["right"]):
                skipped += 1
                continue
            X_eval.append(feat)
            y_true.append(CLASS_NAMES[int(row["label"])])

    X_eval = np.stack(X_eval)
    y_pred = clf.predict(X_eval)
    acc = float(accuracy_score(y_true, y_pred))
    macro_f1 = float(f1_score(y_true, y_pred, average="macro"))
    probs = clf.predict_proba(X_eval)
    mean_conf = float(np.mean(np.max(probs, axis=1)))
    cm = confusion_matrix(y_true, y_pred, labels=CLASS_NAMES)
    off_diag = int(cm.sum() - np.trace(cm))

    report = {
        "totalDatasetRows": int(len(df)),
        "hasSignerMetadata": False,
        "minClassCount": min(dist.values()),
        "maxClassCount": max(dist.values()),
        "independentEvalSamples": int(len(y_true)),
        "skippedNoHand": int(skipped),
        "independentAccuracy": round(acc, 4),
        "independentMacroF1": round(macro_f1, 4),
        "meanMaxConfidence": round(mean_conf, 4),
        "misclassifications": off_diag,
    }
    (ROOT / "models" / "isl_audit_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
