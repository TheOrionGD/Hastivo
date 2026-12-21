# HASTIVO — Phase 2 Execution Plan

**Repository:** `P:\Hastivo` (branch `theoriongd`)  
**Phase:** Phase 2 — Final Production Readiness & Release Validation  
**Baseline Starting Point:** Phase 1 verified implementation (`HASTIVO_MASTER_AUDIT.md`, `docs/production-readiness/BASELINE.md`)

---

## 1. Phase 2 Objectives & Workstreams

| Workstream | Gate | Phase 2 Engineering & Validation Scope |
|---|---|---|
| **1. Continuous ISL Sentence Recognition** | `HST-001` | Generate SHA-256 deduplicated manifests (`train.jsonl`, `validation.jsonl`, `test.jsonl`), document `signer_id` limitation, run controlled architecture experiments (`BiLSTM`, `TCN+Attn`, `Transformer` on `126d` and `195d`), harden `ContinuousSignRecognizer` & `/api/v1/vision/continuous-sequence`, and evaluate honestly against the `>= 0.70` signer-independent threshold. |
| **2. Physical Webcam Human Validation** | `HST-009` | Verify browser camera lifecycle (`useHandLandmarker.js`, `SignToTextStudioPage.jsx`, `GuestSignToTextPage.jsx`), run automated Chromium WebRTC checks, and document physical human signing dependency (`WEBCAM_MANUAL_VALIDATION_CHECKLIST.md`). |
| **3. Avatar Facial Rigging Regression** | `HST-015` | Regression-test `mpfb-cc0.glb` (`66` morph targets), `facialController.js` presets, `AvatarScene.jsx`, and `LICENSES.md` via Vitest + Playwright WebGL. |
| **4. Genuine ISL Motion Validation** | `HST-016` | Preserve 4-way motion classification, prepare specialist review documentation for the `99` `EXPERIMENTAL_POSE_TRAJECTORY` assets, and enforce `validatedMotionCount = 0` until certified ISL specialist sign-off. |
| **5. Expert & Deaf/HoH Pilot** | `Blocker 6` | Harden `/api/v1/pilot/evaluations` privacy/access control (admin-gated summary, participant withdrawal `DELETE` endpoint, 90-day TTL retention) and document external recruitment dependency (`>= 2` interpreters, `>= 5` Deaf/HoH participants). |
| **6. Cross-App Hardening & Verification** | `HST-017` + All | Re-run `client` Vitest + build, `server`/`services`/`testing` Node suites, `models`/`images`/`ml` Pytest suites, Playwright E2E, `npm audit`, and `testing/production_release_gates.py`. |

## 2. Release Decision Rule
- **GO** only if all 6 mandatory gates (`HST-001`, `HST-009`, `HST-015`, `HST-016`, `Blocker 6`, `HST-017`) achieve `PASS` with independently verifiable evidence.
- **NO-GO** if any mandatory gate remains `EXPERIMENTAL`, `BLOCKED_EXTERNAL_DEPENDENCY`, `FAIL`, or `NOT_TESTED`.
