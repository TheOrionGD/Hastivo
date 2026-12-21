# HASTIVO — Master Production Readiness & Operational Package

**Repository:** `P:\Hastivo`  
**Release Gate Status:** `NO-GO` (`production_approved: false`)  

## Table of Contents
- 1. Final Go Readiness Summary (`HASTIVO_FINAL_GO_READINESS.md`)
- 2. ISL Data Collection Video Script (`ISL_DATA_COLLECTION_VIDEO_SCRIPT.md`)
- 3. ISL Recording Requirements (`ISL_RECORDING_REQUIREMENTS.md`)
- 4. ISL Recording Session Checklist (`ISL_RECORDING_SESSION_CHECKLIST.md`)
- 5. ISL Participant Consent & Privacy Requirements (`ISL_PARTICIPANT_CONSENT_REQUIREMENTS.md`)
- 6. ISL Sentence Recording Catalog (99 Classes) (`ISL_SENTENCE_RECORDING_CATALOG.md`)
- 7. ISL Specialist Review Requirements (HST-016) (`ISL_SPECIALIST_REVIEW_REQUIREMENTS.md`)
- 8. ISL Specialist Review Report (HST-016) (`HASTIVO_ISL_SPECIALIST_REVIEW_REPORT.md`)
- 9. Deaf/HoH Pilot Execution Requirements (Blocker 6) (`HASTIVO_PILOT_EXECUTION_REQUIREMENTS.md`)
- 10. Deaf/HoH Pilot Session Script (Blocker 6) (`HASTIVO_PILOT_SESSION_SCRIPT.md`)
- 11. Deaf/HoH Pilot Feedback Form (Blocker 6) (`HASTIVO_PILOT_FEEDBACK_FORM.md`)
- 12. Deaf/HoH Human Pilot Report (Blocker 6) (`HASTIVO_DEAF_HOH_PILOT_REPORT.md`)

---

# HASTIVO — Final Go Readiness Summary

**Evaluation Timestamp:** 2026-12-20T06:41:00Z  
**Authoritative Evaluator:** `python testing/production_release_gates.py`  
**Final Release Decision:** **`NO-GO — RELEASE BLOCKED`** (`production_approved: false`)

---

## 1. System & Software Status
All software-side pipelines, tests, security checks, and builds are complete and passing:
- `python -m pytest ml/tests testing/test_production_release_gates.py -q`: **24 passed**
- `python -m pytest images/tests -q`: **9 passed**
- `npm --prefix client test -- --run`: **8 test files, 35 passed**
- `node -c server/server.js`: **exit 0**
- `npm run build:frontend`: **built cleanly**
- `HST-015` (3D Avatar): **PASS** (`66` morph targets, `CC0-1.0`)
- `HST-017` (Security Audit): **PASS** (`serverHighCritical: 0`, `clientHighCritical: 0`)

## 2. Dataset & Model Status
- **Integrated Continuous Data:** `682` deduplicated ISL-CSLTR sequences across `99` classes (`0` documented per-sequence signers). No additional unimported continuous sentence datasets exist in the repository (`ish_news` and `fdmse_isl` are `ACCESS_REQUEST_REQUIRED`; `include` and `isl_fingerspelling` are isolated-word/fingerspelling).
- **Model Metrics (`images/app/models/continuous_metadata.json`):** `test_accuracy: 0.4471` (`44.71%` Top-1, `65.88%` Top-5, `0.3433` Macro F1, `signer_independent: false`).

## 3. Remaining External Blockers
1. **HST-001 (Data & Retraining):** Acquire `>= 1,793` genuine continuous ISL sequences across `>= 10` documented consenting signers (`>= 25`/class), then retrain to `>= 70.00%` Top-1 on a signer-disjoint test set.
2. **HST-009 (Webcam Validation):** Locked until HST-001 passes `>= 70.00%`; requires live human signing in a real browser.
3. **HST-016 (Specialist Review):** Requires qualified ISL specialists to review and approve all `99` motion assets.
4. **Blocker 6 (Deaf/HoH Pilot):** Requires `>= 5` Deaf/HoH participants and `>= 2` qualified ISL interpreters.

