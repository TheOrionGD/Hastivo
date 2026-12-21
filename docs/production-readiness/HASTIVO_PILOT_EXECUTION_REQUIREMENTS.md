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
