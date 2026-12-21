# HASTIVO — Phase 2.3 Genuine ISL Data Acquisition Report

**Generated At:** 2026-12-20T06:20:53Z  
**Status:** `BLOCKED — ADDITIONAL GENUINE HUMAN SIGNER RECORDINGS & LICENSING REQUIRED`  
**Retraining Authorized:** `false` | **Offline Accuracy Gate:** `70.00%` (unchanged)

---

## 1. Acquisition Size & Verified Corpus Summary
- **Primary Corpus:** `ISL-CSLTR` (`CC BY 4.0`)
- **Archive Size:** `8,905,822,924` bytes (**`8.2942 GiB`**)
- **Genuine Continuous Sequences:** `682` (`512` train / `85` validation / `85` test) across `99` sentence classes
- **Documented Signer IDs:** `0` (`UNSPECIFIED_IN_CORPUS`; isolated from signer-independent evaluation)
- **Newly Acquired Genuine Sequences:** `0`

## 2. Open-Source Dataset Licensing & Exclusion Audit
- **AI4Bharat INCLUDE:** Isolated word-level (`MIT` / `CC BY 4.0`); excluded from continuous sentence counts.
- **iSign:** Excluded due to licensing/redistribution constraints (`iSignExcluded: true`).
- **ISH News & FDMSE ISL:** Pending corresponding-author / institutional approval (`ACCESS_REQUEST_REQUIRED`).

## 3. Class-Wise Target & Remaining Shortages
- **Target:** `25–30` genuine sequences per class (`2,475` minimum / `2,970` preferred) across `>=10` distinct documented signers.
- **Remaining Shortage:** **`1,793`** genuine sequences for 25/class (`2,288` for 30/class).

## 4. Implemented Phase 2.3 Integration & Artifacts
- `ml/isl_pipeline/phase23_data_acquisition.py`: Integrates `phase21_data_acquisition.py` and `phase22_provenance_and_collection.py`, enforces `session_id`, `consent_status`, `provenance`, duplicate SHA-256 rejection, and strictly signer-disjoint splitting with legacy unspecified-signer isolation.
- `ml/models/phase23_collection_tracker.json` & `ml/models/phase23_dataset_manifest.json`: Generated and synchronized.
- `ml/tests/test_phase23_data_acquisition.py`: Automated tests for valid imports, invalid annotations, duplicate recordings, missing signer IDs, missing consent, invalid provenance, and signer-disjoint splits.
