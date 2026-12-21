# HASTIVO — Repeatable ISL Sentence Data Collection Protocol (HST-001)

**Document Version:** `2.0.0`  
**Purpose:** Repeatable, ethically compliant protocol for acquiring genuine multi-signer Indian Sign Language (ISL) sentence recordings to expand `HST-001` beyond `ISL-CSLTR` (`682` deduplicated sequences across `99` classes).

---

## 1. Strict Dataset & Linguistic Rules
- **ISL Only:** Only genuine Indian Sign Language (ISL) recordings are permitted. ASL corpora (including `WLASL`) must **never** be used for ISL training or evaluation.
- **No Synthetic Fabrication:** Synthetic or artificially generated pose sequences must **never** be counted as genuine ISL recordings.
- **Provenance & Licensing:** Every dataset or recording batch must document ownership, license (e.g., `CC BY 4.0`, institutional research agreement), permitted commercial/non-commercial use, and redistribution restrictions.

## 2. Recording & Camera Specifications
| Parameter | Requirement |
|---|---|
| **Resolution** | Minimum `1280x720` (720p), recommended `1920x1080` (1080p) |
| **Frame Rate** | Constant `25 FPS` or `30 FPS` (no variable frame-rate drops) |
| **Camera Positioning** | Eye-level tripod, centered, framing from waist/hips to `15 cm` above head with full lateral arm-span clearance |
| **Lighting** | Diffuse front/three-quarter indoor lighting (`>= 300 lux`), avoiding strong backlighting or harsh hand shadows |
| **Background** | Solid, non-cluttered, matte background contrasting with signer skin tone and clothing (solid dark or neutral attire) |

## 3. Signer Diversity & Repetition Limits
- **Signer Cohort:** Minimum `15–20` fluent Deaf/HoH or certified ISL signers across varied ages, genders, handedness (left/right dominant), and regional ISL dialects.
- **Signer Coding:** Assign non-identifying participant codes (`SIGNER_001`, `SIGNER_002`, ...) — never store real names or PII in ML manifests.
- **Repetition Limits:** Maximum `3–5` repetitions per sentence per signer to prevent fatigue and near-duplicate memorization; separate repetitions across distinct recording blocks when possible.
- **Class Coverage:** Target minimum `25–30` independent samples per sentence class across `>= 10` distinct signers before training, prioritizing underrepresented classes in `ISL-CSLTR`.

## 4. Annotation, Quality Control & Deduplication
1. **Annotation Procedure:** Annotate sentence boundaries (`sentence_start_ms`, `sentence_end_ms`), ISL gloss sequence (`gloss_sequence`), English/regional translation, and non-manual markers (`YN_QUESTION`, `WH_QUESTION`, `NEGATION`, `EMPHASIS`, `CONDITIONAL`).
2. **Quality Control:** Reject clips with clipped hands, motion blur, `> 20%` missing MediaPipe hand detections, or wrong gloss execution.
3. **Deduplication:** Compute SHA-256 hashes for every raw video and `.npz` pose file (`ml/isl_pipeline/sentence_pipeline.py`); deduplicate **before** splitting.
4. **Signer-Independent Splitting:** Partition strictly by `signer_id` (`train` signers, `val` signers, `test` signers) with zero signer overlap across splits.

## 5. Consent & Data Retention
- Obtain written + ISL-video informed consent specifying ML training/evaluation scope, raw video retention vs. landmark-only retention, and withdrawal rights.
- Store consent records separately from anonymized `SIGNER_XXX` manifests.
- Honor deletion/withdrawal requests by removing raw video, `.npz` pose files, and manifest entries and regenerating SHA-256 manifests.
