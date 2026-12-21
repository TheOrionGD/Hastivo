"""
Resumable ISL Dataset Acquisition & Integrity Verification Script.

Organizes datasets under data/isl/raw/:
  - kirandevraj/ISL-Fingerspelling (full 1,308 videos + annotations, ~2 GB)
  - Exploration-Lab/iSign (metadata CSVs & README, ~10 MB; full 228 GB pose/video archives optional & disk-gated)
  - Documents FDMSE-ISL, ISL-CSLTR, and ISH-NEWS access/license requirements in data/isl/manifests/dataset_registry.json
"""
import argparse
import hashlib
import json
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path

from huggingface_hub import HfApi, hf_hub_download, snapshot_download

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
DATA_ISL = REPO_ROOT / "data" / "isl"

SUBDIRS = [
    "raw/isign",
    "raw/isl_fingerspelling",
    "raw/fdmse_isl",
    "raw/isl_cslrt",
    "raw/ish_news",
    "extracted",
    "processed",
    "annotations",
    "splits",
    "manifests",
    "reports",
]


def ensure_directories():
    for rel in SUBDIRS:
        (DATA_ISL / rel).mkdir(parents=True, exist_ok=True)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def build_registry():
    registry = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "datasets": [
            {
                "id": "isl_fingerspelling",
                "name": "ISL-Fingerspelling",
                "officialUrl": "https://huggingface.co/datasets/kirandevraj/ISL-Fingerspelling",
                "projectPage": "https://kirandevraj.github.io/ISL-Fingerspelling/",
                "language": "ISL",
                "type": "continuous_fingerspelling",
                "access": "DIRECT_PUBLIC_DOWNLOAD",
                "license": "Research / Academic (see Hugging Face dataset card; WSLP @ AACL-IJCNLP 2025 & ICPR 2026)",
                "commercialUse": "Not explicitly granted; treat as research-only unless author grants commercial license",
                "publisherReportedCounts": {"segments": 1308, "durationMin": 70.85, "characters": 14685, "signers": 3},
            },
            {
                "id": "isign",
                "name": "iSign (Exploration-Lab)",
                "officialUrl": "https://huggingface.co/datasets/Exploration-Lab/iSign",
                "language": "ISL",
                "type": "continuous_sentence_and_pose",
                "access": "DIRECT_PUBLIC_DOWNLOAD (228.14 GB full media; CSV metadata ~10 MB)",
                "license": "CC-BY-NC 4.0",
                "commercialUse": "Prohibited (Non-Commercial)",
                "publisherReportedCounts": {"videos": 127105, "poseArchiveGB": 170.23, "videoArchiveGB": 57.90},
            },
            {
                "id": "fdmse_isl",
                "name": "FDMSE-ISL (RKMVERI)",
                "officialUrl": "https://cs.rkmvu.ac.in/~isl/isl-dataset/",
                "language": "ISL",
                "type": "isolated_multiview",
                "access": "REQUIRES_ACADEMIC_APPROVAL (email soumitra.samanta@gm.rkmvu.ac.in / suvajit.patra.cs20@gm.rkmvu.ac.in)",
                "license": "Academic / Research Use Only upon request",
                "commercialUse": "Prohibited",
                "publisherReportedCounts": {"signs": 2002, "videos": 40033, "signers": 20},
            },
            {
                "id": "isl_cslrt",
                "name": "ISL-CSLTR (SASTRA / Mendeley Data)",
                "officialUrl": "https://data.mendeley.com/datasets/kcmpdxky7p/1",
                "language": "ISL",
                "type": "continuous_sentence",
                "access": "MANUAL_BROWSER_DOWNLOAD_RECOMMENDED (Mendeley Data blocks automated non-browser clients with HTTP 403)",
                "license": "CC BY 4.0 (Mendeley Data)",
                "commercialUse": "Permitted with attribution under CC BY 4.0",
                "publisherReportedCounts": {"videos": 700, "sentences": 100, "signers": 7},
            },
            {
                "id": "ish_news",
                "name": "ISH-NEWS (Scientific Reports 2026)",
                "officialUrl": "https://www.nature.com/articles/s41598-026-60893-0",
                "language": "ISL",
                "type": "continuous_sentence",
                "access": "REQUIRES_AUTHOR_DATA_AVAILABILITY_REQUEST",
                "license": "Research / Publisher Data Availability terms",
                "commercialUse": "Restricted",
                "publisherReportedCounts": {"sentenceVideos": 4222, "vocabularyWords": 6500},
            },
        ],
    }
    (DATA_ISL / "manifests" / "dataset_registry.json").write_text(json.dumps(registry, indent=2), encoding="utf-8")
    return registry


