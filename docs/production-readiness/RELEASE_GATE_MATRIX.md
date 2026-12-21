# HASTIVO — Production Release Gate Matrix

**Verifier Script:** [`testing/production_release_gates.py`](file:///P:/Hastivo/testing/production_release_gates.py)  
**Verifier Tests:** [`testing/test_production_release_gates.py`](file:///P:/Hastivo/testing/test_production_release_gates.py) (`3/3` pytest passing)  
**Evaluated At:** `2026-12-19T16:30:48Z`  
**Automated Release Decision:** `NO-GO — RELEASE BLOCKED (CONDITIONAL GO FOR CONTROLLED STAGING)`

| Gate | Requirement | Automated Status | Verified Evidence |
|---|---|---|---|
| **HST-001** | Continuous ISL sentence recognition >= `0.70` independent test accuracy | `EXPERIMENTAL` | [`continuous_metadata.json`](file:///P:/Hastivo/images/app/models/continuous_metadata.json), [`continuous_bilstm.pt`](file:///P:/Hastivo/images/app/models/continuous_bilstm.pt), [`ISL_CSLTR_DATASET_QUALITY_REPORT.md`](file:///P:/Hastivo/docs/production-readiness/ISL_PILOT_PROTOCOL.md) |
| **HST-009** | Physical webcam browser test & real human signing verified | `BLOCKED_EXTERNAL_DEPENDENCY` | [`webcam_browser_evidence.json`](file:///P:/Hastivo/testing/webcam_browser_evidence.json) (`humanSigningVerified: false`; manual checklist in [`WEBCAM_MANUAL_VALIDATION_CHECKLIST.md`](file:///P:/Hastivo/docs/production-readiness/WEBCAM_MANUAL_VALIDATION_CHECKLIST.md)) |
| **HST-015** | CC-licensed facially rigged avatar integrated & WebGL verified | `PASS` | [`mpfb-cc0.glb`](file:///P:/Hastivo/client/public/models/mpfb-cc0.glb) (`CC0-1.0`, `66` unique morph targets, `43` mapped bones, `30` finger joints), [`LICENSES.md`](file:///P:/Hastivo/client/public/models/LICENSES.md), [`avatar_webgl_evidence.json`](file:///P:/Hastivo/testing/avatar_webgl_evidence.json) |
| **HST-016** | Provenance-backed ISL motion assets validated by ISL specialist | `BLOCKED_EXTERNAL_DEPENDENCY` | `validatedMotionCount: 0`; `99` `EXPERIMENTAL_POSE_TRAJECTORY` assets exported in [`isl_experimental_trajectories.json`](file:///P:/Hastivo/client/public/data/isl_experimental_trajectories.json) |
| **Blocker 6** | Qualified ISL interpreter (`>=2`) & Deaf/HoH pilot (`>=5`) completed | `BLOCKED_EXTERNAL_DEPENDENCY` | [`ISL_PILOT_PROTOCOL.md`](file:///P:/Hastivo/docs/production-readiness/ISL_PILOT_PROTOCOL.md), [`PilotEvaluation.js`](file:///P:/Hastivo/database/models/PilotEvaluation.js), `POST /api/v1/pilot/evaluations` |
| **HST-017** | Zero production high/critical npm vulnerabilities | `PASS` | [`security_audit_evidence.json`](file:///P:/Hastivo/testing/security_audit_evidence.json) (`serverHighCritical: 0`, `clientHighCritical: 0`) |
