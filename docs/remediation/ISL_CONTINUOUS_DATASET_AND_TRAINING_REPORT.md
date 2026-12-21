# HASTIVO — ISL Dataset Acquisition & Continuous Training Report

**Date:** 2026-12-19  
**Pipeline Location:** `ml/isl_pipeline/`  
**Data Root:** `data/isl/` (raw media/poses git-ignored; manifests, schemas, splits, and reports preserved)

---

## 1. Dataset Acquisition, License & Provenance Register

| Dataset | Official URL | License & Commercial Use | Access Status | Verified On-Disk |
|---|---|---|---|---|
| **ISL-Fingerspelling** | https://huggingface.co/datasets/kirandevraj/ISL-Fingerspelling | Research / Academic (WSLP @ AACL-IJCNLP 2025 & ICPR 2026); treat as non-commercial | **DOWNLOADED & VERIFIED** | `1,308` `.mp4` videos (`1,750.71 MB`), `13` annotation files, `0` corrupt files |
| **iSign** | https://huggingface.co/datasets/Exploration-Lab/iSign | CC-BY-NC 4.0 (Non-Commercial Research) | **GATED (`401 GatedRepoError`)** + `228.14 GB` full media exceeds `66.85 GB` free | `README.md` only; requires HF login & repo approval |
| **ISL-CSLTR** | https://data.mendeley.com/datasets/kcmpdxky7p/1 | CC BY 4.0 | **MANUAL DOWNLOAD REQUIRED** (`HTTP 403` on non-browser clients) | Not downloaded |
| **FDMSE-ISL** | https://cs.rkmvu.ac.in/~isl/isl-dataset/ | Academic / Research Only | **REQUIRES EMAIL APPROVAL** (`soumitra.samanta@gm.rkmvu.ac.in`) | Not downloaded |
| **ISH-NEWS** | https://www.nature.com/articles/s41598-026-60893-0 | Publisher Data Availability Terms | **REQUIRES AUTHOR REQUEST** | Not downloaded |

Full machine-readable manifests: `data/isl/manifests/dataset_registry.json`, `data/isl/manifests/isl_fingerspelling_manifest.json`, `data/isl/manifests/isign_manifest.json`.

---

## 2. Unified Annotation Schema & Signer-Independent Splits

- **Script:** `ml/isl_pipeline/normalize_annotations.py` → `data/isl/annotations/isl_fingerspelling_normalized.jsonl` (`1,308` records)
- **Schema:** `sample_id`, `source_dataset`, `source_video_id`, `signer_id`, `video_path`, `pose_path`, `start_timestamp`, `end_timestamp`, `gloss_sequence`, `translated_sentence`, `language`, `annotation_type`, `annotation_confidence`
- **Splits (`data/isl/splits/isl_fingerspelling_splits.json`):** `train: 696` (`signer_00`, `signer_01`), `val: 114` (grouped by `source_video_id`), `test: 498` (`signer_02`, unseen test signer).

---

## 3. Pose Extraction & Quality/Leakage Audit

- **Extractor (`ml/isl_pipeline/extract_poses.py`):** MediaPipe Tasks API (`HandLandmarker` 126-dim wrist-relative normalized + `PoseLandmarker` 132-dim), preserving `timestamps_ms`, `hand_confidence`, and explicit `missing_hand` boolean mask (never silently discarding failed frames).
- **Leakage Audit (`ml/isl_pipeline/audit_quality.py` → `data/isl/reports/quality_and_leakage_audit.json`):**
  - `leakageFree: true` (`0` signer overlap between `train` and `test`; `0` `source_video_id` overlap across `train`/`val`/`test`).
  - `uniqueGlossTokens: 38`, `segmentCharLength: min=2, max=28, mean=11.23`.
  - Extracted pose stats: `minFrames=13, maxFrames=75, meanFrames=38.83, meanMissingHandRatio=0.0025`.

---

## 4. Continuous Sequence Training & Evaluation

- **Script:** `ml/isl_pipeline/train_continuous.py` (BiLSTM + CTC vs. Temporal Transformer + CTC)
- **Run Result (12 epochs on extracted subset, evaluated on unseen `signer_02`):**
  - **BiLSTM + CTC:** `loss: 6.4353 -> 3.1442`, `val_CER: 1.0000`, `test_CER: 1.0000`
  - **Transformer + CTC:** `loss: 6.2385 -> 3.1863`, `val_CER: 1.0000`, `test_CER: 1.0000`
  - **Saved Artifacts:** `images/app/models/continuous_fs_ctc.pt`, `images/app/models/continuous_fs_metadata.json`, `data/isl/reports/continuous_eval_report.json`.
- **Honest Status:** The continuous fingerspelling pipeline is **implemented and end-to-end verified**, but **undertrained** (`CER = 1.0` on 12 epochs / partial pose subset; requires full 696-video pose extraction + 40+ epochs for convergence). The 35-word continuous sentence BiLSTM (`continuous_bilstm.pt`) remains **`UNAVAILABLE_NO_WEIGHTS`** until `iSign` (gated, `228 GB`), `ISL-CSLTR`, or `ISH-NEWS` continuous sentence pose/video data is supplied.

---

## 5. Phase 3 — Forensic Debugging, Convergence & Real-Time Inference

1. **Forensic CTC Audit (`ml/isl_pipeline/forensic_audit.py` → `data/isl/reports/forensic_ctc_diagnostic_50.json`):**
   - Verified `ctcInfeasible=0` across all 50 inspected samples (all sequences satisfy `T >= L + repeated_adjacent_chars`).
   - Confirmed `blankDominated=50` (100% `<BLANK>` emissions at 12 epochs due to insufficient training steps).
2. **Small-Scale Overfitting Test (`ml/isl_pipeline/overfit_test.py` → `data/isl/reports/overfit_test_report.json`):**
   - **BiLSTM + CTC** overfit 12 samples cleanly to **`train_CER = 0.0397`** (`loss = 0.1084`), proving CTC encoding/decoding is sound.
   - **Transformer + CTC** initially failed to overfit (`train_CER = 1.0000`) due to missing positional encoding.
   - **Fix:** Added sinusoidal `PositionalEncoding`, `norm_first=True`, `ReduceLROnPlateau`, and early stopping to `train_continuous.py`.
3. **Convergence Training & Unseen-Signer Evaluation (`data/isl/reports/continuous_eval_report.json`):**
   - **BiLSTM + CTC:** `val_CER: 1.0000 -> 0.7419` (best), **unseen `signer_02` `test_CER = 0.7222`**.
   - **Transformer + CTC:** `val_CER: 1.0000 -> 0.7685` (best), **unseen `signer_02` `test_CER = 0.7611`**.
   - **Saved Checkpoint:** `images/app/models/continuous_fs_ctc.pt` (`bilstm_ctc`).
4. **Real-Time Inference Integration (`images/app/modules/continuous_fingerspelling.py`):**
   - Integrated `infer_fingerspelling_sequence()` using shared `ml/preprocessing.py` normalization and greedy CTC decoding, returning explicit `MODEL_UNAVAILABLE` / `INVALID_INPUT` states without fabricated confidences.
   - **Scope:** Continuous ISL fingerspelling only; 35-word continuous sentence BiLSTM (`continuous_bilstm.pt`) remains `UNAVAILABLE_NO_WEIGHTS`.