---

# HASTIVO — ISL Data Collection Participant & Demonstration Video Script

**Document Status:** `DRAFT_FOR_OPERATIONAL_USE` (Pending ISL Specialist Review)  
**Target Audience:** Prospective Deaf/Hard-of-Hearing and fluent ISL signers participating in HASTIVO continuous sentence data collection.  
**Estimated Duration:** 4 minutes 30 seconds  

> [!NOTE]
> This script is an operational guide for participant recruitment and recording sessions. It has **not** yet been reviewed or approved by a qualified ISL specialist.

---

## Scene-by-Scene Breakdown

### Scene 1: Introduction to HASTIVO (0:00 – 0:35)
- **Camera Direction:** Medium shot of presenter (or ISL interpreter + voiceover with English/regional subtitles) in a well-lit, neutral room.
- **On-Screen Text:** `HASTIVO — Building Accessible Indian Sign Language Recognition`
- **Narration:**
  > "Welcome to HASTIVO. HASTIVO is an accessibility platform designed to bridge communication between Indian Sign Language (ISL) signers and non-signers through real-time sign-to-text recognition and 3D avatar signing. To make this technology accurate, respectful, and reliable for everyday conversations, we need genuine continuous ISL sentence recordings from fluent signers like you."

### Scene 2: Why Genuine Continuous Signing Matters (0:35 – 1:10)
- **Camera Direction:** Split screen showing (left) isolated single-word signing vs. (right) natural continuous sentence signing.
- **On-Screen Text:** `Natural Continuous Sentences — Not Isolated Words`
- **Narration:**
  > "Real conversations don't happen one isolated word at a time. In continuous ISL, signs flow naturally together with facial expressions, head movements, and transitions. Our recognition model learns from full, natural sentences—not artificial pauses between words. You can participate if you are 18 or older, fluent in ISL, and comfortable signing everyday sentences on camera."

### Scene 3: Camera Framing, Lighting & Background Setup (1:10 – 2:05)
- **Camera Direction:** Wide-to-medium shot demonstrating proper framing: waist-up, centered, with headroom above the head and space on both sides for extended arm/hand movements.
- **On-Screen Text:**
  - `Framing: Waist-up, centered, full arm span visible`
  - `Lighting: Even front lighting, no harsh backlight`
  - `Background: Plain, uncluttered, contrasting with clothing`
- **Narration:**
  > "Before recording, set up your space:
  > 1. **Framing:** Position the camera at eye level, showing you from the waist up with plenty of room above your head and to both sides so your hands never leave the frame.
  > 2. **Lighting:** Face a window or soft front light. Avoid bright windows or lights behind you.
  > 3. **Background & Clothing:** Use a plain, uncluttered background and wear solid-colored clothing that contrasts with your skin tone so our hand-landmark tracker can see every finger clearly."

### Scene 4: How to Perform a Sentence & Repeated Takes (2:05 – 3:05)
- **Camera Direction:** Close-up/medium demonstration of a signer starting in a relaxed neutral rest pose, signing a full ISL sentence smoothly, and returning to rest pose.
- **On-Screen Text:**
  - `1. Start in neutral rest pose (hands relaxed)`
  - `2. Sign the full sentence naturally without artificial pauses`
  - `3. Return to rest pose for 1 second`
- **Narration:**
  > "For each sentence prompt:
  > - Begin with your hands relaxed in a neutral rest position for 1 second.
  > - Sign the complete sentence at your normal, natural conversational pace. Avoid stopping or holding awkwardly between signs.
  > - Include natural facial expressions and non-manual markers where appropriate.
  > - Return your hands to the rest position for 1 second before ending.
  > - If we ask for repeated takes, perform each take naturally—slight natural variations help the model generalize."

### Scene 5: Privacy, Consent & Submission (3:05 – 4:00)
- **Camera Direction:** Graphic overlay showing pseudonymous ID (`SIGNER_XXXX`) and 126-dimensional hand-landmark skeleton overlay.
- **On-Screen Text:**
  - `Informed Consent Required Before Recording`
  - `Pseudonymous IDs Only — No Public PII`
  - `Right to Withdraw at Any Time`
