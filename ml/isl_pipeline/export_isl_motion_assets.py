"""
Genuine ISL Pose-Trajectory Asset Exporter (HST-016 v2.1).

Extracts normalized, provenance-backed EXPERIMENTAL_POSE_TRAJECTORY motion assets
from genuine ISL-CSLTR human signing pose files (.npz) and sentence glosses.

Now exports BOTH:
  - Body/arm aim vectors from `pose_features` (33 x 4)
  - REAL per-hand biomechanics (finger curls, spreads, thumb opposition, wrist orientation)
    computed directly from MediaPipe 21 x 3 `hand_features` (126 dims)

Never fabricates missing hand data: when a hand has all-zero landmarks in a frame,
that hand is explicitly omitted from that keyframe.
Never reclassifies these as VALIDATED_ISL_MOCAP; marks linguisticValidation=PENDING.
"""
import csv
import json
import math
from datetime import datetime, timezone
from pathlib import Path

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
ANNOTATIONS_PATH = REPO_ROOT / "data" / "isl" / "sentence" / "annotations" / "unified_sentence_annotations.jsonl"
GLOSS_CSV = REPO_ROOT / "data" / "isl" / "sentence" / "raw" / "isl_csltr" / "ISL_CSLRT_Corpus" / "corpus_csv_files" / "ISL Corpus sign glosses.csv"
OUT_JSON = REPO_ROOT / "client" / "public" / "data" / "isl_experimental_trajectories.json"


def _clamp(v: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, float(v)))


def _safe_unit(v: np.ndarray):
    n = float(np.linalg.norm(v))
    if n < 1e-6:
        return None
    return v / n


def _angle_between(u: np.ndarray, v: np.ndarray) -> float:
    uu = _safe_unit(u)
    vv = _safe_unit(v)
    if uu is None or vv is None:
        return 0.0
    return float(np.arccos(_clamp(float(np.dot(uu, vv)), -1.0, 1.0)))


def arm_aim_from_pose(shoulder: np.ndarray, elbow: np.ndarray):
    vec = elbow - shoulder
    norm = float(np.linalg.norm(vec))
    if norm < 1e-5:
        return None
    # MediaPipe image coords: +x right, +y down, +z toward camera -> Three.js: +x right, +y up, +z toward viewer
    d = np.array([vec[0], -vec[1], -vec[2]], dtype=np.float32)
    d /= max(float(np.linalg.norm(d)), 1e-6)
    return [round(float(d[0]), 4), round(float(d[1]), 4), round(float(d[2]), 4)]


def _finger_curl(pts: np.ndarray, mcp: int, pip: int, dip: int, tip: int) -> float:
    """Computes normalized finger curl [0..1] from MediaPipe 3D landmark chain bend angles."""
    a1 = _angle_between(pts[pip] - pts[mcp], pts[dip] - pts[pip])
    a2 = _angle_between(pts[dip] - pts[pip], pts[tip] - pts[dip])
    # Straight finger ~0 rad; full fist ~3.4 rad combined bend
    return round(_clamp((a1 + a2) / 3.1, 0.0, 1.0), 4)


def _finger_spread(pts: np.ndarray, mcp_a: int, pip_a: int, mcp_b: int, pip_b: int) -> float:
    """Computes normalized abduction spread [-1..1] between two adjacent finger proximal vectors."""
    ang = _angle_between(pts[pip_a] - pts[mcp_a], pts[pip_b] - pts[mcp_b])
    # Typical neutral gap ~0.12 rad; wide spread ~0.48 rad
    return round(_clamp((ang - 0.14) / 0.30, -1.0, 1.0), 4)


