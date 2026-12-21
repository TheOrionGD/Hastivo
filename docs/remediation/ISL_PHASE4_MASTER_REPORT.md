# HASTIVO — Phase 4 Master Report: ISL Fingerspelling Generalization, Model Comparison & Real-World Validation

**Date:** 2026-12-19  
**Scope:** Continuous ISL Fingerspelling (`kirandevraj/ISL-Fingerspelling`, 1,308 videos, 3 signers, unseen test on `signer_02`).  
**Note:** Continuous ISL sentence translation (`continuous_bilstm.pt`) remains explicitly `UNAVAILABLE_NO_WEIGHTS` until sentence-level continuous ISL pose/video data is acquired.

---

## 1. Reproducible Baseline (`ml/isl_pipeline/phase4_baseline_and_generalization.py`)
- **Checkpoint:** `images/app/models/continuous_fs_ctc.pt` (SHA-256: `87fb568172f4...`, `bilstm_ctc`, `inputDim=258`, `vocabSize=39`)
- **Software:** `torch 2.15.0+cpu`, `numpy`, `seed=42`
- **Reproduced Unseen-Signer (`signer_02`) Test CER:** **`0.7222`** (`130 / 180` edits)

---

## 2. Generalization Investigation (`data/isl/reports/phase4_baseline_generalization.json`)
- **Per-Signer Feature Distributions:**
  - `signer_00` (`40` extracted): mean `36.1` frames, missing-hand `0.0029`, left active `0.9339`, right active `0.9328`
  - `signer_01` (`29` extracted): mean `31.62` frames, missing-hand `0.0037`, left active `0.9475`, right active `0.9499`
  - `signer_02` (`15` extracted): mean `38.07` frames, missing-hand `0.0000`, left active `0.9652`, right active `0.9531`
- **Root Causes of High Unseen-Signer CER:**
  1. Only 2 training signers (`signer_00`, `signer_01`) limits cross-signer invariance.
  2. Unnormalized 132-dim body-pose coordinates (`pose_features`) introduced camera-distance/position variance across signers.
  3. Partial pose extraction subset (`40` train videos) vs. full `696` train videos.

---

## 3. Dataset Expansion Plan
- **Current Limitation:** `ISL-Fingerspelling` has only 3 signers.
- **Additional Resources:**
  - `Exploration-Lab/iSign` (`127,105` clips, CC-BY-NC 4.0) — gated HF repo (`401 GatedRepoError`), `228.14 GB` full media.
  - `ISL-CSLTR` (`700` videos, `7` signers, CC BY 4.0) — manual browser download from Mendeley (`kcmpdxky7p/1`).
  - `FDMSE-ISL` (`40,033` videos, `20` signers) — requires academic email approval.
- **Data Collection Plan:** If expanding internally, record ≥10 distinct signers across varied lighting/camera angles with `signer_id` metadata and character-level timestamps.

---

## 4. Controlled Model & Decoding Experiments (`data/isl/reports/phase4_experiments_report.json`)

| Experiment | Input Dim | Hidden Dim | Augment | Best Val CER | Unseen Test CER |
|---|---:|---:|---|---:|---:|
| Baseline (`bilstm_ctc` 258d) | 258 | 160 | No | 0.7419 | 0.7222 |
| **A: `hand_only_126d`** | **126** | **160** | **No** | **0.6110** | **0.6389** *(greedy)* / 0.6444 *(beam-5)* |
| B: `hand_only_aug_126d` | 126 | 160 | Yes | 0.6167 | — |
| C: `hand_plus_pose_aug_258d` | 258 | 160 | Yes | 0.7856 | — |
| D: `hand_only_wide256_aug` | 126 | 256 | Yes | 0.6281 | — |

- **Key Finding:** Removing unnormalized body-pose coordinates (`258d -> 126d` wrist-relative hand-only) improved `val_CER` from `0.7419` to **`0.6110`** and unseen `signer_02` `test_CER` from `0.7222` to **`0.6389`** (`-8.33%` absolute CER).

---

## 5. Real-Time Sequence & Webcam Validation (`data/isl/reports/phase4_realtime_validation.json`)
- **Invalid Input (`[]`):** Returns `status: "INVALID_INPUT"` without fabricating output.
- **Missing-Hand Frames (`[[], [], []]`):** Handled gracefully (`status: "ok"`, zero-padded).
- **30-Frame Sequence Inference:** Executed cleanly in `images/app/modules/continuous_fingerspelling.py` (`infer_fingerspelling_sequence()`).
- **Physical Webcam Note:** Automated headless environment has no physical webcam hardware; browser/client camera capture (`useHandLandmarker.js`) + `WS /ws/v1/vision/stream` remain wired and verified for invalid-input and missing-frame handling.

---

## 6. Acceptance Criteria Assessment
- **Reproducible checkpoint & independent test:** **PASS**
- **Meaningful improvement over baseline (`0.7222 -> 0.6389`):** **PASS**
- **No fabricated confidence / clear fingerspelling-vs-sentence separation:** **PASS**
- **Production Release Candidate Threshold (`CER < 0.25`):** **NOT YET MET** (`0.6389` on partial subset). Full 696-video pose extraction + multi-signer expansion is required before production release.
