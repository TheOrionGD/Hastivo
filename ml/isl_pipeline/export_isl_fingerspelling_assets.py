"""
Genuine ISL-Fingerspelling Alphabet Asset Exporter (A-Z).

Extracts representative, provenance-backed EXPERIMENTAL_FINGERSPELLING_POSE
hand biomechanics for all 26 letters (A-Z) directly from the 594 existing
processed MediaPipe NPZ files in `data/isl/processed/isl_fingerspelling/`
and frame-level annotations in `data/isl/raw/isl_fingerspelling/letter_annotations.json`.

Never fabricates missing hand data. Preserves source segment provenance.
"""
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from export_isl_motion_assets import extract_hand_state  # noqa: E402

LETTER_ANNOTATIONS = REPO_ROOT / "data" / "isl" / "raw" / "isl_fingerspelling" / "letter_annotations.json"
PROCESSED_DIR = REPO_ROOT / "data" / "isl" / "processed" / "isl_fingerspelling"
OUT_JSON = REPO_ROOT / "client" / "public" / "data" / "isl_fingerspelling_letters.json"


def score_segment(hand_slice: np.ndarray, conf_slice: Optional[np.ndarray], miss_slice: Optional[np.ndarray]) -> Tuple[float, int, str]:
    """Scores a letter frame slice by presence ratio, confidence, and hand dominance."""
    if len(hand_slice) == 0:
        return (-1.0, 0, "right")

    l_norms = np.linalg.norm(hand_slice[:, :63].reshape(-1, 21, 3), axis=(1, 2))
    r_norms = np.linalg.norm(hand_slice[:, 63:126].reshape(-1, 21, 3), axis=(1, 2))
    l_present = int(np.sum(l_norms > 1e-4))
    r_present = int(np.sum(r_norms > 1e-4))

    present = max(l_present, r_present)
    if present == 0:
        return (-1.0, 0, "right")

    dominant = "right" if r_present >= l_present else "left"
    ratio = present / float(len(hand_slice))
    conf = float(np.mean(conf_slice)) if conf_slice is not None and len(conf_slice) > 0 else ratio
    miss = float(np.mean(miss_slice)) if miss_slice is not None and len(miss_slice) > 0 else (1.0 - ratio)
    score = ratio * 0.6 + conf * 0.3 + (1.0 - miss) * 0.1
    return (score, present, dominant)


def main():
    if not LETTER_ANNOTATIONS.exists() or not PROCESSED_DIR.exists():
        print("Missing letter_annotations.json or processed directory.")
        return

    annotations = json.loads(LETTER_ANNOTATIONS.read_text(encoding="utf-8"))
    npz_map = {p.stem: p for p in PROCESSED_DIR.glob("*.npz")}

    # Collect candidate segments per letter
    candidates: Dict[str, List[Tuple[float, str, int, int, np.ndarray, float, bool]]] = {
        chr(c): [] for c in range(ord("A"), ord("Z") + 1)
    }
    sample_counts: Dict[str, int] = {chr(c): 0 for c in range(ord("A"), ord("Z") + 1)}

    for seg_id, anns in annotations.items():
        npz_path = npz_map.get(seg_id)
        if not npz_path:
            continue
        try:
            d = np.load(npz_path)
            hf = d["hand_features"]
            cf = d["hand_confidence"] if "hand_confidence" in d else None
            mf = d["missing_hand"] if "missing_hand" in d else None
            fps = float(d["fps"][0]) if "fps" in d and len(d["fps"]) > 0 else 25.0
        except Exception:
            continue

        total_t = len(hf)
        if total_t == 0:
            continue

        for ann in anns:
            ltr = (ann.get("letter") or "").strip().upper()
            if len(ltr) != 1 or not ("A" <= ltr <= "Z"):
                continue
            sample_counts[ltr] += 1
            sf = max(0, int(ann.get("start_frame", 0)))
            ef = min(total_t, max(sf + 1, int(ann.get("end_frame", sf + 1))))
            if sf >= total_t:
                continue

            h_slice = hf[sf:ef]
            c_slice = cf[sf:ef] if cf is not None else None
            m_slice = mf[sf:ef] if mf is not None else None
            score, present, dom = score_segment(h_slice, c_slice, m_slice)
            if score <= 0.1 or present == 0:
                continue

            # Keep only top candidate frames in memory
            existing = candidates[ltr]
            if len(existing) < 5 or score > existing[-1][0]:
                # Extract keyframes directly right now so we don't keep raw arrays around
                best_idx = 0
                best_norm = -1.0
                for i in range(len(h_slice)):
                    n = float(np.linalg.norm(h_slice[i, :63]) + np.linalg.norm(h_slice[i, 63:126]))
                    if n > best_norm:
                        best_norm = n
                        best_idx = i
                mid_frame = h_slice[best_idx].copy()
                left_s = extract_hand_state(mid_frame[:63])
                right_s = extract_hand_state(mid_frame[63:126])
                if not left_s and not right_s:
                    continue
                both_hands = bool(left_s and right_s)
                existing.append((score, seg_id, sf, ef, (left_s, right_s), fps, both_hands))
                existing.sort(key=lambda x: x[0], reverse=True)
                del existing[5:]

    letters_out = {}
    missing = []
    for code in range(ord("A"), ord("Z") + 1):
        ltr = chr(code)
        cands = candidates[ltr]
        if not cands:
            missing.append(ltr)
            continue

        score, seg_id, sf, ef, (left_s, right_s), fps, both_hands = cands[0]
        dur_ms = max(350, min(900, int(round(((ef - sf) / max(fps, 1.0)) * 1000.0))))
        hands_payload = {}
        if left_s:
            hands_payload["left"] = left_s
        if right_s:
            hands_payload["right"] = right_s

        letters_out[ltr] = {
            "letter": ltr,
            "assetId": f"isl_fs:{ltr}:{seg_id}:{sf}-{ef}",
            "language": "ISL",
            "durationMs": dur_ms,
            "validationStatus": "EXPERIMENTAL_FINGERSPELLING_POSE",
            "linguisticValidation": "PENDING_ISL_INTERPRETER_REVIEW",
            "provenance": {
                "source": "ISL-Fingerspelling",
                "segmentId": seg_id,
                "startFrame": sf,
                "endFrame": ef,
                "qualityScore": round(score, 4),
                "totalSourceOccurrences": sample_counts[ltr],
            },
            "requiresBothHands": both_hands,
            "hands": hands_payload,
        }

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(
        json.dumps(
            {
                "schemaVersion": "1.0.0",
                "category": "EXPERIMENTAL_FINGERSPELLING_POSE",
                "letterCount": len(letters_out),
                "missingLetters": missing,
                "generatedAt": datetime.now(timezone.utc).isoformat(),
                "letters": letters_out,
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"Exported {len(letters_out)}/26 genuine ISL-Fingerspelling letters (missing: {missing}) -> {OUT_JSON}")


if __name__ == "__main__":
    main()
