"""
Reproducible Video-to-Pose Extraction Pipeline for Continuous ISL Videos.

Extracts per-frame:
  - Left & right hand landmarks (2 x 21 x 3 = 126 dims, wrist-relative unit-scaled)
  - Body pose landmarks (33 x 4 = 132 dims when pose_landmarker_lite.task is present)
  - Frame timestamps (ms), detection confidence, missing_frame boolean mask

Never silently discards failed frames: every frame index 0..T-1 is preserved with missing_frame=True when undetected.
"""
import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

import cv2
import mediapipe as mp
import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
DATA_ISL = REPO_ROOT / "data" / "isl"
sys.path.insert(0, str(REPO_ROOT / "ml"))

from preprocessing import extract_two_hand_features  # noqa: E402

HAND_TASK_PATH = REPO_ROOT / "ml" / "models" / "hand_landmarker.task"
POSE_TASK_PATH = REPO_ROOT / "ml" / "models" / "pose_landmarker_lite.task"


def extract_video_poses(video_path: Path, hand_detector, pose_detector=None, sample_every: int = 1):
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        return None, {"error": "CANNOT_OPEN_VIDEO"}

    fps = float(cap.get(cv2.CAP_PROP_FPS) or 25.0)
    frames_126 = []
    pose_132 = []
    timestamps_ms = []
    hand_confidences = []
    missing_hand_mask = []
    frame_idx = 0

    while True:
        ok, bgr = cap.read()
        if not ok:
            break
        if frame_idx % sample_every == 0:
            rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
            mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)

            h_res = hand_detector.detect(mp_img)
            hands = []
            best_conf = 0.0
            if h_res.hand_landmarks:
                for h_idx, h_lm in enumerate(h_res.hand_landmarks):
                    handedness = (
                        h_res.handedness[h_idx][0].category_name
                        if h_res.handedness and len(h_res.handedness) > h_idx and len(h_res.handedness[h_idx]) > 0
                        else "Right"
                    )
                    conf = (
                        float(h_res.handedness[h_idx][0].score)
                        if h_res.handedness and len(h_res.handedness) > h_idx and len(h_res.handedness[h_idx]) > 0
                        else 0.0
                    )
                    best_conf = max(best_conf, conf)
                    hands.append({
                        "handedness": handedness,
                        "landmarks": [{"x": lm.x, "y": lm.y, "z": lm.z} for lm in h_lm],
                    })

            feat126, presence = extract_two_hand_features(hands)
            has_hand = bool(presence["left"] or presence["right"])
            frames_126.append(feat126)
            hand_confidences.append(best_conf if has_hand else 0.0)
            missing_hand_mask.append(not has_hand)
            timestamps_ms.append(round((frame_idx / fps) * 1000.0, 2))

            if pose_detector is not None:
                p_res = pose_detector.detect(mp_img)
                p_vec = np.zeros(132, dtype=np.float32)
                if p_res.pose_landmarks and len(p_res.pose_landmarks) > 0:
                    for i, lm in enumerate(p_res.pose_landmarks[0][:33]):
                        p_vec[i * 4 : i * 4 + 4] = [lm.x, lm.y, lm.z, getattr(lm, "visibility", 1.0)]
                pose_132.append(p_vec)

        frame_idx += 1

    cap.release()
    if not frames_126:
        return None, {"error": "ZERO_FRAMES_READ"}

    payload = {
        "hand_features": np.stack(frames_126).astype(np.float32),  # (T, 126)
        "timestamps_ms": np.asarray(timestamps_ms, dtype=np.float32),
        "hand_confidence": np.asarray(hand_confidences, dtype=np.float32),
        "missing_hand": np.asarray(missing_hand_mask, dtype=bool),
        "fps": np.asarray([fps], dtype=np.float32),
    }
    if pose_132:
        payload["pose_features"] = np.stack(pose_132).astype(np.float32)  # (T, 132)

    stats = {
        "totalFrames": len(frames_126),
        "missingHandFrames": int(sum(missing_hand_mask)),
        "fps": round(fps, 2),
        "durationSec": round(len(frames_126) * sample_every / fps, 3),
    }
    return payload, stats


