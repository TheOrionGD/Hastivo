"""
Train a real sign-language gesture classifier from extracted 21-point hand landmark JSONL files.

Expected dataset format (`datasets/landmarks.jsonl`):
Each line is a JSON object:
  {"label": "HELLO", "landmarks": [[x, y, z], ... 21 points ...]}

Outputs:
  - models/sign_classifier.joblib
  - models/labels.json
"""
import json
from pathlib import Path
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report

ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "datasets" / "landmarks.jsonl"
MODELS_DIR = ROOT / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)


def normalize_landmarks(points):
    arr = np.asarray(points, dtype=np.float32)
    if arr.shape != (21, 3):
        raise ValueError(f"Expected shape (21, 3), got {arr.shape}")
    # Translate origin to wrist (index 0) and scale by max norm for invariance
    wrist = arr[0]
    rel = arr - wrist
    scale = np.max(np.linalg.norm(rel, axis=1))
    if scale > 1e-6:
        rel /= scale
    return rel.flatten()


def main():
    if not DATA_FILE.exists():
        raise FileNotFoundError(
            f"Landmark dataset not found at {DATA_FILE}. "
            "Extract landmarks from INCLUDE-50 / ISL-CSLTR / WLASL videos into JSONL first."
        )

    X, y = [], []
    with DATA_FILE.open("r", encoding="utf-8") as f:
        for line in f:
            row = json.loads(line)
            X.append(normalize_landmarks(row["landmarks"]))
            y.append(str(row["label"]).upper())

    X = np.stack(X)
    y = np.asarray(y)
    labels = sorted(set(y.tolist()))

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    clf = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
    clf.fit(X_train, y_train)

    preds = clf.predict(X_test)
    print(classification_report(y_test, preds))

    joblib.dump(clf, MODELS_DIR / "sign_classifier.joblib")
    (MODELS_DIR / "labels.json").write_text(json.dumps(labels, indent=2), encoding="utf-8")
    print(f"Saved model and {len(labels)} labels to {MODELS_DIR}")


if __name__ == "__main__":
    main()
