# HASTIVO — ISL Expert & Deaf/HoH Pilot Evaluation Protocol (Blocker 6)

**Status:** `BLOCKED_EXTERNAL_DEPENDENCY` (Protocol & Instrumentation Ready; Human Sessions Pending)  
**Document Version:** `1.0.0`

---

## 1. Study Objectives
1. Independently evaluate the linguistic accuracy of HASTIVO's ISL text-to-sign glossing, 3D avatar signing (manual + non-manual facial grammar), and sign-to-text recognition with qualified ISL interpreters and Deaf/Hard-of-Hearing (HoH) users.
2. Measure real-world comprehension, task completion, accessibility compliance (WCAG 2.2 AA), and failure modes under naturalistic lighting and camera conditions.
3. Gate full public production rollout on verified human-evaluation acceptance criteria.

## 2. Participant Eligibility & Recruitment
- **Qualified ISL Interpreter Cohort (n >= 2):** Certified ISL interpreters (RCI / ISLRTC recognized or equivalent national certification) with >= 3 years of professional interpreting experience.
- **Deaf / Hard-of-Hearing Pilot Cohort (n >= 5):** Adult (>= 18 years) primary ISL signers recruited through partner Deaf associations/universities with voluntary opt-in.
- **Exclusion Criteria:** Individuals under 18; no coerced participation.

## 3. Informed Consent, Privacy & Data Retention
- **Informed Consent:** Provided in both **written English/regional language** and **pre-recorded ISL video** prior to any session. Participants may withdraw at any time without penalty.
- **No Unnecessary PII:** Evaluation records use an opaque randomized `sessionCode` (e.g. `PILOT-XXXX`). Names, emails, phone numbers, and government IDs are **never** stored in `PilotEvaluation` database records.
- **Recording Permissions:** Video recording of signing is **opt-in** via separate checkbox (`recordingConsent: boolean`). Default is `false` (live-only evaluation without video storage).
- **Data Retention:** Anonymous evaluation telemetry and corrections are retained for 90 days post-pilot for defect rectification, then archived or purged on participant request.

## 4. Evaluation Scenarios
1. **Scenario A — Sign-to-Text Recognition (`/hastivo/sign-to-text`):**
   - 10 static fingerspelling signs (`A–Z`, `1–9`) + 10 continuous ISL sentences under standard indoor lighting.
   - Measure: Recognition accuracy, latency, false-positive rate during rest, error recovery.
2. **Scenario B — Text-to-Sign Avatar (`/hastivo/text-to-sign` & `/hastivo/avatar`):**
   - 10 everyday English/regional sentences translated to ISL gloss + 3D avatar playback (including `YN_QUESTION`, `WH_QUESTION`, `NEGATION`, `EMPHASIS`, `CONDITIONAL`).
   - Measure: Gloss grammaticality (SOV/TSOV), manual clarity, non-manual facial/head appropriateness, comprehension score (1–5).
3. **Scenario C — End-to-End Accessibility & Navigation:**
   - Keyboard-only navigation, screen-reader landmarks, reduced-motion mode, and camera permission recovery.

## 5. Linguistic, Translation & Intelligibility Criteria
- **Linguistic Accuracy (Interpreter Rating, 1–5):** Evaluates sign handshape, location, orientation, movement, and non-manual markers.
- **Translation Quality:** Tracks exact gloss/translation corrections submitted by the interpreter.
- **Avatar Intelligibility (Deaf/HoH Rating, 1–5):** Comprehension without English subtitles first, then with subtitles.
- **Acceptance Gate Thresholds:**
  - Zero `S0/Critical` safety or offensive-sign errors.
  - Mean Avatar Intelligibility >= `4.0 / 5.0`.
  - Mean Linguistic Accuracy >= `4.0 / 5.0`.
  - Task Completion Rate >= `85%`.

## 6. Issue Severity Classification
- **S0 (Critical):** Offensive/misleading sign output, privacy/consent breach, or complete crash.
- **S1 (High):** Incorrect grammatical polarity (e.g., affirmative rendered as negation), unreadable handshape, or unrecoverable camera failure.
- **S2 (Medium):** Suboptimal sign timing, minor non-manual mismatch, or confusing UI label.
- **S3 (Low):** Minor visual polish or non-blocking layout issue.

## 7. Execution & Rectification Loop
1. Conduct qualified ISL interpreter review -> log corrections via `POST /api/v1/pilot/evaluations`.
2. Conduct Deaf/HoH pilot sessions -> log comprehension, task completion, and error reports.
3. Triage and fix all S0/S1 defects.
4. Re-evaluate affected scenarios and attach signed, dated summary before closing Blocker 6.
