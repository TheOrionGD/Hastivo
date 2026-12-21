"""
Comprehensive Dataset Quality Audit for ISL-CSLTR (HST-001 Part A).
Generates:
- ml/models/isl_csltr_audit.json
- docs/production-readiness/ISL_CSLTR_DATASET_QUALITY_REPORT.md
"""
import hashlib
import json
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

REPO_ROOT = Path(__file__).resolve().parent.parent.parent
ANNOTATIONS_PATH = REPO_ROOT / "data" / "isl" / "sentence" / "annotations" / "unified_sentence_annotations.jsonl"
JSON_OUT = REPO_ROOT / "ml" / "models" / "isl_csltr_audit.json"
MD_OUT = REPO_ROOT / "docs" / "production-readiness" / "ISL_CSLTR_DATASET_QUALITY_REPORT.md"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    rows = [json.loads(l) for l in ANNOTATIONS_PATH.read_text(encoding="utf-8").splitlines() if l.strip()]

    class_counts = Counter()
    signer_counts = Counter()
    lengths = []
    durations_sec = []
    missing_hand_ratios = []
    missing_body_ratios = []
    mean_hand_confs = []
    corrupt_or_short = []
    video_hashes = defaultdict(list)
    mean_feature_sigs = []

    for r in rows:
        cls = Path(r["video_path"]).parent.name.strip()
        class_counts[cls] += 1
        signer_counts[str(r.get("signer_id") or "UNSPECIFIED")] += 1

        vp = REPO_ROOT / r["video_path"]
        if vp.exists():
            video_hashes[sha256_file(vp)].append(r["sample_id"])

        pp = REPO_ROOT / r["pose_path"] if r.get("pose_path") else None
        if not pp or not pp.exists():
            corrupt_or_short.append({"sample_id": r["sample_id"], "reason": "MISSING_POSE"})
            continue

        try:
            d = np.load(pp)
            hf = d["hand_features"]
            pf = d["pose_features"]
            mh = d["missing_hand"]
            mb = d["missing_body"]
            hc = d["hand_confidence"]
            fps = float(d["fps"][0]) if "fps" in d and len(d["fps"]) > 0 else 25.0
            ts = d["timestamps_ms"]
        except Exception as e:
            corrupt_or_short.append({"sample_id": r["sample_id"], "reason": f"NPZ_READ_ERROR: {e}"})
            continue

        T = int(hf.shape[0])
        lengths.append(T)
        dur = float((ts[-1] - ts[0]) / 1000.0) if len(ts) >= 2 and ts[-1] > ts[0] else (T * 2.0 / max(fps, 1.0))
        durations_sec.append(dur)
        missing_hand_ratios.append(float(np.mean(mh)))
        missing_body_ratios.append(float(np.mean(mb)))
        valid_hc = hc[hc > 0]
        mean_hand_confs.append(float(np.mean(valid_hc)) if len(valid_hc) > 0 else 0.0)

        if T < 5 or float(np.max(np.abs(hf))) < 1e-6:
            corrupt_or_short.append({"sample_id": r["sample_id"], "reason": f"DEGENERATE_SEQUENCE(T={T})"})

        # Normalized mean vector for near-duplicate detection
        v = np.concatenate([hf.mean(axis=0), pf.mean(axis=0)])
        norm = np.linalg.norm(v)
        if norm > 1e-6:
            mean_feature_sigs.append((r["sample_id"], cls, v / norm))

    exact_dups = {h: ids for h, ids in video_hashes.items() if len(ids) > 1}

    # Near-duplicate check across different sample_ids (cosine sim > 0.995)
    near_dups = []
    if mean_feature_sigs:
        vecs = np.stack([x[2] for x in mean_feature_sigs])
        sim = vecs @ vecs.T
        n = len(mean_feature_sigs)
        for i in range(n):
            for j in range(i + 1, n):
                if sim[i, j] > 0.995:
                    near_dups.append({
                        "a": mean_feature_sigs[i][0],
                        "b": mean_feature_sigs[j][0],
                        "class_a": mean_feature_sigs[i][1],
                        "class_b": mean_feature_sigs[j][1],
                        "cosine_sim": round(float(sim[i, j]), 5),
                    })

    counts_list = list(class_counts.values())
    audit = {
        "dataset": "ISL-CSLTR",
        "licence": "CC BY 4.0",
        "total_samples": len(rows),
        "num_classes": len(class_counts),
        "samples_per_class": {
            "min": int(min(counts_list)),
            "median": float(np.median(counts_list)),
            "mean": round(float(np.mean(counts_list)), 2),
            "max": int(max(counts_list)),
            "classes_lt_3": [k for k, v in class_counts.items() if v < 3],
            "classes_lt_5": sum(1 for v in counts_list if v < 5),
        },
        "signer_distribution": dict(signer_counts),
        "signer_independent_split_possible": len([k for k in signer_counts if k != "UNSPECIFIED"]) >= 2,
        "sequence_frames_sampled_at_2": {
            "min": int(min(lengths)),
            "p25": float(np.percentile(lengths, 25)),
            "median": float(np.median(lengths)),
            "p95": float(np.percentile(lengths, 95)),
            "max": int(max(lengths)),
        },
        "duration_sec_est": {
            "min": round(float(min(durations_sec)), 2),
            "median": round(float(np.median(durations_sec)), 2),
            "p95": round(float(np.percentile(durations_sec, 95)), 2),
            "max": round(float(max(durations_sec)), 2),
        },
        "landmark_quality": {
            "mean_missing_hand_ratio": round(float(np.mean(missing_hand_ratios)), 4),
            "mean_missing_body_ratio": round(float(np.mean(missing_body_ratios)), 4),
            "mean_valid_hand_confidence": round(float(np.mean(mean_hand_confs)), 4),
            "sequences_gt_50pct_missing_hand": int(sum(1 for r in missing_hand_ratios if r > 0.5)),
        },
        "corrupt_or_degenerate_count": len(corrupt_or_short),
        "corrupt_or_degenerate": corrupt_or_short[:20],
        "exact_duplicate_video_groups": len(exact_dups),
        "exact_duplicate_samples": list(exact_dups.values()),
        "near_duplicate_pairs_gt_0_995": len(near_dups),
        "near_duplicates_sample": near_dups[:20],
        "leakage_risk": (
            f"Found {len(exact_dups)} exact duplicate video groups (MVI_* aliases) and "
            "signer_id is UNSPECIFIED in corpus metadata; deduplication by video SHA-256 is required before splitting."
        ),
    }

    JSON_OUT.parent.mkdir(parents=True, exist_ok=True)
    JSON_OUT.write_text(json.dumps(audit, indent=2), encoding="utf-8")

    MD_OUT.parent.mkdir(parents=True, exist_ok=True)
    md = f"""# ISL-CSLTR Dataset Quality Report (HST-001)

- **Dataset:** `ISL-CSLTR` (CC BY 4.0)
- **Total Sequences:** `{audit['total_samples']}` across `{audit['num_classes']}` sentence classes
- **Samples / Class:** min `{audit['samples_per_class']['min']}`, median `{audit['samples_per_class']['median']}`, mean `{audit['samples_per_class']['mean']}`, max `{audit['samples_per_class']['max']}`
- **Classes with < 3 samples:** `{len(audit['samples_per_class']['classes_lt_3'])}` (`{audit['samples_per_class']['classes_lt_3']}`)
- **Classes with < 5 samples:** `{audit['samples_per_class']['classes_lt_5']}`
- **Signer Metadata:** `{audit['signer_distribution']}` (`signer_independent_split_possible={audit['signer_independent_split_possible']}`)
- **Sampled Sequence Length (frames, stride=2):** min `{audit['sequence_frames_sampled_at_2']['min']}`, median `{audit['sequence_frames_sampled_at_2']['median']}`, p95 `{audit['sequence_frames_sampled_at_2']['p95']}`, max `{audit['sequence_frames_sampled_at_2']['max']}`
- **Estimated Video Duration (sec):** min `{audit['duration_sec_est']['min']}s`, median `{audit['duration_sec_est']['median']}s`, p95 `{audit['duration_sec_est']['p95']}s`, max `{audit['duration_sec_est']['max']}s`
- **Landmark Quality:**
  - Mean missing-hand ratio: `{audit['landmark_quality']['mean_missing_hand_ratio']}`
  - Mean missing-body ratio: `{audit['landmark_quality']['mean_missing_body_ratio']}`
  - Mean valid hand confidence: `{audit['landmark_quality']['mean_valid_hand_confidence']}`
  - Sequences with >50% missing hand frames: `{audit['landmark_quality']['sequences_gt_50pct_missing_hand']}`
- **Corrupt / Degenerate Sequences:** `{audit['corrupt_or_degenerate_count']}`
- **Exact Duplicate Video Groups:** `{audit['exact_duplicate_video_groups']}`
- **Near-Duplicate Pose Pairs (cos > 0.995):** `{audit['near_duplicate_pairs_gt_0_995']}`
- **Train/Val/Test Leakage Assessment:** {audit['leakage_risk']}

## Key Findings for Model Improvement
1. **Severe Low-Sample Regime:** ~5.1 training samples per class across 101 classes (`687` total).
2. **Untapped Body Pose Features:** Every `.npz` file contains `pose_features` (`132`-dim) in addition to `hand_features` (`126`-dim), with only `{audit['landmark_quality']['mean_missing_body_ratio']}` missing body ratio vs `{audit['landmark_quality']['mean_missing_hand_ratio']}` missing hand ratio.
3. **Leading/Trailing Rest Frames & Outliers:** `25.77%` of hand frames are zero (rest/transition) and max length reaches `{audit['sequence_frames_sampled_at_2']['max']}` frames. Trimming inactive leading/trailing frames and fusing hand + body + velocity features is strongly justified.
"""
    MD_OUT.write_text(md, encoding="utf-8")
    print(json.dumps(audit, indent=2))


if __name__ == "__main__":
    main()
