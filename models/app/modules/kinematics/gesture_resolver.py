"""
Cached ISL Dataset Loader & Deterministic Symbolic-to-Dataset Resolver.
Grounds all kinematic poses in repository datasets; never fabricates gestures.
"""
import json
from pathlib import Path
from typing import Dict, Any, Optional, Tuple

_DATASET_CACHE: Optional[Dict[str, Any]] = None


def _find_data_dir() -> Path:
    here = Path(__file__).resolve()
    for parent in here.parents:
        candidate = parent / "client" / "public" / "data"
        if candidate.is_dir():
            return candidate
    raise FileNotFoundError("Could not locate client/public/data directory")


def load_datasets() -> Dict[str, Any]:
    global _DATASET_CACHE
    if _DATASET_CACHE is not None:
        return _DATASET_CACHE

    data_dir = _find_data_dir()
    with open(data_dir / "isl_word_trajectories.json", "r", encoding="utf-8") as f:
        words = json.load(f)
    with open(data_dir / "isl_experimental_trajectories.json", "r", encoding="utf-8") as f:
        experimental = json.load(f)
    with open(data_dir / "isl_fingerspelling_letters.json", "r", encoding="utf-8") as f:
        fingerspelling = json.load(f)

    _DATASET_CACHE = {
        "words": words,
        "experimental": experimental,
        "fingerspelling": fingerspelling,
    }
    return _DATASET_CACHE


def resolve_gesture_asset(
    gloss: str,
    is_fingerspelled: bool = False,
    letter: Optional[str] = None,
) -> Tuple[Optional[Dict[str, Any]], str]:
    """
    Resolves a symbolic gloss against verified/experimental ISL datasets.
    Returns (asset_dict, source_tier).
    """
    datasets = load_datasets()
    norm_gloss = (gloss or "").strip().upper()

    if is_fingerspelled or (letter and len(letter) == 1) or len(norm_gloss) == 1:
        ch = (letter or norm_gloss).strip().upper()
        if ch.startswith("CHAR_") and len(ch) == 6:
            ch = ch[-1]
        letter_asset = datasets["fingerspelling"].get("letters", {}).get(ch)
        if letter_asset:
            return letter_asset, "fingerspelling_letter"

    # 1. Word-level trajectories
    for asset in datasets["words"].get("assets", []):
        if (asset.get("gloss") or "").upper() == norm_gloss:
            return asset, "word_trajectory"
        aliases = [a.upper() for a in (asset.get("aliases") or [])]
        if norm_gloss in aliases:
            return asset, "word_trajectory"

    # 2. Experimental sentence/phrase trajectories
    for asset in datasets["experimental"].get("assets", []):
        if (asset.get("gloss") or "").upper() == norm_gloss:
            return asset, "experimental_trajectory"

    return None, "unresolved"