def main():
    parser = argparse.ArgumentParser(description="Extract reproducible MediaPipe pose sequences.")
    parser.add_argument("--max-videos", type=int, default=0, help="Optional cap for smoke test (0 = all)")
    parser.add_argument("--sample-every", type=int, default=1)
    parser.add_argument("--split", type=str, default="", help="Optional split filter: train, val, or test")
    parser.add_argument("--hand-only", action="store_true", help="Skip PoseLandmarker for faster 126d hand-only extraction")
    args = parser.parse_args()

    ann_path = DATA_ISL / "annotations" / "isl_fingerspelling_normalized.jsonl"
    if not ann_path.exists():
        raise FileNotFoundError(f"Run normalize_annotations.py first: {ann_path}")

    out_dir = DATA_ISL / "processed" / "isl_fingerspelling"
    out_dir.mkdir(parents=True, exist_ok=True)

    hand_opts = mp.tasks.vision.HandLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=str(HAND_TASK_PATH)),
        running_mode=mp.tasks.vision.RunningMode.IMAGE,
        num_hands=2,
        min_hand_detection_confidence=0.45,
    )

    pose_detector = None
    if not args.hand_only and POSE_TASK_PATH.exists():
        pose_opts = mp.tasks.vision.PoseLandmarkerOptions(
            base_options=mp.tasks.BaseOptions(model_asset_path=str(POSE_TASK_PATH)),
            running_mode=mp.tasks.vision.RunningMode.IMAGE,
            num_poses=1,
        )
        pose_detector = mp.tasks.vision.PoseLandmarker.create_from_options(pose_opts)

    records = [json.loads(line) for line in ann_path.open("r", encoding="utf-8")]
    if args.split:
        records = [r for r in records if r.get("split") == args.split]
    if args.max_videos > 0:
        records = records[: args.max_videos]

    extracted_count = 0
    skipped_existing = 0
    failed = []
    total_frames = 0
    total_missing_frames = 0

    with mp.tasks.vision.HandLandmarker.create_from_options(hand_opts) as hand_detector:
        for idx, rec in enumerate(records):
            uid = rec["sample_id"].split(":", 1)[1]
            npz_path = out_dir / f"{uid}.npz"
            if npz_path.exists():
                skipped_existing += 1
                continue
            if not rec.get("video_path"):
                failed.append({"sample_id": rec["sample_id"], "reason": "MISSING_VIDEO_FILE"})
                continue
            video_abs = REPO_ROOT / rec["video_path"]
            payload, stats = extract_video_poses(video_abs, hand_detector, pose_detector, sample_every=args.sample_every)
            if payload is None:
                failed.append({"sample_id": rec["sample_id"], "reason": stats.get("error", "UNKNOWN")})
                continue
            np.savez_compressed(npz_path, **payload)
            extracted_count += 1
            total_frames += stats["totalFrames"]
            total_missing_frames += stats["missingHandFrames"]
            if (idx + 1) % 100 == 0:
                print(f"Processed {idx + 1}/{len(records)} videos (extracted={extracted_count}, failed={len(failed)})...", flush=True)

    if pose_detector is not None:
        pose_detector.close()

    report = {
        "extractedAt": datetime.now(timezone.utc).isoformat(),
        "mediapipeVersion": mp.__version__,
        "preprocessingVersion": "isl-126d-wrist-norm-v1",
        "poseLandmarkerEnabled": POSE_TASK_PATH.exists(),
        "sampleEvery": args.sample_every,
        "totalRecords": len(records),
        "newlyExtracted": extracted_count,
        "skippedExisting": skipped_existing,
        "failedCount": len(failed),
        "failedSamples": failed[:50],
        "totalFramesExtracted": total_frames,
        "missingHandFrames": total_missing_frames,
    }
    (DATA_ISL / "reports" / "pose_extraction_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
