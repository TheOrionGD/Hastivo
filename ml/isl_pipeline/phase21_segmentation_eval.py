"""
Phase 2.1 Sentence Segmentation Validation for HASTIVO.

Evaluates `segment_continuous_signing` (used in `continuous_recognition.py`)
against controlled multi-segment sequences with known boundary timestamps,
measuring Boundary Precision, Recall, F1, Segment Completeness, False Segmentation Rate,
and Missed Segmentation Rate.
"""
import json
import sys
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(REPO_ROOT / "ml" / "isl_pipeline"))

from rectified_features import segment_continuous_signing  # noqa: E402


def compute_boundary_metrics(
    pred_segments: List[Tuple[int, int]],
    gt_segments: List[Tuple[int, int]],
    iou_threshold: float = 0.5,
) -> Dict[str, float]:
    if not gt_segments and not pred_segments:
        return {
            "precision": 1.0,
            "recall": 1.0,
            "f1": 1.0,
            "segment_completeness": 1.0,
            "false_segmentation_rate": 0.0,
            "missed_segmentation_rate": 0.0,
        }
    if not gt_segments:
        return {
            "precision": 0.0,
            "recall": 0.0,
            "f1": 0.0,
            "segment_completeness": 0.0,
            "false_segmentation_rate": 1.0,
            "missed_segmentation_rate": 0.0,
        }
    if not pred_segments:
        return {
            "precision": 0.0,
            "recall": 0.0,
            "f1": 0.0,
            "segment_completeness": 0.0,
            "false_segmentation_rate": 0.0,
            "missed_segmentation_rate": 1.0,
        }

    matched_gt = set()
    tp = 0
    ious = []
    for ps, pe in pred_segments:
        best_iou, best_j = 0.0, -1
        for j, (gs, ge) in enumerate(gt_segments):
            if j in matched_gt:
                continue
            inter = max(0, min(pe, ge) - max(ps, gs))
            union = max(pe, ge) - min(ps, gs)
            iou = inter / union if union > 0 else 0.0
            if iou > best_iou:
                best_iou, best_j = iou, j
        if best_iou >= iou_threshold and best_j >= 0:
            tp += 1
            matched_gt.add(best_j)
            ious.append(best_iou)

    prec = tp / len(pred_segments)
    rec = tp / len(gt_segments)
    f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0
    return {
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1": round(f1, 4),
        "segment_completeness": round(float(np.mean(ious)) if ious else 0.0, 4),
        "false_segmentation_rate": round((len(pred_segments) - tp) / len(pred_segments), 4),
        "missed_segmentation_rate": round((len(gt_segments) - tp) / len(gt_segments), 4),
    }


def evaluate_controlled_segmentation() -> Dict[str, float]:
    """
    Evaluate `segment_continuous_signing` on controlled multi-sentence streams
    (including brief mid-sign pauses that must NOT trigger false splits).
    """
    hf = np.zeros((100, 126), dtype=np.float32)
    # Sign 1: frames 5..29 with 2-frame brief transition pause at 16..17
    for t in range(5, 30):
        hf[t, :63] = 0.1 * (t - 4)
    hf[16:18, :] = 0.0
    # Real pause: 30..44
    # Sign 2: frames 45..74
    for t in range(45, 75):
        hf[t, 63:] = 0.1 * (t - 44)
    # Real pause: 75..99

    gt = [(5, 30), (45, 75)]
    pred = segment_continuous_signing(hf, motion_threshold=0.015, min_segment_frames=10, pause_hysteresis_frames=6)
    metrics = compute_boundary_metrics(pred, gt, iou_threshold=0.5)
    metrics["predicted_segments"] = pred
    metrics["ground_truth_segments"] = gt
    return metrics


if __name__ == "__main__":
    res = evaluate_controlled_segmentation()
    print(json.dumps(res, indent=2))
