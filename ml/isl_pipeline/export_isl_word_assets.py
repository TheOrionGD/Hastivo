"""
Genuine ISL-CSLTR Word-Level Asset Exporter.

Extracts real MediaPipe hand (2x21x3) + pose (33x4) biomechanics from
`data/isl/sentence/raw/isl_csltr/ISL_CSLRT_Corpus/Frames_Word_Level/`
using the local MediaPipe task models (`hand_landmarker.task`, `pose_landmarker_lite.task`).

Prioritizes the backend `ISL_LEXICON` glosses (24 folders including aliases like
HELLO_HI -> HELLO, I_ME_MINE_MY -> ME, NOT -> NO). Pass `--all` to export all
130 single-word folders.

Never fabricates missing hand data. Leaves raw image files untouched.
"""
import argparse
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision as mp_vision

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from export_isl_motion_assets import arm_aim_from_pose, extract_hand_state  # noqa: E402

WORD_FRAMES_DIR = (
    REPO_ROOT / "data" / "isl" / "sentence" / "raw" / "isl_csltr" / "ISL_CSLRT_Corpus" / "Frames_Word_Level"
)
HAND_MODEL = REPO_ROOT / "ml" / "models" / "hand_landmarker.task"
POSE_MODEL = REPO_ROOT / "ml" / "models" / "pose_landmarker_lite.task"
OUT_JSON = REPO_ROOT / "client" / "public" / "data" / "isl_word_trajectories.json"

FOLDER_ALIASES = {
    "HELLO_HI": ["HELLO", "HI"],
    "I_ME_MINE_MY": ["ME", "I", "MY", "MINE"],
    "NOT": ["NO", "NOT"],
    "THANK": ["THANK", "THANK_YOU"],
    "LIKE_LOVE": ["LIKE", "LOVE"],
    "COLLEGE_SCHOOL": ["COLLEGE", "SCHOOL"],
}

PRIORITY_FOLDERS = {
    "COME", "FOOD", "FRIEND", "GO", "GOOD", "HELLO_HI", "HELP", "HOW",
    "I_ME_MINE_MY", "NAME", "NOT", "PLEASE", "SORRY", "THANK", "TODAY",
    "TRAIN", "UNDERSTAND", "WANT", "WATER", "WELCOME", "WHAT", "WHEN",
    "WHERE", "YOU",
}


def norm_folder(name: str) -> str:
    return re.sub(r"[^A-Z0-9]+", "_", name.upper()).strip("_")


def build_detectors():
    hand_opts = mp_vision.HandLandmarkerOptions(
        base_options=mp_python.BaseOptions(model_asset_path=str(HAND_MODEL)),
        num_hands=2,
        min_hand_detection_confidence=0.35,
        min_hand_presence_confidence=0.35,
    )
    pose_opts = mp_vision.PoseLandmarkerOptions(
        base_options=mp_python.BaseOptions(model_asset_path=str(POSE_MODEL)),
        min_pose_detection_confidence=0.35,
        min_pose_presence_confidence=0.35,
    )
    return (
        mp_vision.HandLandmarker.create_from_options(hand_opts),
        mp_vision.PoseLandmarker.create_from_options(pose_opts),
    )