def extract_hand_state(hand_63: np.ndarray):
    """Converts 21x3 MediaPipe hand landmarks into verified biomechanics or None if absent."""
    pts = hand_63.reshape(21, 3)
    if float(np.linalg.norm(pts)) < 1e-4:
        return None

    wrist = pts[0]
    index_mcp = pts[5]
    middle_mcp = pts[9]
    pinky_mcp = pts[17]

    # Finger curls (0 = extended, 1 = curled)
    index_curl = _finger_curl(pts, 5, 6, 7, 8)
    middle_curl = _finger_curl(pts, 9, 10, 11, 12)
    ring_curl = _finger_curl(pts, 13, 14, 15, 16)
    little_curl = _finger_curl(pts, 17, 18, 19, 20)

    # Thumb curl & opposition (relative to palm width)
    thumb_a1 = _angle_between(pts[2] - pts[1], pts[3] - pts[2])
    thumb_a2 = _angle_between(pts[3] - pts[2], pts[4] - pts[3])
    thumb_curl = round(_clamp((thumb_a1 + thumb_a2) / 2.2, 0.0, 1.0), 4)

    palm_width = max(float(np.linalg.norm(pinky_mcp - index_mcp)), 1e-4)
    tip_to_pinky = float(np.linalg.norm(pts[4] - pinky_mcp)) / palm_width
    # Close to pinky base -> high opposition (~1.0); far away -> open (~0.0)
    thumb_opp = round(_clamp(1.0 - (tip_to_pinky - 0.45) / 1.15, 0.0, 1.0), 4)

    thumb_spread_ang = _angle_between(pts[2] - wrist, index_mcp - wrist)
    thumb_spread = round(_clamp((thumb_spread_ang - 0.35) / 0.55, -1.0, 1.0), 4)

    index_spread = _finger_spread(pts, 5, 6, 9, 10)
    middle_spread = _finger_spread(pts, 9, 10, 13, 14)
    ring_spread = _finger_spread(pts, 13, 14, 17, 18)

    # Wrist orientation & palm facing in Three.js-aligned axes (+x right, +y up, +z viewer)
    def to_three(vec: np.ndarray) -> np.ndarray:
        return np.array([vec[0], -vec[1], -vec[2]], dtype=np.float32)

    palm_up = _safe_unit(to_three(middle_mcp - wrist))
    palm_across = _safe_unit(to_three(pinky_mcp - index_mcp))
    palm_orientation = "forward"
    wrist_flex = 0.0
    wrist_dev = 0.0
    wrist_twist = 0.0

    if palm_up is not None and palm_across is not None:
        normal = _safe_unit(np.cross(palm_across, palm_up))
        if normal is not None:
            ax, ay, az = float(abs(normal[0])), float(abs(normal[1])), float(abs(normal[2]))
            if az >= ax and az >= ay:
                palm_orientation = "forward" if normal[2] >= 0 else "backward"
            elif ay >= ax:
                palm_orientation = "up" if normal[1] >= 0 else "down"
            else:
                palm_orientation = "outward" if normal[0] >= 0 else "inward"
            wrist_twist = round(_clamp(math.atan2(float(normal[0]), float(normal[2])) * 0.45, -1.2, 1.2), 4)

        wrist_flex = round(_clamp(float(palm_up[2]) * 0.55, -0.65, 0.65), 4)
        wrist_dev = round(_clamp(float(palm_up[0]) * 0.45, -0.35, 0.35), 4)

    return {
        "palmOrientation": palm_orientation,
        "wristRotation": {
            "flex": wrist_flex,
            "deviation": wrist_dev,
            "twist": wrist_twist,
        },
        "fingers": {
            "thumb": {
                "opposition": thumb_opp,
                "curl": thumb_curl,
                "spread": thumb_spread,
                "rotation": round(_clamp((thumb_opp - 0.3) * 0.6, -1.0, 1.0), 4),
            },
            "index": {"curl": index_curl, "spread": index_spread},
            "middle": {"curl": middle_curl, "spread": middle_spread},
            "ring": {"curl": ring_curl, "spread": ring_spread},
            "little": {"curl": little_curl, "spread": round(_clamp(ring_spread * 1.15, -1.0, 1.0), 4)},
        },
    }