- **Narration:**
  > "Your privacy and agency come first. Before any recording begins, you will review and sign an informed consent form—available in both written text and ISL video. Your recordings are linked only to a pseudonymous signer ID, never your name or personal contact details in public datasets. Our pipeline extracts 126-dimensional hand-landmark coordinates from the video for model training. You may pause, skip any sentence, or withdraw your consent and request deletion at any time."

### Scene 6: Closing & Checklist (4:00 – 4:30)
- **Camera Direction:** Presenter with on-screen summary checklist.
- **On-Screen Text:**
  - `✓ Consent Signed`
  - `✓ Waist-Up Framing & Front Lighting`
  - `✓ Both Hands Clearly Visible`
  - `✓ Natural Continuous Pace`
- **Narration:**
  > "Thank you for helping build accessible ISL technology with HASTIVO. When you're ready, your session coordinator will guide you through the consent form and your first sentence prompt."

---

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

---

# HASTIVO — ISL Recording Session Checklist

Use this checklist for every live or remote genuine ISL recording session.

## 1. Pre-Session Setup
- [ ] Verify participant is `>= 18` years old and fluent in ISL.
- [ ] Assign pseudonymous `signer_id` (e.g., `SIGNER_001`) and `session_id` (e.g., `SESS_2026_001`).
- [ ] Confirm target sentence prompts from `ISL_SENTENCE_RECORDING_CATALOG.md` (prioritize lowest-count classes).

## 2. Informed Consent
- [ ] Present written + ISL video informed consent (`ISL_PARTICIPANT_CONSENT_REQUIREMENTS.md`).
- [ ] Confirm participant understands landmark extraction, pseudonymous storage, and right to withdraw.
- [ ] Record `consent_status = "GRANTED"` in session log (store signed consent securely offline/encrypted, separate from public manifests).

## 3. Camera, Framing & Environment
- [ ] Camera at eye level, `>= 720p`, `25–30 fps`.
- [ ] Waist-up framing with headroom and full lateral arm-span clearance.
- [ ] Even front lighting; no window/bright light behind signer.
- [ ] Plain background contrasting with clothing and skin tone.

## 4. Recording Execution
- [ ] Test 1 sample take and verify both hands remain in frame.
- [ ] Instruct signer: 1s neutral rest pose -> natural continuous sentence -> 1s neutral rest pose.
- [ ] Record required takes per sentence; re-record if hands leave frame or major hesitation occurs.

## 5. Quality Control, Backup & Import
- [ ] Verify video playback (no corruption, no dropped frames).
- [ ] Compute `video_sha256` and extract 126-D `.npz` landmarks.
- [ ] Verify `.npz` shape `(T, 126)` with no `NaN`/`Inf`.
- [ ] Import via `import_approved_recording()` in `ml/isl_pipeline/phase23_data_acquisition.py`.
- [ ] Run `python ml/isl_pipeline/phase23_data_acquisition.py` to update tracker and manifest.

---

# HASTIVO — ISL Participant Consent & Privacy Requirements

**Document Status:** `TEMPLATE_PENDING_INSTITUTIONAL_APPROVAL`  

> [!IMPORTANT]
> This document defines the required consent and privacy structure. It does **not** constitute legal advice or institutional ethics board (IRB) approval.

---

## 1. Purpose of Collection
Recordings are collected to train, validate, and evaluate HASTIVO's continuous Indian Sign Language (ISL) recognition models so the platform can accurately translate natural ISL sentences into text.

## 2. Data Types Collected
- **Video Recordings:** Continuous ISL sentence performances (`.mp4`/`.avi`/`.mov`).
- **Extracted Landmarks:** 126-dimensional hand-landmark coordinate sequences (`.npz`).
- **Pseudonymous Metadata:** `signer_id`, `session_id`, `class_label`, `consent_status`, and `provenance`.
- **Excluded from Public Manifests:** Names, emails, phone numbers, government IDs, and raw facial PII are **never** stored in `phase23_dataset_manifest.json` or application logs.

