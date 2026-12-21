# HASTIVO — ISL Recording Requirements

**Document Version:** `1.0.0`  
**Pipeline Target:** `ml/isl_pipeline/phase23_data_acquisition.py`  

---

## 1. Dataset & Signer Targets
- **Sentence Classes:** `99` continuous ISL sentence classes (defined in `ml/models/phase23_collection_tracker.json`).
- **Minimum Valid Sequences per Class:** `25` (`2,475` total across 99 classes).
- **Current Verified Baseline:** `682` deduplicated ISL-CSLTR sequences (`0` documented per-sequence signers).
- **Remaining Minimum Acquisition:** `1,793` genuine continuous ISL sequences.
- **Minimum Distinct Documented Signers:** `>= 10` consenting adult signers (`>= 18` years), distributed across train/validation/test splits with **zero signer overlap**.

## 2. Technical Video & Feature Specifications
Derived from the HASTIVO MediaPipe/PyTorch feature pipeline (`images/app/`, `ml/isl_pipeline/`):
- **Format:** `.mp4` (H.264), `.avi`, or `.mov`.
- **Resolution:** Minimum `720p` (`1280x720`) recommended; `480p` minimum.
- **Frame Rate:** `25–30 fps` constant frame rate.
- **Framing:** Waist-up, centered, full arm span and head visible throughout the entire sentence.
- **Lighting & Background:** Even front lighting, no harsh backlighting, plain uncluttered background contrasting with skin tone and clothing.
- **Landmark Feature Format:** Extracted 126-dimensional hand-landmark representation (`21` landmarks × `3` coordinates × `2` hands) stored in `.npz` format, with no `NaN` or `Inf` values, preserving temporal order.

## 3. Metadata, Provenance & Consent Schema
Every imported recording must pass `validate_phase23_record()` in `ml/isl_pipeline/phase23_data_acquisition.py`:
- `sequence_id`: Unique string identifier.
- `class_label`: Exact match to one of the 99 valid vocabulary classes.
- `signer_id`: Documented pseudonymous signer ID (e.g., `SIGNER_001`; never `UNSPECIFIED`).
- `session_id`: Documented recording session ID (e.g., `SESS_2026_001`).
- `recording_ref` / `video_sha256`: Traceable source reference and SHA-256 hash for duplicate prevention.
- `pose_path`: Valid path to extracted `.npz` landmark file.
- `consent_status`: Must be `GRANTED`, `VERIFIED`, or `SIGNED`.
- `provenance`: Dictionary containing `source` (e.g., `{"source": "HASTIVO_CONSENTED_RECORDING"}`).

## 4. Naming Convention & Duplicate Prevention
- **File Naming:** `<signer_id>_<session_id>_class<class_id>_take<N>.mp4` and corresponding `.npz`.
- **Duplicate Prevention:** SHA-256 hash of each video (`video_sha256`) is checked against all existing records in `approved_annotations.jsonl`; duplicates are automatically rejected.

## 5. Quality Control & Rejection Criteria
Recordings are **rejected** if any of the following occur:
- Missing or invalid `signer_id`, `session_id`, `consent_status`, or `provenance`.
- `class_label` not in the 99-class vocabulary.
- Duplicate `video_sha256` hash.
- Empty sequence, corrupted `.npz`, wrong feature dimension (not 126-D), or `NaN`/`Inf` values.
- Hands clipped out of frame, severe motion blur, or artificial word-by-word pauses.

## 6. Import Procedure
1. Extract 126-D landmarks to `.npz` using the existing pipeline.
2. Validate and import each approved recording via `import_approved_recording(rec, valid_vocab)` in `ml/isl_pipeline/phase23_data_acquisition.py`.
3. Rebuild `ml/models/phase23_collection_tracker.json` and `ml/models/phase23_dataset_manifest.json` by running:
   ```powershell
   python ml/isl_pipeline/phase23_data_acquisition.py
   ```
