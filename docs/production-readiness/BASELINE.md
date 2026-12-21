# HASTIVO — Production Readiness Baseline

**Generated:** 2026-12-19T21:18:00+05:30
**Repository:** `P:\Hastivo`
**Branch:** `theoriongd` (ahead of `origin/theoriongd` by 1 commit `a5b7f9b`)
**Master Audit:** `P:\Hastivo\HASTIVO_MASTER_AUDIT.md`

---

## 1. Runtime & Environment Baseline

| Component | Version / Value |
|---|---|
| Python | `3.14.10` (`I:\Python\python.exe`) |
| Node.js | `v26.13.1` |
| npm | `12.2.3` |
| Working Tree | Dirty (uncommitted Phase 1–26 remediation artifacts + modified `server/server.js`, `images/app/main.py`, `images/app/modules/continuous_recognition.py`, `client/package.json`, etc.) |

---

## 2. Verified Baseline Test Results

| Suite | Command | Result |
|---|---|---|
| Client Vitest | `cd P:\Hastivo\client; npx vitest run` | **PASS** — 8/8 files, 33/33 tests |
| Client Build | `cd P:\Hastivo\client; npm run build` | **PASS** — `vite v8.4.4`, built in `3.50s` |
| Client Security Audit | `cd P:\Hastivo\client; npm audit --omit=dev --audit-level=high` | **PASS** — `0` vulnerabilities |
| Server Security Audit | `cd P:\Hastivo\server; npm audit --omit=dev --audit-level=high` | **PASS** — `0` vulnerabilities |
| Backend Route Audit | `node P:\Hastivo\testing\test_backend_routes.js` | **PASS** — `281` unique Express routes, `0` duplicates |
| XP Engine | `node P:\Hastivo\testing\test_xp_engine.js` | **PASS** — `12/12` assertions |
| Rate Limiter | `node P:\Hastivo\testing\test_rate_limiter.js` | **PASS** — `13/13` assertions |
| Microservice | `node P:\Hastivo\services\test_microservice.js` | **PASS** — Health, Notification state, WS `4001` unauth reject, WS auth join |
| AI Service (`models/`) | `cd P:\Hastivo\models; pytest -v` | **PASS** — `8/8` |
| Vision Service (`images/`) | `cd P:\Hastivo\images; pytest -v` | **PASS** — `7/7` |
| ML Pipeline (`ml/`) | `cd P:\Hastivo\ml; pytest -v` | **PASS** — `4/4` |

**Discrepancy / Outdated Audit Reference Found:**
- Prompt / audit referenced `P:\Hastivo\testing\test_microservice.js`; actual file location is `P:\Hastivo\services\test_microservice.js`.

---

## 3. Baseline Blocker Status (Pre-Rectification)

| Gate | Baseline State | Key Files Requiring Modification / Investigation |
|---|---|---|
| **HST-001** (Continuous ISL Sentence) | `EXPERIMENTAL` — `continuous_bilstm.pt` (`687` ISL-CSLTR samples, `101` classes, `val_acc=0.3256`, `test_acc=0.2442`) | `ml/isl_pipeline/train_sentence_bilstm.py`, `ml/isl_pipeline/ingest_isl_csltr.py`, `ml/isl_pipeline/sentence_pipeline.py`, `images/app/modules/continuous_recognition.py`, `images/app/models/continuous_metadata.json` |
| **HST-015** (Avatar Facial Rigging) | `PARTIALLY RESOLVED` — `x-bot.fbx` / `y-bot.fbx` lack facial morph targets; `facialController.js` only inspects & returns `MODEL_LACKS_FACIAL_MORPH_TARGETS` | `client/public/models/`, `client/src/animations/rig/facialController.js`, `client/src/components/three/AvatarScene.jsx`, `client/src/animations/rig/anatomicalBoneMapper.js` |
| **HST-016** (Genuine ISL Mocap) | `BLOCKED` — `validatedMotionCount: 0`; procedural gestures only | `client/src/animations/motion/motionSchema.js`, `client/src/animations/avatarGestures.js`, `client/src/animations/rig/retargeter.js`, `client/src/components/three/AvatarScene.jsx` |
| **HST-009** (Webcam Browser-UI) | `PARTIALLY_IMPLEMENTED` — Python OpenCV capture verified (`HP 5MP Camera`, `640x480`, `8.61 FPS`, `116.18 ms`); browser UI & live human signing not yet verified | `client/src/routes/hastivo/sign-to-text.tsx`, `client/src/routes/guest/sign-to-text.tsx`, webcam hooks/components, `images/app/main.py` |
| **Blocker 6** (Expert & Deaf/HoH Pilot) | `BLOCKED_EXTERNAL_DEPENDENCY` — No formal protocol or pilot instrumentation | `docs/production-readiness/ISL_PILOT_PROTOCOL.md`, feedback/evaluation endpoints & UI |
| **HST-017** (Prod Security) | `RESOLVED` (`0` high/crit in `client` & `server` `npm audit`) | Ongoing hardening check across all services & routes |