## 3. Storage, Retention & Access Controls
- Raw consent forms are stored separately from ML training manifests with restricted access.
- Public/internal ML manifests reference only pseudonymous `signer_id` and `session_id`.
- Raw videos are retained only as needed for landmark extraction, quality verification, and authorized audit, or purged upon participant withdrawal.

## 4. Intended Model-Training Use & Sharing Restrictions
- Data is used strictly for HASTIVO ISL recognition research, training, and evaluation.
- Redistribution of raw participant videos to third parties is prohibited unless explicitly authorized in writing by the participant.

## 5. Participant Rights & Withdrawal Procedure
- Participation is **100% voluntary**.
- Participants may skip any sentence or stop the session at any time without penalty.
- Participants may withdraw consent at any time by contacting the study coordinator with their `signer_id` / `session_id` to have their recordings and derived landmarks removed from future training datasets.

## 6. Contact & Responsible Institution (Placeholders)
- **Principal Investigator / Coordinator:** `[NAME / ROLE PLACEHOLDER]`
- **Institution / Organization:** `[INSTITUTION NAME PLACEHOLDER]`
- **Contact Email / Phone:** `[CONTACT PLACEHOLDER]`
- **Ethics / IRB Reference:** `[APPROVAL ID PLACEHOLDER]`

---

# HASTIVO — ISL Sentence Recording Catalog (99 Classes)

Generated directly from `ml/models/phase23_collection_tracker.json` (`all_classes`).
- **Total Classes:** 99
- **Total Existing Verified Sequences:** 682
- **Total Remaining Shortage (25/class):** 1793

| Class ID | Sentence Label | Required (25) | Current Verified | Remaining Shortage | Annotation Status | Specialist Review | Recording Status |
|---:|---|---:|---:|---:|---|---|---|
| 0 | He is going into the room | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 1 | This place is beautiful | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 2 | are you free today | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 3 | are you hiding something | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 4 | bring water for me | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 5 | can i help you | 25 | 8 | 17 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 6 | can you repeat that please | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 7 | comb your hair | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 8 | congratulations | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 9 | could you please talk slower | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 10 | do me a favour | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 11 | do not abuse him | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 12 | do not be stubborn | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 13 | do not hurt me | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 14 | do not make me angry | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 15 | do not take it to the heart | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 16 | do not worry | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 17 | do you need something | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 18 | go and sleep | 25 | 8 | 17 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 19 | had your food | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 20 | he came by train | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 21 | he is on the way | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 22 | he she is my friend | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 23 | he would be coming today | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 24 | help me | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 25 | hi how are you | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 26 | how are things | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 27 | how can i help you | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 28 | how can i trust you | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 29 | how dare you | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 30 | how old are you | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 31 | i am (age) | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 32 | i am afraid of that | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 33 | i am crying | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 34 | i am feeling bored | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 35 | i am feeling cold | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 36 | i am fine. thank you sir | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 37 | i am hungry | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 38 | i am in dilemma what to do | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 39 | i am not really sure | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 40 | i am really grateful | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 41 | i am sitting in the class | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 42 | i am so sorry to hear that | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 43 | i am suffering from fever | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 44 | i am tired | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 45 | i am very happy | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 46 | i can not help you there | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 47 | i do not agree | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 48 | i do not like it | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 49 | i do not mean it | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 50 | i enjoyed a lot | 25 | 8 | 17 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 51 | i got hurt | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 52 | i like you i love you | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 53 | i need water | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 54 | i promise | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 55 | i really appreciate it | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 56 | i somehow got to know about it | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 57 | i was stopped by some one | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 58 | it does not make any difference to me | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 59 | it was nice chatting with you | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 60 | let him take time | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 61 | my name is xxxxxxxx | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 62 | nice to meet you | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 63 | now onwards he will never hurt you | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 64 | pour some more water into the glass | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 65 | prepare the bed | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 66 | serve the food | 25 | 9 | 16 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 67 | shall we go outside | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 68 | speak softly | 25 | 8 | 17 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 69 | take care of yourself | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 70 | tell me truth | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 71 | thank you so much | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 72 | that is so kind of you | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 73 | try to understand | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 74 | turn on light turn off light | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 75 | we are all with you | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 76 | wear the shirt | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 77 | what are you doing | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 78 | what did you tell him | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 79 | what do you do | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 80 | what do you think | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 81 | what do you want to become | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 82 | what happened | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 83 | what have you planned for your career | 25 | 2 | 23 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 84 | what is your phone number | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 85 | what you want | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 86 | when will the train leave | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 87 | where are you from | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 88 | which collegeschool are you from | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 89 | who are you | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 90 | why are you angry | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 91 | why are you crying | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 92 | why are you disappointed | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 93 | you are bad | 25 | 8 | 17 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 94 | you are good | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 95 | you are welcome | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 96 | you can do it | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 97 | you do anything, i do not care | 25 | 6 | 19 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |
| 98 | you need a medicine, take this one | 25 | 7 | 18 | NEEDS_GENUINE_DATA | PENDING_SPECIALIST_REVIEW | NEEDS_GENUINE_DATA |

