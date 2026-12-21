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
