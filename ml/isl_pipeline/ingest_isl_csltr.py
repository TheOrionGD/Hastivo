"""
Post-Download Ingestion, Normalization, Pose Extraction & Split Pipeline for ISL-CSLTR.

Run after manually downloading/extracting ISL-CSLTR into:
  data/isl/sentence/raw/isl_csltr/

Usage:
  python -u ml/isl_pipeline/ingest_isl_csltr.py
"""
import csv
import json
import sys
import zipfile
from pathlib import Path

import mediapipe as mp
import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
SENTENCE_ROOT = REPO_ROOT / "data" / "isl" / "sentence"
RAW_DIR = SENTENCE_ROOT / "raw" / "isl_csltr"
EXTRACTED_DIR = SENTENCE_ROOT / "extracted" / "isl_csltr"
POSES_DIR = SENTENCE_ROOT / "poses" / "isl_csltr"

sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))
from sentence_pipeline import (  # noqa: E402
    check_storage_budget,
    ensure_sentence_dirs,
    extract_sentence_video_poses,
    generate_all_reports,
    make_sentence_record,
)

HAND_TASK = REPO_ROOT / "ml" / "models" / "hand_landmarker.task"
POSE_TASK = REPO_ROOT / "ml" / "models" / "pose_landmarker_lite.task"


def extract_archives_if_needed():
    zips = sorted(RAW_DIR.rglob("*.zip"))
    if not zips:
        return
    EXTRACTED_DIR.mkdir(parents=True, exist_ok=True)
    for zp in zips:
        est_gb = round((zp.stat().st_size * 1.5) / (1024 ** 3), 2)
        budget = check_storage_budget(est_gb)
        if not budget["withinBudget"]:
            raise RuntimeError(f"Insufficient storage budget for {zp.name}: {budget}")
        marker = EXTRACTED_DIR / f".{zp.name}.done"
        if marker.exists():
            continue
        print(f"Extracting {zp.name} -> {EXTRACTED_DIR}...", flush=True)
        with zipfile.ZipFile(zp, "r") as zf:
            zf.extractall(EXTRACTED_DIR)
        marker.write_text("ok", encoding="utf-8")


def discover_videos_and_annotations():
    search_roots = [RAW_DIR, EXTRACTED_DIR]
    videos = []
    csvs = []
    for root in search_roots:
        if not root.exists():
            continue
        videos.extend(p for p in root.rglob("*") if p.is_file() and p.suffix.lower() in {".mp4", ".avi", ".mov", ".mkv"})
        csvs.extend(p for p in root.rglob("*.csv") if p.is_file())
    return sorted(set(videos)), sorted(set(csvs))


def load_transcript_lookup(csv_files):
    lookup = {}
    for cp in csv_files:
        try:
            with cp.open("r", encoding="utf-8", errors="replace") as f:
                for row in csv.DictReader(f):
                    key = (row.get("video") or row.get("filename") or row.get("File_Name") or row.get("id") or "").strip()
                    sent = (row.get("sentence") or row.get("Sentence") or row.get("text") or row.get("transcript") or "").strip()
                    signer = (row.get("signer") or row.get("Signer") or row.get("signer_id") or "").strip() or None
                    if key:
                        lookup[Path(key).stem] = {"sentence": sent or None, "signer": signer}
        except Exception:
            continue
    return lookup


def main():
    ensure_sentence_dirs()
    extract_archives_if_needed()
    videos, csvs = discover_videos_and_annotations()
    if not videos:
        print(f"[NO_DATA_AVAILABLE] No ISL-CSLTR videos found in {RAW_DIR} or {EXTRACTED_DIR}.")
        generate_all_reports()
        return

    lookup = load_transcript_lookup(csvs)
    POSES_DIR.mkdir(parents=True, exist_ok=True)

    hand_opts = mp.tasks.vision.HandLandmarkerOptions(
        base_options=mp.tasks.BaseOptions(model_asset_path=str(HAND_TASK)),
        running_mode=mp.tasks.vision.RunningMode.IMAGE,
        num_hands=2,
        min_hand_detection_confidence=0.45,
    )
    pose_detector = None
    if POSE_TASK.exists():
        pose_opts = mp.tasks.vision.PoseLandmarkerOptions(
            base_options=mp.tasks.BaseOptions(model_asset_path=str(POSE_TASK)),
            running_mode=mp.tasks.vision.RunningMode.IMAGE,
            num_poses=1,
        )
        pose_detector = mp.tasks.vision.PoseLandmarker.create_from_options(pose_opts)

    records = []
    with mp.tasks.vision.HandLandmarker.create_from_options(hand_opts) as hand_detector:
        for idx, vp in enumerate(videos):
            stem = vp.stem
            meta = lookup.get(stem, {})
            pose_out = POSES_DIR / f"{stem}.npz"
            if not pose_out.exists():
                payload, _ = extract_sentence_video_poses(vp, hand_detector, pose_detector, sample_every=2)
                if payload is not None:
                    np.savez_compressed(pose_out, **payload)
            rec = make_sentence_record(
                sample_id=f"isl_csltr:{stem}",
                source_dataset="isl_csltr",
                source_video_id=stem,
                signer_id=meta.get("signer"),
                video_path=str(vp.relative_to(REPO_ROOT)).replace("\\", "/"),
                pose_path=str(pose_out.relative_to(REPO_ROOT)).replace("\\", "/") if pose_out.exists() else None,
                translated_sentence=meta.get("sentence"),
                licence="CC BY 4.0",
                consent_status="Publicly licensed CC BY 4.0",
            )
            records.append(rec)
            if (idx + 1) % 50 == 0:
                print(f"Processed {idx + 1}/{len(videos)} ISL-CSLTR videos...", flush=True)

    if pose_detector is not None:
        pose_detector.close()

    ann_out = SENTENCE_ROOT / "annotations" / "unified_sentence_annotations.jsonl"
    with ann_out.open("w", encoding="utf-8") as f:
        for r in records:
            f.write(json.dumps(r) + "\n")

    generate_all_reports()
    print(f"Ingested {len(records)} ISL-CSLTR records -> {ann_out}")


if __name__ == "__main__":
    main()