---

# HASTIVO — ISL Specialist Review Requirements (HST-016)

**Gate:** `HST-016`  
**Target Assets:** `99` ISL motion assets (`client/public/data/isl_experimental_trajectories.json`)  
**Current Status:** `BLOCKED_EXTERNAL_DEPENDENCY` (`validatedMotionCount: 0` / `99`)

---

## 1. Reviewer Qualification Requirements
- Certified ISL specialist / interpreter (RCI / ISLRTC recognized or equivalent national certification) with `>= 3` years of professional ISL experience.
- Reviewer qualification reference must be recorded in the review log (no invented identities).

## 2. Review Scope & Checklists
For each of the `99` motion assets:
- **Linguistic Accuracy Checklist:**
  - [ ] Handshape matches target ISL gloss/sentence.
  - [ ] Location & palm orientation are accurate.
  - [ ] Non-manual markers (facial expression, head tilt/nod) match sentence polarity/type.
- **Motion Accuracy Checklist:**
  - [ ] Smooth, natural temporal transitions without clipping or joint artifacts.
  - [ ] Clear start/end rest pose.

## 3. Review Template Fields
Each asset review record must capture:
- `asset_id` / `class_id` / `class_label`
- `asset_version_or_hash`
- `review_status` (`PENDING` | `APPROVED` | `CHANGES_REQUESTED`)
- `specialist_ref` (pseudonymous or institutional reference)
- `qualification_verified` (`true` | `false`)
- `linguistic_accuracy_decision` (`PASS` | `FAIL`)
- `motion_accuracy_decision` (`PASS` | `FAIL`)
- `corrections_requested` (text)
- `final_approval_status` (`APPROVED` | `REJECTED` | `PENDING`)

---

# HASTIVO — ISL Specialist Review Report (HST-016)

**Gate:** `HST-016`  
**Status:** `BLOCKED_EXTERNAL_DEPENDENCY`  
**Validated Motion Assets:** `0 / 99`  
**Experimental Trajectory Assets:** `99` (`client/public/data/isl_experimental_trajectories.json`)  

---

## 1. Summary
All `99` ISL motion assets are inventoried and ready for specialist review. Zero (`0`) assets have been reviewed or approved by a qualified human ISL specialist. No unreviewed assets have been marked as approved.

## 2. Next Action Required
1. Assign `>= 1` qualified ISL specialist meeting `ISL_SPECIALIST_REVIEW_REQUIREMENTS.md`.
2. Complete linguistic and motion accuracy reviews for all `99` assets.
3. Record verified decisions and update `HST-016` evidence.

---

# HASTIVO — Deaf/HoH Pilot Execution Requirements (Blocker 6)

**Gate:** `Blocker 6`  
**Protocol Reference:** `docs/production-readiness/ISL_PILOT_PROTOCOL.md`  
**Current Status:** `BLOCKED_EXTERNAL_DEPENDENCY` (`0/5` Deaf/HoH participants, `0/2` qualified ISL interpreters)

