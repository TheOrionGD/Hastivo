"""
Download open-source sign language dataset metadata/gloss lists (WLASL, INCLUDE-50, ISL-CSLTR).
Raw video archives (tens of GB) are documented with their official URLs so you can fetch
only the subsets you need for offline training.
"""
import json
from pathlib import Path
import requests

DATA_DIR = Path(__file__).resolve().parent / "datasets"
DATA_DIR.mkdir(parents=True, exist_ok=True)

SOURCES = {
    "wlasl_class_list": "https://raw.githubusercontent.com/dxli94/WLASL/master/start_kit/WLASL_v0.3.json",
    "include_50_info": {
        "name": "INCLUDE-50 (Indian Sign Language)",
        "url": "https://zenodo.org/records/4010759",
        "license": "CC BY 4.0",
    },
    "isl_csltr_info": {
        "name": "ISL-CSLTR (Indian Sign Language Continuous)",
        "url": "https://data.mendeley.com/datasets/kcmpdxky7p/1",
        "license": "CC BY 4.0",
    },
}


def download_wlasl_metadata():
    out = DATA_DIR / "wlasl_v0.3.json"
    print(f"Downloading WLASL v0.3 metadata to {out}...")
    resp = requests.get(SOURCES["wlasl_class_list"], timeout=60)
    resp.raise_for_status()
    out.write_bytes(resp.content)
    data = json.loads(resp.content)
    glosses = [entry["gloss"] for entry in data if "gloss" in entry]
    gloss_out = DATA_DIR / "wlasl_glosses.json"
    gloss_out.write_text(json.dumps(sorted(set(glosses)), indent=2), encoding="utf-8")
    print(f"Saved {len(glosses)} WLASL glosses to {gloss_out}")


def save_dataset_manifest():
    manifest_path = DATA_DIR / "manifest.json"
    manifest_path.write_text(
        json.dumps(
            {
                "include_50": SOURCES["include_50_info"],
                "isl_csltr": SOURCES["isl_csltr_info"],
                "wlasl_metadata": "wlasl_v0.3.json",
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"Saved dataset manifest to {manifest_path}")


if __name__ == "__main__":
    download_wlasl_metadata()
    save_dataset_manifest()
    print("Dataset metadata download complete.")
