# ISL-CSLTR Dataset Quality Report (HST-001)

- **Dataset:** `ISL-CSLTR` (CC BY 4.0)
- **Total Sequences:** `687` across `101` sentence classes
- **Samples / Class:** min `1`, median `7.0`, mean `6.8`, max `9`
- **Classes with < 3 samples:** `2` (`['i dont agree', 'No need to worry dont worry']`)
- **Classes with < 5 samples:** `3`
- **Signer Metadata:** `{'UNSPECIFIED': 687}` (`signer_independent_split_possible=False`)
- **Sampled Sequence Length (frames, stride=2):** min `13`, median `48.0`, p95 `75.0`, max `2250`
- **Estimated Video Duration (sec):** min `0.96s`, median `3.76s`, p95 `5.92s`, max `179.92s`
- **Landmark Quality:**
  - Mean missing-hand ratio: `0.2602`
  - Mean missing-body ratio: `0.0003`
  - Mean valid hand confidence: `0.957`
  - Sequences with >50% missing hand frames: `65`
- **Corrupt / Degenerate Sequences:** `0`
- **Exact Duplicate Video Groups:** `5`
- **Near-Duplicate Pose Pairs (cos > 0.995):** `1530`
- **Train/Val/Test Leakage Assessment:** Found 5 exact duplicate video groups (MVI_* aliases) and signer_id is UNSPECIFIED in corpus metadata; deduplication by video SHA-256 is required before splitting.

## Key Findings for Model Improvement
1. **Severe Low-Sample Regime:** ~5.1 training samples per class across 101 classes (`687` total).
2. **Untapped Body Pose Features:** Every `.npz` file contains `pose_features` (`132`-dim) in addition to `hand_features` (`126`-dim), with only `0.0003` missing body ratio vs `0.2602` missing hand ratio.
3. **Leading/Trailing Rest Frames & Outliers:** `25.77%` of hand frames are zero (rest/transition) and max length reaches `2250` frames. Trimming inactive leading/trailing frames and fusing hand + body + velocity features is strongly justified.