def verify_and_manifest_dir(dataset_id: str, raw_dir: Path, source_url: str, license_str: str):
    files = sorted([p for p in raw_dir.rglob("*") if p.is_file()])
    mp4_files = [p for p in files if p.suffix.lower() == ".mp4"]
    pose_files = [p for p in files if p.suffix.lower() in {".pose", ".npz"}]
    ann_files = [p for p in files if p.suffix.lower() in {".csv", ".json", ".jsonl"}]

    checksums = {}
    corrupt_or_empty = []
    total_bytes = 0
    for p in files:
        sz = p.stat().st_size
        total_bytes += sz
        if sz == 0:
            corrupt_or_empty.append(str(p.relative_to(raw_dir)))
        if p.suffix.lower() in {".csv", ".json", ".md"}:
            checksums[str(p.relative_to(raw_dir)).replace("\\", "/")] = sha256_file(p)

    manifest = {
        "datasetId": dataset_id,
        "officialUrl": source_url,
        "downloadDate": datetime.now(timezone.utc).isoformat(),
        "license": license_str,
        "verifiedOnDisk": {
            "totalFiles": len(files),
            "totalSizeMB": round(total_bytes / (1024 * 1024), 2),
            "videoFilesCount": len(mp4_files),
            "poseFilesCount": len(pose_files),
            "annotationFilesCount": len(ann_files),
            "emptyOrCorruptFiles": corrupt_or_empty,
            "annotationChecksumsSha256": checksums,
        },
    }
    out_path = DATA_ISL / "manifests" / f"{dataset_id}_manifest.json"
    out_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest


def main():
    parser = argparse.ArgumentParser(description="Acquire and verify legitimate ISL datasets.")
    parser.add_argument("--verify-only", action="store_true", help="Verify existing files without downloading")
    parser.add_argument("--include-isign-poses", action="store_true", help="Also download 170.23 GB iSign pose archives")
    args = parser.parse_args()

    ensure_directories()
    build_registry()

    free_gb = shutil.disk_usage(DATA_ISL).free / (1024 ** 3)
    print(f"Free disk space on P:: {free_gb:.2f} GB", flush=True)

    fs_dir = DATA_ISL / "raw" / "isl_fingerspelling"
    isign_dir = DATA_ISL / "raw" / "isign"

    if not args.verify_only:
        print("Downloading kirandevraj/ISL-Fingerspelling (videos + annotations)...", flush=True)
        snapshot_download(
            repo_id="kirandevraj/ISL-Fingerspelling",
            repo_type="dataset",
            local_dir=str(fs_dir),
            max_workers=4,
        )

        print("Downloading Exploration-Lab/iSign metadata CSVs & README...", flush=True)
        try:
            for fname in ["README.md", "iSign_v1.1.csv", "word-description-dataset_v1.1.csv", "word-presence-dataset_v1.1.csv"]:
                hf_hub_download(
                    repo_id="Exploration-Lab/iSign",
                    repo_type="dataset",
                    filename=fname,
                    local_dir=str(isign_dir),
                )
        except Exception as exc:
            print(f"[GATED/AUTH_REQUIRED] Exploration-Lab/iSign requires Hugging Face login & gated access approval: {exc}", flush=True)

        if args.include_isign_poses:
            if free_gb < 200:
                print(f"[SKIPPED] iSign pose archives require ~170.23 GB + unzip space; only {free_gb:.2f} GB free.", file=sys.stderr)
            else:
                for part in ["iSign-poses_v1.1_part_aa", "iSign-poses_v1.1_part_ab", "iSign-poses_v1.1_part_ac", "iSign-poses_v1.1_part_ad"]:
                    hf_hub_download(repo_id="Exploration-Lab/iSign", repo_type="dataset", filename=part, local_dir=str(isign_dir))

    m_fs = verify_and_manifest_dir(
        "isl_fingerspelling",
        fs_dir,
        "https://huggingface.co/datasets/kirandevraj/ISL-Fingerspelling",
        "Research / Academic (WSLP @ AACL-IJCNLP 2025 & ICPR 2026)",
    )
    m_isign = verify_and_manifest_dir(
        "isign",
        isign_dir,
        "https://huggingface.co/datasets/Exploration-Lab/iSign",
        "CC-BY-NC 4.0 (Non-Commercial Research)",
    )

    print("ISL-Fingerspelling verified:", json.dumps(m_fs["verifiedOnDisk"], indent=2))
    print("iSign metadata verified:", json.dumps(m_isign["verifiedOnDisk"], indent=2))


if __name__ == "__main__":
    main()