---

## 1. Minimum Cohort Requirements
- **Deaf / Hard-of-Hearing Participants:** `>= 5` adults (`>= 18` years), primary ISL signers.
- **Qualified ISL Interpreters:** `>= 2` certified interpreters (`>= 3` years experience).

## 2. Acceptance Criteria (from `ISL_PILOT_PROTOCOL.md`)
- Zero `S0/Critical` safety or offensive-sign errors.
- Mean Avatar Intelligibility `>= 4.0 / 5.0`.
- Mean Linguistic Accuracy `>= 4.0 / 5.0`.
- Task Completion Rate `>= 85%`.

## 3. Privacy & Consent
- Informed consent in written English/regional language and pre-recorded ISL video.
- Pseudonymous `sessionCode` (e.g., `PILOT-XXXX`) only; no PII in `PilotEvaluation` records.
- Video recording is opt-in (`recordingConsent: boolean`, default `false`).

---

# HASTIVO — Deaf/HoH Pilot Session Script (Blocker 6)

1. **Participant Introduction:** Welcome participant, explain HASTIVO's purpose, and introduce the ISL interpreter.
2. **Consent Confirmation:** Present written + ISL video consent; confirm voluntary participation, opt-in recording preference, and right to withdraw.
3. **Application Demonstration:** Briefly demonstrate `/hastivo/sign-to-text`, `/hastivo/text-to-sign`, and `/hastivo/avatar`.
4. **Camera Setup:** Verify camera permission, waist-up framing, and front lighting.
5. **Test Tasks (Scenario A — Sign-to-Text):** Perform 10 static fingerspelling signs and 10 continuous ISL sentences; record recognition outcomes and error recovery.
6. **Avatar Tasks (Scenario B — Text-to-Sign):** View 10 everyday sentences on the 3D avatar; rate comprehension (1–5) without subtitles, then with subtitles.
7. **Accessibility & Navigation (Scenario C):** Test keyboard-only navigation, reduced-motion mode, and camera permission recovery.
8. **Feedback & Conclusion:** Complete `HASTIVO_PILOT_FEEDBACK_FORM.md`, log session via `POST /api/v1/pilot/evaluations`, and thank participant.

---

# HASTIVO — Deaf/HoH Pilot Feedback Form

- **Session Code (Pseudonymous):** `PILOT-____`
- **Participant Role:** `[ ] Deaf/HoH Participant` `[ ] Qualified ISL Interpreter`
- **Consent Confirmed:** `[ ] Yes`

| Metric | Rating (1 = Poor, 5 = Excellent) | Notes |
|---|---|---|
| Ease of Use | `1  2  3  4  5` | |
| Signing Comfort | `1  2  3  4  5` | |
| Recognition Accuracy (Experienced) | `1  2  3  4  5` | |
| Avatar Intelligibility (No Subtitles) | `1  2  3  4  5` | |
| Interface Clarity & Accessibility | `1  2  3  4  5` | |
| Response Time | `1  2  3  4  5` | |

- **Errors Encountered:** `________________________________________________`
- **Suggested Improvements:** `___________________________________________`

---

# HASTIVO — Deaf/HoH Human Pilot Report (Blocker 6)

**Gate:** `Blocker 6`  
**Status:** `BLOCKED_EXTERNAL_DEPENDENCY`  
**Completed Sessions:** `0 / 5` Deaf/HoH participants, `0 / 2` qualified ISL interpreters  

---

## 1. Summary
The pilot protocol (`ISL_PILOT_PROTOCOL.md`), execution requirements, session script, and feedback form are complete. Zero (`0`) human pilot sessions have been conducted. No participant responses or approvals have been fabricated.

## 2. Next Action Required
1. Recruit `>= 5` Deaf/HoH participants and `>= 2` qualified ISL interpreters.
2. Execute `HASTIVO_PILOT_SESSION_SCRIPT.md` and log results via `POST /api/v1/pilot/evaluations`.
3. Triage and resolve any `S0`/`S1` defects before closing Blocker 6.

---