def main():
    if not ANNOTATIONS_PATH.exists():
        print("Annotations missing:", ANNOTATIONS_PATH)
        return

    gloss_map = {}
    if GLOSS_CSV.exists():
        with GLOSS_CSV.open("r", encoding="utf-8", errors="replace") as f:
            for row in csv.DictReader(f):
                s = (row.get("Sentence") or "").strip().lower()
                g = (row.get("SIGN GLOSSES") or "").strip().upper()
                if s and g:
                    gloss_map[s] = g

    rows = [json.loads(l) for l in ANNOTATIONS_PATH.read_text(encoding="utf-8").splitlines() if l.strip()]
    best_by_sentence = {}
    for r in rows:
        sent = Path(r["video_path"]).parent.name.strip().lower()
        pp = REPO_ROOT / r["pose_path"]
        if not pp.exists() or sent in best_by_sentence:
            continue
        d = np.load(pp)
        mh = float(np.mean(d["missing_hand"]))
        if mh < 0.35 and len(d["pose_features"]) >= 12 and "hand_features" in d:
            best_by_sentence[sent] = (r, d)

    assets = []
    frames_with_left = 0
    frames_with_right = 0
    total_kf = 0

    for sent, (r, d) in sorted(best_by_sentence.items()):
        pf = d["pose_features"]  # (T, 132) -> 33 * 4
        hf = d["hand_features"]  # (T, 126) -> 2 * 21 * 3
        fps = float(d["fps"][0]) if "fps" in d and len(d["fps"]) > 0 else 25.0
        duration_ms = int(round((len(pf) * 2.0 / max(fps, 1.0)) * 1000.0))
        sample_indices = np.linspace(0, min(len(pf), len(hf)) - 1, num=min(16, len(pf), len(hf))).astype(int)

        keyframes = []
        for idx in sample_indices:
            pts = pf[idx].reshape(33, 4)[:, :3]
            joints = {}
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

            h_frame = hf[idx]
            left_hand = extract_hand_state(h_frame[:63])
            right_hand = extract_hand_state(h_frame[63:126])

            if left_hand:
                frames_with_left += 1
            if right_hand:
                frames_with_right += 1

            kf = {"t": round(float(idx) / max(len(pf) - 1, 1), 3), "joints": joints}
            if left_hand or right_hand:
                kf["hands"] = {}
                if left_hand:
                    kf["hands"]["left"] = left_hand
                if right_hand:
                    kf["hands"]["right"] = right_hand

            if joints or left_hand or right_hand:
                keyframes.append(kf)
                total_kf += 1

        if len(keyframes) < 2:
            continue

        gloss = gloss_map.get(sent, sent.upper())
        assets.append({
            "assetId": f"isl_csltr_pose:{r['source_video_id']}",
            "gloss": gloss,
            "sentence": sent,
            "language": "ISL",
            "durationMs": max(duration_ms, 400),
            "validationStatus": "EXPERIMENTAL_POSE_TRAJECTORY",
            "annotationVersion": "2.1.0",
            "linguisticValidation": "PENDING_ISL_INTERPRETER_REVIEW",
            "coordinateSystem": "THREE_JS_WORLD_AIM_VECTORS_AND_HAND_BIOMECHANICS",
            "provenance": {
                "source": "ISL-CSLTR",
                "sampleId": r["sample_id"],
                "signerId": r.get("signer_id"),
                "licence": "CC BY 4.0",
            },
            "quality": {
                "missingHandRatio": round(float(np.mean(d["missing_hand"])), 4),
                "missingBodyRatio": round(float(np.mean(d["missing_body"])), 4),
                "frameCount": int(len(pf)),
                "hasLeftHand": any(k.get("hands", {}).get("left") for k in keyframes),
                "hasRightHand": any(k.get("hands", {}).get("right") for k in keyframes),
            },
            "keyframes": keyframes,
        })

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(
        json.dumps(
            {
                "schemaVersion": "2.1.0",
                "category": "EXPERIMENTAL_POSE_TRAJECTORY",
                "validatedMotionCount": 0,
                "experimentalTrajectoryCount": len(assets),
                "keyframeStats": {
                    "totalKeyframes": total_kf,
                    "framesWithLeftHand": frames_with_left,
                    "framesWithRightHand": frames_with_right,
                },
                "generatedAt": datetime.now(timezone.utc).isoformat(),
                "assets": assets,
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    print(f"Exported {len(assets)} EXPERIMENTAL_POSE_TRAJECTORY assets ({total_kf} keyframes; L={frames_with_left}, R={frames_with_right}) -> {OUT_JSON}")


if __name__ == "__main__":
    main()
