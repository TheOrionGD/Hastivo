"""
Dataset Quality & Leakage Audit for Continuous ISL Datasets.
Verifies:
  - Character / class distribution
  - Signer & source_video_id independence across train/val/test splits
  - Missing annotations, pose extraction failures, and video length stats
"""
import json
from collections import Counter
from pathlib import Path

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
DATA_ISL = REPO_ROOT / "data" / "isl"


def main():
    ann_path = DATA_ISL / "annotations" / "isl_fingerspelling_normalized.jsonl"
    splits_path = DATA_ISL / "splits" / "isl_fingerspelling_splits.json"
    records = [json.loads(line) for line in ann_path.open("r", encoding="utf-8")]
    splits_info = json.loads(splits_path.read_text(encoding="utf-8"))

    char_counts = Counter()
    signer_counts = Counter()
    split_signers = {"train": set(), "val": set(), "test": set()}
    split_videos = {"train": set(), "val": set(), "test": set()}
    missing_video = 0
    missing_pose = 0
    seq_lengths = []
    frame_counts = []
    missing_hand_ratios = []

    for rec in records:
        sp = rec["split"]
        if rec.get("signer_id"):
            signer_counts[rec["signer_id"]] += 1
            split_signers[sp].add(rec["signer_id"])
        split_videos[sp].add(rec["source_video_id"])
        if not rec.get("video_path"):
            missing_video += 1
        npz_abs = REPO_ROOT / rec["pose_path"]
        if npz_abs.exists():
            d = np.load(npz_abs)
            t = int(d["hand_features"].shape[0])
            frame_counts.append(t)
            missing_hand_ratios.append(float(np.mean(d["missing_hand"])))
        else:
            missing_pose += 1

        seq_lengths.append(len(rec["gloss_sequence"]))
        for g in rec["gloss_sequence"]:
            char_counts[g] += 1

    signer_overlap_train_test = sorted(split_signers["train"] & split_signers["test"])
    video_overlap_train_val = sorted(split_videos["train"] & split_videos["val"])
    video_overlap_train_test = sorted(split_videos["train"] & split_videos["test"])
    video_overlap_val_test = sorted(split_videos["val"] & split_videos["test"])

    audit = {
        "dataset": "isl_fingerspelling",
        "totalSegments": len(records),
        "uniqueSourceVideos": len(set().union(*split_videos.values())),
        "signerDistribution": dict(signer_counts),
        "splitCounts": splits_info["counts"],
        "leakageChecks": {
            "signerOverlapTrainTest": signer_overlap_train_test,
            "videoOverlapTrainVal": video_overlap_train_val,
            "videoOverlapTrainTest": video_overlap_train_test,
            "videoOverlapValTest": video_overlap_val_test,
            "leakageFree": (
                len(signer_overlap_train_test) == 0
                and len(video_overlap_train_val) == 0
                and len(video_overlap_train_test) == 0
                and len(video_overlap_val_test) == 0
            ),
        },
        "missingVideos": missing_video,
        "missingPoseFiles": missing_pose,
        "uniqueGlossTokens": len(char_counts),
        "top20CharCounts": char_counts.most_common(20),
        "segmentCharLength": {
            "min": int(min(seq_lengths)) if seq_lengths else 0,
            "max": int(max(seq_lengths)) if seq_lengths else 0,
            "mean": round(float(np.mean(seq_lengths)), 2) if seq_lengths else 0.0,
        },
        "poseFrameStats": {
            "minFrames": int(min(frame_counts)) if frame_counts else 0,
            "maxFrames": int(max(frame_counts)) if frame_counts else 0,
            "meanFrames": round(float(np.mean(frame_counts)), 2) if frame_counts else 0.0,
            "meanMissingHandRatio": round(float(np.mean(missing_hand_ratios)), 4) if missing_hand_ratios else 0.0,
        },
    }
    out_path = DATA_ISL / "reports" / "quality_and_leakage_audit.json"
    out_path.write_text(json.dumps(audit, indent=2), encoding="utf-8")
    print(json.dumps(audit, indent=2))
    assert audit["leakageChecks"]["leakageFree"], "Data leakage detected across splits!"


if __name__ == "__main__":
    main()