def extract_folder_trajectory(folder: Path, hand_det, pose_det, max_frames: int = 12):
    exts = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
    images = sorted([p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in exts])
    if not images:
        return None

    # Sample up to max_frames evenly across the folder
    if len(images) > max_frames:
        idxs = np.linspace(0, len(images) - 1, num=max_frames).astype(int)
        sampled = [images[i] for i in idxs]
    else:
        sampled = images

    keyframes = []
    l_count = 0
    r_count = 0

    for fi, img_path in enumerate(sampled):
        bgr = cv2.imread(str(img_path))
        if bgr is None:
            continue
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)

        h_res = hand_det.detect(mp_img)
        p_res = pose_det.detect(mp_img)

        joints = {}
        if p_res.pose_landmarks and len(p_res.pose_landmarks) > 0:
            lm = p_res.pose_landmarks[0]
            pts = np.array([[p.x, p.y, p.z] for p in lm], dtype=np.float32)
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

        hands = {}
        if h_res.hand_landmarks and h_res.handedness:
            for h_lm, h_cls in zip(h_res.hand_landmarks, h_res.handedness):
                label = (h_cls[0].category_name or "").lower()
                raw63 = np.array([[p.x, p.y, p.z] for p in h_lm], dtype=np.float32).reshape(-1)
                state = extract_hand_state(raw63)
                if not state:
                    continue
                # MediaPipe handedness is mirrored for front-facing camera; keep standard left/right key
                side = "left" if label == "left" else "right"
                hands[side] = state
                if side == "left":
                    l_count += 1
                else:
                    r_count += 1

        if joints or hands:
            kf = {
                "t": round(float(fi) / max(len(sampled) - 1, 1), 3),
                "joints": joints,
            }
            if hands:
                kf["hands"] = hands
            keyframes.append(kf)

    if not keyframes:
        return None

    key = norm_folder(folder.name)
    aliases = FOLDER_ALIASES.get(key, [key])
    duration_ms = max(700, min(2200, len(keyframes) * 220))

    return {
        "assetId": f"isl_csltr_word:{folder.name}",
        "gloss": aliases[0],
        "aliases": aliases,
        "folderName": folder.name,
        "language": "ISL",
        "durationMs": duration_ms,
        "validationStatus": "EXPERIMENTAL_WORD_POSE",
        "linguisticValidation": "PENDING_ISL_INTERPRETER_REVIEW",
        "coordinateSystem": "THREE_JS_WORLD_AIM_VECTORS_AND_HAND_BIOMECHANICS",
        "provenance": {
            "source": "ISL-CSLTR-Word-Level",
            "folder": f"Frames_Word_Level/{folder.name}",
            "sourceImageCount": len(images),
            "sampledFrameCount": len(sampled),
            "licence": "CC BY 4.0",
        },
        "quality": {
            "keyframeCount": len(keyframes),
            "leftHandFrames": l_count,
            "rightHandFrames": r_count,
            "hasLeftHand": l_count > 0,
            "hasRightHand": r_count > 0,
        },
        "keyframes": keyframes,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--all", action="store_true", help="Export all 130 word folders instead of priority backend glosses.")
    args = parser.parse_args()

    if not WORD_FRAMES_DIR.exists():
        print("Missing Word Frames directory:", WORD_FRAMES_DIR)
        return
    if not HAND_MODEL.exists() or not POSE_MODEL.exists():
        print("Missing MediaPipe task models in ml/models/")
        return

    folders = sorted([p for p in WORD_FRAMES_DIR.iterdir() if p.is_dir() and p.name.lower() != "new folder"])
    if not args.all:
        folders = [p for p in folders if norm_folder(p.name) in PRIORITY_FOLDERS]

    hand_det, pose_det = build_detectors()
    assets = []
    skipped = []

    try:
        for folder in folders:
            asset = extract_folder_trajectory(folder, hand_det, pose_det)
            if asset:
                assets.append(asset)
                print(
                    f"  [OK] {folder.name:18s} -> gloss={asset['gloss']:10s} kf={asset['quality']['keyframeCount']:2d} "
                    f"(L={asset['quality']['leftHandFrames']:2d}, R={asset['quality']['rightHandFrames']:2d})"
                )
            else:
                skipped.append(folder.name)
                print(f"  [SKIP] {folder.name} (no landmarks detected)")
    finally:
        hand_det.close()
        pose_det.close()

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(
        json.dumps(
            {
                "schemaVersion": "1.0.0",
                "category": "EXPERIMENTAL_WORD_POSE",
                "wordAssetCount": len(assets),
                "skippedFolders": skipped,
                "generatedAt": datetime.now(timezone.utc).isoformat(),
                "assets": assets,
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"Exported {len(assets)} genuine ISL-CSLTR word assets (skipped: {len(skipped)}) -> {OUT_JSON}")


if __name__ == "__main__":
    main()
