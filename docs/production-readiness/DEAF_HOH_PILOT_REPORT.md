# HASTIVO — Deaf / Hard-of-Hearing Pilot Evaluation Report (Blocker 6)

**Gate Status:** `BLOCKED_EXTERNAL_DEPENDENCY`  
**Minimum Target:** `>= 5` adult Deaf/HoH primary ISL signers  
**Completed Participants:** `0`  
**Protocol:** [`ISL_PILOT_PROTOCOL.md`](file:///P:/Hastivo/docs/production-readiness/ISL_PILOT_PROTOCOL.md)

---

## 1. Methodology & Accessibility Protocol
- **Informed Consent:** Delivered in both written English/regional language and pre-recorded ISL video. Participants are explicitly informed that experimental ISL recognition/avatar features are not guaranteed to communicate accurately.
- **Usability & Communication Criteria:** Ease of use, camera setup, recognition clarity, output readability, avatar intelligibility (without and with subtitles), response latency, keyboard/screen-reader navigation, error recovery, and communication limitations.
- **Acceptance Thresholds:** Zero `S0` critical issues, Mean Avatar Intelligibility `>= 4.0 / 5.0`, Task Completion Rate `>= 85%`.

## 2. Privacy & Withdrawal Guarantees
- No raw video is stored unless separate opt-in `recordingConsent` is granted.
- No names, emails, or IP addresses are stored in `pilot_evaluations`.
- Participants may withdraw at any time via `DELETE /api/v1/pilot/evaluations/:sessionCode`.

## 3. Pilot Results & Limitations
- **Current Participant Count:** `0` (no fabricated participant records).
- **Scope Limitation:** Even after completing a 5-participant pilot, results represent initial usability validation and not proof of universal accessibility or pan-regional ISL linguistic coverage.
- **Outstanding Requirement:** Complete voluntary pilot sessions with `>= 5` Deaf/HoH participants, resolve any `S0`/`S1` defects, and record `testing/pilot_evaluation_evidence.json`.
