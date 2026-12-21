# HASTIVO — Qualified ISL Expert Validation Report (Blocker 6)

**Gate Status:** `BLOCKED_EXTERNAL_DEPENDENCY`  
**Minimum Target:** `>= 2` qualified ISL interpreters / specialists  
**Completed Experts:** `0`  
**Protocol:** [`ISL_PILOT_PROTOCOL.md`](file:///P:/Hastivo/docs/production-readiness/ISL_PILOT_PROTOCOL.md)  
**Backend Instrumentation:** `POST /api/v1/pilot/evaluations`, `GET /api/v1/pilot/evaluations/summary` (admin-restricted), `DELETE /api/v1/pilot/evaluations/:sessionCode` (withdrawal)

---

## 1. Methodology & Evaluation Scope
Qualified ISL interpreters (RCI / ISLRTC recognized or equivalent, `>= 3` years experience) are tasked with evaluating:
- Linguistic correctness, sentence meaning preservation, and ISL SOV/TSOV word order.
- Gloss mapping and fingerspelling behavior.
- Non-manual signals and facial grammar presets (`YN_QUESTION`, `WH_QUESTION`, `NEGATION`, `EMPHASIS`, `CONDITIONAL`).
- Sign-to-text recognition errors and text-to-sign semantic fidelity.
- Avatar motion correctness across the `99` `EXPERIMENTAL_POSE_TRAJECTORY` assets (`HST-016`).

## 2. Privacy, Consent & Access Control Hardening (Phase 2)
- **Zero PII:** [`PilotEvaluation.js`](file:///P:/Hastivo/database/models/PilotEvaluation.js) stores only opaque `sessionCode` identifiers, requires `consentConfirmed === true`, and enforces a **90-day TTL retention index** (`createdAt`, `expireAfterSeconds: 7776000`).
- **Restricted Summary Access:** `GET /api/v1/pilot/evaluations/summary` requires authenticated `admin` role (`HTTP 403` otherwise).
- **Withdrawal Support:** `DELETE /api/v1/pilot/evaluations/:sessionCode` enables immediate participant data deletion upon withdrawal confirmation.

## 3. Evaluation Results & Limitations
- **Current Expert Count:** `0` (no fabricated evaluations).
- **Outstanding Requirement:** Recruit `>= 2` qualified ISL specialists with informed consent, record all agreements, disagreements, and corrections in `PilotEvaluation`, and publish the signed expert findings here before release.
