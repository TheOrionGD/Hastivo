"""
Extract real 21-point hand landmarks from authentic Indian Sign Language (ISL) videos
into a JSONL dataset suitable for `train_classifier.py`.

Expected folder structure:
  <videos_dir>/<GLOSS>/<signer_id>_<clip>.mp4

Usage:
  python extract_isl_landmarks.py --videos-dir ./datasets/isl_videos --out ./datasets/isl_landmarks.jsonl

Note: Do NOT feed ASL (e.g. WLASL) videos into this script labeled as ISL.
"""
import argparse
import json
from pathlib import Path

try:
    import cv2
    import mediapipe as mp
except ImportError as exc:
    raise SystemExit(
        f"Missing required dependency ({exc}). Install with: pip install opencv-python mediapipe"
    )


def extract_from_video(video_path: Path, gloss: str, signer_id: str, hands_detector, out_f, sample_every: int = 3):
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        return 0

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    frame_idx = 0
    written = 0

    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if frame_idx % sample_every == 0:
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            result = hands_detector.process(rgb)
            if result.multi_hand_landmarks:
                for hand_idx, hand_lm in enumerate(result.multi_hand_landmarks):
                    handedness = (
                        result.multi_handedness[hand_idx].classification[0].label
                        if result.multi_handedness and len(result.multi_handedness) > hand_idx
                        else "Unknown"
                    )
                    pts = [[lm.x, lm.y, lm.z] for lm in hand_lm.landmark]
                    record = {
                        "language": "ISL",
                        "label": gloss.upper(),
                        "signerId": signer_id,
                        "sourceVideo": video_path.name,
                        "frameIndex": frame_idx,
                        "timestampMs": round((frame_idx / fps) * 1000.0, 2),
                        "handedness": handedness,
                        "landmarks": pts,
                    }
                    out_f.write(json.dumps(record) + "\n")
                    written += 1
        frame_idx += 1

    cap.release()
    return written


def main():
    parser = argparse.ArgumentParser(description="Extract MediaPipe hand landmarks from authentic ISL videos.")
    parser.add_argument("--videos-dir", required=True, help="Root folder containing <GLOSS>/<video>.mp4")
    parser.add_argument("--out", default=str(Path(__file__).resolve().parent / "datasets" / "isl_landmarks.jsonl"))
    parser.add_argument("--sample-every", type=int, default=3, help="Process every Nth frame")
    args = parser.parse_args()

    videos_root = Path(args.videos_dir)
    if not videos_root.exists():
        raise FileNotFoundError(f"Videos directory not found: {videos_root}")

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    mp_hands = mp.solutions.hands
    total_samples = 0
    total_videos = 0

    with mp_hands.Hands(static_image_mode=False, max_num_hands=2, min_detection_confidence=0.6) as detector:
        with out_path.open("w", encoding="utf-8") as out_f:
            for gloss_dir in sorted(p for p in videos_root.iterdir() if p.is_dir()):
                gloss = gloss_dir.name.upper()
                for video_path in sorted(gloss_dir.glob("*")):
                    if video_path.suffix.lower() not in {".mp4", ".mov", ".avi", ".mkv", ".webm"}:
                        continue
                    signer_id = video_path.stem.split("_")[0] or "unknown"
                    total_videos += 1
                    total_samples += extract_from_video(
                        video_path, gloss, signer_id, detector, out_f, sample_every=max(1, args.sample_every)
                    )

    print(f"Processed {total_videos} videos -> {total_samples} landmark samples written to {out_path}")


if __name__ == "__main__":
    main()
