"""
Genuine ISL Pose-Trajectory Asset Exporter (HST-016).

Extracts normalized, provenance-backed EXPERIMENTAL_POSE_TRAJECTORY motion assets
from genuine ISL-CSLTR human signing pose files (.npz) and sentence glosses.
Never reclassifies these as VALIDATED_ISL_MOCAP; marks linguisticValidation=PENDING.
"""
import csv
import json
from datetime import datetime, timezone
from pathlib import Path

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
ANNOTATIONS_PATH = REPO_ROOT / "data" / "isl" / "sentence" / "annotations" / "unified_sentence_annotations.jsonl"
GLOSS_CSV = REPO_ROOT / "data" / "isl" / "sentence" / "raw" / "isl_csltr" / "ISL_CSLRT_Corpus" / "corpus_csv_files" / "ISL Corpus sign glosses.csv"
OUT_JSON = REPO_ROOT / "client" / "public" / "data" / "isl_experimental_trajectories.json"


def arm_aim_from_pose(shoulder: np.ndarray, elbow: np.ndarray):
    vec = elbow - shoulder
    norm = float(np.linalg.norm(vec))
    if norm < 1e-5:
        return None
    # MediaPipe image coords: +x right, +y down, +z toward camera -> Three.js: +x right, +y up, +z toward viewer
    d = np.array([vec[0], -vec[1], -vec[2]], dtype=np.float32)
    d /= max(float(np.linalg.norm(d)), 1e-6)
    return [round(float(d[0]), 4), round(float(d[1]), 4), round(float(d[2]), 4)]


def main():
    if not ANNOTATIONS_PATH.exists():
        print("Annotations missing:", ANNOTATIONS_PATH)
        return

    gloss_map = {}
    if GLOSS_CSV.exists():
        with GLOSS_CSV.open("r", encoding="utf-8", errors="replace") as f:
            for row in csv.DictReader(f):
                s = (row.get("Sentence") or "").strip().lower()
                g = (row.get("SIGN GLOSSES") or "").strip().upper()
                if s and g:
                    gloss_map[s] = g

    rows = [json.loads(l) for l in ANNOTATIONS_PATH.read_text(encoding="utf-8").splitlines() if l.strip()]
    best_by_sentence = {}
    for r in rows:
        sent = Path(r["video_path"]).parent.name.strip().lower()
        pp = REPO_ROOT / r["pose_path"]
        if not pp.exists() or sent in best_by_sentence:
            continue
        d = np.load(pp)
        mh = float(np.mean(d["missing_hand"]))
        if mh < 0.35 and len(d["pose_features"]) >= 12:
            best_by_sentence[sent] = (r, d)

    assets = []
    for sent, (r, d) in sorted(best_by_sentence.items()):
        pf = d["pose_features"]  # (T, 132) -> 33 * 4
        fps = float(d["fps"][0]) if "fps" in d and len(d["fps"]) > 0 else 25.0
        duration_ms = int(round((len(pf) * 2.0 / max(fps, 1.0)) * 1000.0))
        sample_indices = np.linspace(0, len(pf) - 1, num=min(16, len(pf))).astype(int)

        keyframes = []
        for idx in sample_indices:
            pts = pf[idx].reshape(33, 4)[:, :3]
            joints = {}
            l_arm = arm_aim_from_pose(pts[11], pts[13])
            l_fore = arm_aim_from_pose(pts[13], pts[15])
            r_arm = arm_aim_from_pose(pts[12], pts[14])
            r_fore = arm_aim_from_pose(pts[14], pts[16])
            if l_arm:
                joints["LeftArm"] = l_arm
            if l_fore:
                joints["LeftForeArm"] = l_fore
            if r_arm:
                joints["RightArm"] = r_arm
            if r_fore:
                joints["RightForeArm"] = r_fore
            if joints:
                keyframes.append({"t": round(float(idx) / max(len(pf) - 1, 1), 3), "joints": joints})

        if len(keyframes) < 2:
            continue

        gloss = gloss_map.get(sent, sent.upper())
        assets.append({
            "assetId": f"isl_csltr_pose:{r['source_video_id']}",
            "gloss": gloss,
            "sentence": sent,
            "language": "ISL",
            "durationMs": max(duration_ms, 400),
            "validationStatus": "EXPERIMENTAL_POSE_TRAJECTORY",
            "annotationVersion": "1.0.0",
            "linguisticValidation": "PENDING_ISL_INTERPRETER_REVIEW",
            "coordinateSystem": "THREE_JS_WORLD_AIM_VECTORS",
            "provenance": {
                "source": "ISL-CSLTR",
                "sampleId": r["sample_id"],
                "signerId": r.get("signer_id"),
                "licence": "CC BY 4.0",
            },
            "quality": {
                "missingHandRatio": round(float(np.mean(d["missing_hand"])), 4),
                "missingBodyRatio": round(float(np.mean(d["missing_body"])), 4),
                "frameCount": int(len(pf)),
            },
            "keyframes": keyframes,
        })

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(
        json.dumps(
            {
                "schemaVersion": "2.0.0",
                "category": "EXPERIMENTAL_POSE_TRAJECTORY",
                "validatedMotionCount": 0,
                "experimentalTrajectoryCount": len(assets),
                "generatedAt": datetime.now(timezone.utc).isoformat(),
                "assets": assets,
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"Exported {len(assets)} EXPERIMENTAL_POSE_TRAJECTORY assets -> {OUT_JSON}")


if __name__ == "__main__":
    main()
