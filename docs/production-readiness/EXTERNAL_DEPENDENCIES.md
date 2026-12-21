# HASTIVO — Remaining External Dependencies

These items cannot be fabricated or bypassed in code and require genuine external data, physical human interaction, or certified human participants:

1. **HST-001 — Additional Multi-Signer ISL Sentence Data:**
   - **Current State:** `ISL-CSLTR` has only `682` deduplicated sequences across `99` classes (~5.1 training samples/class) with `signer_id: UNSPECIFIED`.
   - **Required:** Acquire additional CC/licensed multi-signer ISL sentence corpora (with explicit signer IDs) to raise independent signer-disjoint test accuracy to `>= 0.70`.

2. **HST-009 — Live Human Browser Signing Verification:**
   - **Current State:** Browser camera enumeration, switching, disconnection handling, MediaPipe 2-hand wiring, and track release are implemented; physical Python OpenCV capture (`HP 5MP Camera`, `640x480`, `8.61 FPS`) was verified earlier.
   - **Required:** A human operator must execute [`WEBCAM_MANUAL_VALIDATION_CHECKLIST.md`](file:///P:/Hastivo/docs/production-readiness/WEBCAM_MANUAL_VALIDATION_CHECKLIST.md) on `/hastivo/sign-to-text` and `/guest/sign-to-text` and record `"humanSigningVerified": true` in `testing/webcam_browser_evidence.json`.

3. **HST-016 — Certified ISL Linguistic Validation & Mocap Approval:**
   - **Current State:** `99` genuine `ISL-CSLTR` pose trajectories are exported as `EXPERIMENTAL_POSE_TRAJECTORY`; `validatedMotionCount` remains `0`.
   - **Required:** Qualified ISL specialist review and approval of pose trajectories (or acquisition of certified ISL mocap) before promoting any asset to `VALIDATED_ISL_MOCAP`.

4. **Blocker 6 — Qualified ISL Interpreter & Deaf/HoH Pilot Execution:**
   - **Current State:** [`ISL_PILOT_PROTOCOL.md`](file:///P:/Hastivo/docs/production-readiness/ISL_PILOT_PROTOCOL.md), [`PilotEvaluation.js`](file:///P:/Hastivo/database/models/PilotEvaluation.js), and `/api/v1/pilot/evaluations` are implemented.
   - **Required:** Recruit `>= 2` qualified ISL interpreters and `>= 5` Deaf/HoH participants with informed consent, execute Scenarios A–C, resolve any `S0`/`S1` defects, and record `testing/pilot_evaluation_evidence.json`.
