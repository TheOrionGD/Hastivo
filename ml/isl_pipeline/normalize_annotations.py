"""
Normalize ISL-Fingerspelling and iSign annotations into a common internal schema:
  sample_id, source_dataset, source_video_id, signer_id, video_path, pose_path,
  start_timestamp, end_timestamp, gloss_sequence, translated_sentence,
  language, annotation_type, annotation_confidence

Never invents missing signer IDs, glosses, or timestamps.
"""
import csv
import json
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
DATA_ISL = REPO_ROOT / "data" / "isl"


def normalize_isl_fingerspelling():
    fs_dir = DATA_ISL / "raw" / "isl_fingerspelling"
    letter_json_path = fs_dir / "letter_annotations.json"
    signer_split_path = fs_dir / "signer_split.csv"
    loc_ts_path = fs_dir / "localization_timestamps.csv"

    if not letter_json_path.exists():
        return [], {}

    letter_data = json.loads(letter_json_path.read_text(encoding="utf-8"))

    signer_map = {}
    if signer_split_path.exists():
        with signer_split_path.open("r", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                signer_map[row["uid"].strip()] = {
                    "signer_id": row["signer"].strip(),
                    "official_signer_split": row["split"].strip(),
                }

    loc_map = {}
    if loc_ts_path.exists():
        with loc_ts_path.open("r", encoding="utf-8") as f:
            for row in csv.DictReader(f):
                vid_id = row["video_id"].strip()
                seg_idx = row["segment_index"].strip().zfill(3)
                uid = f"{vid_id}_seg{seg_idx}"
                loc_map[uid] = {
                    "start_timestamp": float(row["start_sec"]) if row.get("start_sec") else None,
                    "end_timestamp": float(row["end_sec"]) if row.get("end_sec") else None,
                }

    records = []
    splits = {"train": [], "val": [], "test": []}

    # Partition official 'train' signers into train / val by source_video_id (no video leakage)
    train_videos = sorted({uid.rsplit("_seg", 1)[0] for uid, info in signer_map.items() if info["official_signer_split"] == "train"})
    val_cutoff = max(1, int(len(train_videos) * 0.15))
    val_video_set = set(train_videos[:val_cutoff])

    for uid, char_events in sorted(letter_data.items()):
        source_video_id = uid.rsplit("_seg", 1)[0] if "_seg" in uid else uid
        video_rel = f"data/isl/raw/isl_fingerspelling/videos/{uid}.mp4"
        pose_rel = f"data/isl/processed/isl_fingerspelling/{uid}.npz"
        s_info = signer_map.get(uid, {})
        l_info = loc_map.get(uid, {})

        # Authoritative character sequence from frame-by-frame letter_annotations
        chars = [ev["letter"] for ev in char_events]
        transcript = "".join(chars)
        gloss_seq = [c.upper() if c != " " else "<SPACE>" for c in chars]

        off_split = s_info.get("official_signer_split")
        if off_split == "test":
            split_name = "test"
        elif source_video_id in val_video_set:
            split_name = "val"
        else:
            split_name = "train"

        rec = {
            "sample_id": f"isl_fs:{uid}",
            "source_dataset": "isl_fingerspelling",
            "source_video_id": source_video_id,
            "signer_id": s_info.get("signer_id"),
            "video_path": video_rel if (REPO_ROOT / video_rel).exists() else None,
            "pose_path": pose_rel,
            "start_timestamp": l_info.get("start_timestamp"),
            "end_timestamp": l_info.get("end_timestamp"),
            "gloss_sequence": gloss_seq,
            "translated_sentence": transcript,
            "language": "ISL",
            "annotation_type": "continuous_fingerspelling",
            "annotation_confidence": None,
            "split": split_name,
            "raw_letter_events": char_events,
        }
        records.append(rec)
        splits[split_name].append(rec["sample_id"])

    return records, splits


def normalize_isign_metadata():
    isign_csv = DATA_ISL / "raw" / "isign" / "iSign_v1.1.csv"
    if not isign_csv.exists():
        return []

    records = []
    with isign_csv.open("r", encoding="utf-8", errors="replace") as f:
        reader = csv.DictReader(f)
        for row in reader:
            uid = row.get("uid", "").strip()
            if not uid:
                continue
            source_video_id = uid.split("-")[0] if "-" in uid else uid
            text = (row.get("text") or row.get("sentence") or "").strip()
            records.append({
                "sample_id": f"isign:{uid}",
                "source_dataset": "isign",
                "source_video_id": source_video_id,
                "signer_id": None,
                "video_path": None,
                "pose_path": None,
                "start_timestamp": None,
                "end_timestamp": None,
                "gloss_sequence": None,
                "translated_sentence": text or None,
                "language": "ISL",
                "annotation_type": "continuous_sentence_metadata_only",
                "annotation_confidence": None,
            })
    return records


def main():
    ann_dir = DATA_ISL / "annotations"
    splits_dir = DATA_ISL / "splits"
    ann_dir.mkdir(parents=True, exist_ok=True)
    splits_dir.mkdir(parents=True, exist_ok=True)

    fs_records, fs_splits = normalize_isl_fingerspelling()
    isign_records = normalize_isign_metadata()

    out_fs = ann_dir / "isl_fingerspelling_normalized.jsonl"
    with out_fs.open("w", encoding="utf-8") as f:
        for r in fs_records:
            f.write(json.dumps(r) + "\n")

    out_isign = ann_dir / "isign_metadata_normalized.jsonl"
    with out_isign.open("w", encoding="utf-8") as f:
        for r in isign_records:
            f.write(json.dumps(r) + "\n")

    (splits_dir / "isl_fingerspelling_splits.json").write_text(
        json.dumps(
            {
                "dataset": "isl_fingerspelling",
                "strategy": "signer_independent_test_plus_video_grouped_val",
                "counts": {k: len(v) for k, v in fs_splits.items()},
                "splits": fs_splits,
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    print(f"Normalized ISL-Fingerspelling: {len(fs_records)} records -> {out_fs}")
    print(f"Normalized iSign metadata: {len(isign_records)} records -> {out_isign}")
    print(f"Splits: { {k: len(v) for k, v in fs_splits.items()} }")


if __name__ == "__main__":
    main()
