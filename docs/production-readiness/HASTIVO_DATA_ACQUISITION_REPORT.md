# HASTIVO — ISL Data Acquisition Report

**Date:** 2026-12-20  
**Status:** `BLOCKED — EXTERNAL GENUINE DATA & SIGNER COLLECTION REQUIRED`

## 1. Verified Dataset Baseline
- **Primary Dataset:** `ISL-CSLTR` (`CC BY 4.0`, `ISL_CSLRT_Corpus.zip`, `8,905,822,924` bytes / ~8.29 GiB).
- **Classes:** `99` continuous ISL sentence classes.
- **Deduplicated Sequences:** `682` (`512` train / `85` validation / `85` test).
- **Documented Signer IDs:** `0` (original corpus lacks per-sequence signer IDs).
- **Leakage Audit (`data/isl/sentence/reports/leakage_audit.json`):** `LEAKAGE_FREE` (zero signer or source-video overlap).

## 2. Open-Source Dataset Research
- **AI4Bharat INCLUDE:** Cloned metadata (`MIT` / `CC BY 4.0`). Isolated word-level dataset; **not** counted toward continuous sentence data.
- **iSign:** Excluded due to licensing/redistribution constraints (`iSignExcluded: true`).
- **ISH News & FDMSE ISL:** Marked `ACCESS_REQUEST_REQUIRED` pending corresponding-author / institutional approval.

## 3. Acquisition Gap & Contributor Workflow
- **Target:** Minimum `25` genuine sequences per class (`2,475` total) across at least `10` distinct documented signers.
- **Current Shortage:** `1,793` additional genuine sequences (`2,288` for 30/class).
- **Implemented Tooling:** `ml/isl_pipeline/phase21_data_acquisition.py` and `ml/isl_pipeline/phase22_provenance_and_collection.py` provide contributor registration, informed consent tracking, 12-point integrity validation, SHA-256 deduplication, and live tracking in `ml/models/phase22_collection_tracker.json`.
