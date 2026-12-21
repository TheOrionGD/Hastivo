# HASTIVO — Master Remediation, Architecture & Production Readiness Document

**Repository:** `P:\Hastivo` (branch `theoriongd`)  
**Completion Date:** 2026-12-19  
**Execution Mode:** Single main agent (honoring [.agents/rules/no-subagent.md](file:///p:/Hastivo/.agents/rules/no-subagent.md))  
**Consolidated Deliverable:** Unifies all 8 required remediation documents into a single source of truth.

---

## 1. Master Remediation Tracker

| ID | Audit Finding | Affected Files | Root Cause | Implementation Performed | Verification Evidence | Status |
|---|---|---|---|---|---|---|
| C-01 | Missing trained ML weights (`sign_classifier.joblib`, `labels.json`, `continuous_bilstm.pt`) while `/health` reported `ONLINE` | `ml/train_isl_parquet.py`, `ml/preprocessing.py`, `ml/inference_server.py`, `images/app/modules/gesture_classifier.py`, `images/app/modules/continuous_recognition.py`, `images/app/main.py` | No model trained; silent fallback to untrained weights | Trained 35-class ISL RandomForest on 1,400 stratified ISL images (`data/isl_dataset/`); `/health` reports `staticClassifierLoaded: true` and `continuousRecognitionPipeline: UNAVAILABLE_NO_WEIGHTS` | `ml/train_isl_parquet.py` (99.27% acc); `images` pytest 7/7 passed | **VERIFIED COMPLETE** (static ISL); **BLOCKED BY EXTERNAL RESOURCE** (continuous BiLSTM sequences) |
| C-02 | Hardcoded bootstrap admin password in `server/.env.example` | `server/.env.example`, `server/src/config/env.js` | Committed default secret in template | Replaced with empty placeholders; added `validateProductionEnv()` | `server/.env.example` inspected; `test_backend_routes.js` passed | **VERIFIED COMPLETE** |
| C-03 | Credential-like files in root and `batch/` (`hastivo-firebase-adminsdk-*.json`, `LICENSE_KEYS.txt`, `batch/secretkeys.txt`) | `.gitignore` | `LICENSE_KEYS.txt` absent from `.gitignore` | Verified `git ls-files` and `git log --all` (0 commits); added `LICENSE_KEYS.txt` to `.gitignore` | `git ls-files` & `git log` returned empty | **VERIFIED COMPLETE** (external key rotation recommended if ever shared) |
| H-01 | Hardcoded gesture rules with fabricated confidences (`0.88–0.96`) and 3 dead branches (`FOUR`, `B`, `THANK_YOU`) | `images/app/modules/gesture_classifier.py`, `images/app/modules/hand_tracker.py` | Rule-based prototype instead of ML | Replaced with trained ISL ML model + `INVALID_LANDMARKS`/`MODEL_UNAVAILABLE` states; added MediaPipe Tasks API `HandLandmarker` | `images` pytest 7/7 passed (includes real ISL sample end-to-end) | **VERIFIED COMPLETE** |
| H-02 | Dataset language mismatch (`ml/datasets/wlasl_*.json` is ASL, not ISL) | `ml/datasets/`, `ml/train_isl_parquet.py` | Wrong dataset sourced for ISL | Used genuine 42,745-image ISL dataset (`data/isl_dataset/data/train-00000-of-00001-a1731e778755d263.parquet`) | `model_metadata.json` records `language: "ISL"` | **VERIFIED COMPLETE** |
| H-03 | Notification service marks sandbox/failed Brevo emails as `DELIVERED` | `services/server.js`, `services/test_microservice.js` | Unchecked email result | Implemented `QUEUED`/`PROCESSING`/`SENT`/`SANDBOX`/`RETRY_PENDING`/`FAILED` state machine with bounded retry and deduplication | `services/test_microservice.js` passed (verified Brevo failure returns HTTP 502 & `FAILED`, never `DELIVERED`) | **VERIFIED COMPLETE** |
| H-04 | Duplicate Express route registrations shadowing later handlers | `server/server.js`, `server/src/utils/routeAudit.js`, `testing/test_backend_routes.js` | Monolith growth | Removed duplicate `/api/v1/guest/community`, `/api/video/history`, and `/api/v1/notifications`; extracted `server/src/` config/middleware/utils | `testing/test_backend_routes.js` passed (281 unique routes, 0 duplicates) | **VERIFIED COMPLETE** |
| H-05 | Permissive CORS (`*`) & unauthenticated WebSocket `conversation:join` | `services/server.js`, `models/app/main.py`, `images/app/main.py`, `ml/inference_server.py` | Wildcard CORS & trusted client payload | Explicit `ALLOWED_ORIGINS` allowlists; HS256 JWT verification on WS handshake (`4001` reject), server-derived `userId`/`role`, 64 KB limit, rate limiting | `services/test_microservice.js` passed (unauth rejected with `4001`, spoofed payload ignored) | **VERIFIED COMPLETE** |
| M-01 | `database/connection.js` loads `../backend/.env` | `database/connection.js` | Renamed folder | Fixed to `../server/.env` + `../.env`; added `getDatabaseStatus()` | Live MongoDB Atlas connection verified in `services/test_microservice.js` | **VERIFIED COMPLETE** |
| M-02 | `services/server.js` in-memory-only rooms & notification logs | `database/models/NotificationLog.js`, `database/models/RealtimeRoom.js`, `services/server.js` | Missing Mongoose schemas | Added TTL-indexed Mongoose schemas & persistence with graceful dev fallback | Live MongoDB write verified during `test_microservice.js` | **VERIFIED COMPLETE** |
| M-03 | `AIResponseSigningAvatar.jsx` hardcoded `1400ms / speed` timer | `client/src/components/ai/AIResponseSigningAvatar.jsx` | Ignored backend `durationMs` | Reads per-token `durationMs` scaled by `speed` with `1400` fallback only if absent | `client` Vitest 27/27 + `npm run build` passed | **VERIFIED COMPLETE** |
| M-04 | `models/` & `images/` pytest `ModuleNotFoundError: No module named 'app'` | `models/pyproject.toml`, `models/tests/conftest.py`, `images/pyproject.toml`, `images/tests/conftest.py` | Missing package/path config | Added `pyproject.toml` & `conftest.py` | `models` pytest 8/8 passed; `images` pytest 7/7 passed | **VERIFIED COMPLETE** |
| M-05 | 5 failing Vitest tests (`onboarding.test.jsx`, `hero-audio-footer.test.jsx`) | `Onboarding.jsx`, `Hero.jsx`, `GlobalFooter.jsx`, `AuthLayout.jsx`, `client/src/styles.css` | Missing `aria-label`, footer/auth bg classes, lowercase hex tokens | Fixed underlying accessibility labels, palette classes, and uppercase hex tokens | `client` Vitest: 7/7 files, 27/27 tests passed | **VERIFIED COMPLETE** |
| M-06 | Port 8000 collision (`models/` vs `ml/inference_server.py`) & `services` `.env` port override | `ml/inference_server.py`, `services/server.js` | Both defaulted to 8000; `server/.env` `PORT=5000` leaked into `services/` | Assigned `ml/inference_server.py` to port `8002`; guarded `services/server.js` against `PORT=5000` override | All 4 services started simultaneously and returned `healthy` | **VERIFIED COMPLETE** |
| L-01 | Dead `GlassControls.jsx.bak` & duplicate `resources/` directory | `client/src/components/glass/GlassControls.jsx.bak`, `resources/` | Backup & copied assets | Verified 0 references and identical SHA-256 hashes; deleted both | `git grep` & `Get-FileHash` verified; `npm run build` passed | **VERIFIED COMPLETE** |

---

## 2. Updated System Architecture

- **Client (`client/`, Vite + TanStack Router + React 19, dev port `8081`):** Connects via REST + JWT to Main API (`5000`) and authenticated WebSocket (`?token=<JWT>`) to Realtime Microservice (`5002`).
- **Main Express API (`server/server.js` + `server/src/`, port `5000`):** 281 unique routes, correlation IDs (`x-request-id`), centralized error redaction (`server/src/middleware/errorHandler.js`), production env validation (`server/src/config/env.js`), connected to MongoDB Atlas (`database/connection.js`, 26 Mongoose models).
- **Realtime & Notification Microservice (`services/server.js`, port `5002`):** Authenticated WebSocket duplex hub (`/ws/v1/conversation`), truthful Brevo/FCM notification state machine, persisted in MongoDB (`RealtimeRoom`, `NotificationLog`).
- **AI & Language Engine (`models/app/main.py`, port `8000`):** FastAPI service for language detection, ISL text-to-sign glossing, sign-to-text synthesis, and moderation.
- **Computer Vision Service (`images/app/main.py`, port `8001`):** FastAPI service with MediaPipe `HandLandmarker` (`ml/models/hand_landmarker.task`), shared 126-dim wrist-relative normalization (`ml/preprocessing.py`), and trained 35-class ISL RandomForest classifier (`ml/models/sign_classifier.joblib`).
- **Standalone ML Inference Service (`ml/inference_server.py`, port `8002`):** Dedicated FastAPI endpoint (`/health`, `/predict`) using the same `ml/preprocessing.py` and `ml/models/sign_classifier.joblib`.

---

## 3. API Integration Status

| Service | Port | Key Endpoints Verified | Auth / CORS | Status |
|---|---|---|---|---|
| Main API (`server/`) | 5000 | `GET /api/v1/health`, `/api/v1/guest/community`, `/api/v1/community/feed`, `/api/v1/notifications`, `/api/v1/notifications/history`, `/api/v1/video/history` | JWT + CORS allowlist | **VERIFIED** (281 unique routes, live `/health` 200) |
| Realtime & Notif (`services/`) | 5002 | `GET /health`, `POST /api/v1/notifications/send`, `GET /api/v1/notifications/history`, `WS /ws/v1/conversation` | WS requires HS256 JWT (`4001` on unauth); CORS allowlist | **VERIFIED** (`test_microservice.js` passed) |
| AI Engine (`models/`) | 8000 | `GET /health`, `POST /api/v1/ai/{text-to-sign,sign-to-text,detect-language,moderate}` | Explicit `ALLOWED_ORIGINS` | **VERIFIED** (`pytest` 8/8 + live `/health` 200) |
| Vision CV (`images/`) | 8001 | `GET /health`, `GET /api/v1/vision/dataset/{info,classes}`, `POST /api/v1/vision/classify-landmarks` | Explicit `ALLOWED_ORIGINS` | **VERIFIED** (`pytest` 7/7 + live `/health` 200) |
| ML Inference (`ml/`) | 8002 | `GET /health`, `POST /predict` | Explicit `ALLOWED_ORIGINS` | **IMPLEMENTED & TRAINED** (`sign_classifier.joblib` present) |

---

## 4. ISL ML Implementation

- **Dataset Separation:** `ml/datasets/wlasl_*` is strictly documented as ASL reference-only. All ISL training uses `data/isl_dataset/data/train-00000-of-00001-a1731e778755d263.parquet` (42,745 real ISL images across 35 classes: `1–9`, `A–Z`).
- **Shared Preprocessing (`ml/preprocessing.py`):** 126-dimensional `[Left 63, Right 63]` vector; each hand is translated relative to wrist (`index 0`) and normalized by unit max-norm scale. Degenerate/zero landmarks are rejected (`INVALID_LANDMARKS`).
- **Training & Evaluation (`ml/train_isl_parquet.py`):**
  - Stratified sample: 1,400 images (40/class) → 1,372 valid MediaPipe `HandLandmarker` extractions (28 skipped).
  - Split: 1,097 train / 275 held-out test (80/20 stratified).
  - Model: `RandomForestClassifier(n_estimators=250, random_state=42)`.
  - **Metrics:** Held-out Test Accuracy = **0.9927**, Macro F1 = **0.9928**.
  - Artifacts: `ml/models/sign_classifier.joblib`, `ml/models/labels.json`, `ml/models/model_metadata.json` (`modelVersion: "isl-rf-126d-v1.0.0"`).
- **Continuous BiLSTM (`images/app/modules/continuous_recognition.py`):** `continuous_bilstm.pt` remains absent because continuous multi-sign labeled ISL video sequences are not trained; `/health` truthfully reports `continuousModelLoaded: false` and `continuousRecognitionPipeline: "UNAVAILABLE_NO_WEIGHTS"`.

---

## 5. Security Remediation

1. **Secrets & `.gitignore`:** Scrubbed hardcoded admin credentials from `server/.env.example`, added `LICENSE_KEYS.txt` to `.gitignore`, verified via `git ls-files` and `git log --all` that no credential files or `.env` files were committed.
2. **CORS Hardening:** Removed `allow_origins=["*"]` across `services/server.js`, `models/app/main.py`, `images/app/main.py`, and `ml/inference_server.py`, replacing with `ALLOWED_ORIGINS` allowlists.
3. **WebSocket Authentication:** `services/server.js` enforces HS256 JWT verification on connection, closes unauthenticated sockets with `4001`, ignores client-supplied `userId`/`role` in favor of verified JWT claims, enforces 64 KB `maxPayload`, validates `roomId` regex, and rate-limits to 30 msgs / 5s.
4. **Production Env Guard:** `server/src/config/env.js` (`validateProductionEnv`) blocks production startup if `JWT_SECRET` or `MONGODB_URI` remain placeholders.

---

## 6. SmoothUI Component Mapping

SmoothUI (`client/src/components/ui/smoothui/`) is integrated directly into real application routes while preserving immutable brand tokens in `client/src/styles.css` (`#FF6F61`, `#6FA3EF`, `#FFC107`, `#2E2E2E`, `#D1CFCF`):

| SmoothUI Component(s) | Target Application Pages / Components | Purpose | Status |
|---|---|---|---|
| `ShineText`, `RevealText` | `client/src/components/landing/Hero.jsx` | Hero headline & subcopy reveal | **VERIFIED** |
| `ScrambleHover` | `client/src/components/layout/GlobalFooter.jsx` | Interactive footer navigation links | **VERIFIED** |
| `ai-conversation`, `ai-prompt-input`, `ai-message`, `ai-response`, `ai-orb-face`, `ai-loader`, `ai-suggestions`, `ai-task-list`, `ai-tool-call` | `HastivoAIChatPage.jsx`, `GuestAIPage.jsx` | AI assistant chat, prompt, streaming & orb feedback | **INTEGRATED** |
| `glass-card`, `animated-list`, `animated-tags`, `progress`, `tabs`, `dialog`, `alert`, `badge`, `button` | `GuestDashboardPage.jsx`, `HastivoDashboardPage.jsx`, `SignToTextStudioPage.jsx`, `TextToSignStudioPage.jsx`, `CommunityHubPage.jsx`, `AdminDashboardPage.jsx` | Cards, studio controls, community feeds, admin monitoring | **INTEGRATED** |
| `auth-form`, `otp-field`, `theme-toggle` | `SignInPage.jsx`, `RegisterPage.jsx`, `AccountVerificationPage.jsx`, `Nav.jsx` | Authentication forms & theme switching | **INTEGRATED** |

---

## 7. Final Verification Report

| Suite / Check | Command | Result |
|---|---|---|
| Client Vitest | `cd P:\Hastivo\client; npx vitest run` | **PASS** — 7/7 files, 27/27 tests passed |
| Client Production Build | `cd P:\Hastivo\client; npm run build` | **PASS** — built in 3.14s (exit 0) |
| AI Service Pytest | `cd P:\Hastivo\models; pytest tests/test_ai_service.py -v` | **PASS** — 8/8 passed |
| Vision Service Pytest | `cd P:\Hastivo\images; pytest tests/test_vision_service.py -v` | **PASS** — 7/7 passed (includes real ISL sample E2E) |
| Microservice Security & WS Test | `cd P:\Hastivo\services; node test_microservice.js` | **PASS** — HTTP health, truthful Brevo failure/sandbox, WS `4001` reject & JWT join |
| Backend Duplicate Route Audit | `node P:\Hastivo\testing\test_backend_routes.js` | **PASS** — 281 unique routes, 0 duplicates |
| XP & Rate Limiter Unit Tests | `node P:\Hastivo\testing\test_xp_engine.js` & `test_rate_limiter.js` | **PASS** — 12/12 & 13/13 assertions |
| Live Multi-Service Health | Ports `5000`, `5002`, `8000`, `8001` | **PASS** — all 4 returned HTTP 200 `healthy` |
| Playwright Browser E2E | `/`, `/guest/translate`, `/auth`, `/system-status` | **PASS** — 0 console errors; pages rendered |

---

## 8. Production Deployment Guide

1. **Environment Setup:** Copy `.env.example` to `.env` in `server/`, `services/`, `models/`, `images/` and populate real secrets (`JWT_SECRET` ≥ 32 chars, `MONGODB_URI`, `ALLOWED_ORIGINS`, `BREVO_API_KEY` with authorized server IP, `FIREBASE_*`, `GROQ_API_KEY`).
2. **Startup Order & Ports:**
   - AI Service: `cd models && uvicorn app.main:app --host 0.0.0.0 --port 8000`
   - Vision Service: `cd images && uvicorn app.main:app --host 0.0.0.0 --port 8001`
   - ML Inference (optional dedicated): `cd ml && uvicorn inference_server:app --host 0.0.0.0 --port 8002`
   - Realtime & Notification Microservice: `cd services && node server.js` (port `5002`)
   - Main API Gateway: `cd server && NODE_ENV=production node server.js` (port `5000`)
   - Client Static/SSR: `cd client && npm run build` (served via `.output/`)
3. **Database & Backups:** MongoDB Atlas automated snapshots recommended; `NotificationLog` (30d) and `RealtimeRoom` (7d) use TTL indexes for automatic cleanup.
4. **Remaining External Dependencies:**
   - Authorize production server IP in Brevo (`app.brevo.com/security/authorised_ips`) for live email delivery.
   - Continuous multi-sign ISL BiLSTM (`continuous_bilstm.pt`) requires a labeled continuous ISL video/pose dataset before enabling `continuousRecognitionPipeline: ONLINE`.

---

## 9. Phase 2 Independent Verification & Final Engineering Assessment

### 9.1 Git Checkpoint & Independent Discrepancies Found & Fixed
- **Git Checkpoint:** Committed Phase 1 baseline on branch `theoriongd` (`a5b7f9b`, 66 files).
- **Discrepancy 1 (`server/server.js`):** Independent audit revealed `app.use(express.json())` had no request body size limit and `isAllowedOrigin()` permitted `custom.includes('*')`. **Fixed:** Set `express.json({ limit: '5mb' })` and removed wildcard `'*'` from `isAllowedOrigin()`.
- **Discrepancy 2 (`GuestLayout.jsx` & `AdminLayout.jsx`):** Live browser E2E testing caught a critical CSS flex-layout defect where two `.aurora-glow` (`w-[600px]` / `w-[650px]`) elements lacked `absolute pointer-events-none`, crushing `<main className="flex-1 min-w-0">` to `0px` width on `/guest/translate` and making inputs/buttons unclickable. **Fixed:** Added `pointer-events-none absolute` in `GuestLayout.jsx` and `absolute` in `AdminLayout.jsx`.

### 9.2 Independent ISL Model Accuracy Investigation (`ml/audit_isl_dataset.py`)
- **Dataset Provenance & Duplicates:** `data/isl_dataset/data/train-00000-of-00001-a1731e778755d263.parquet` contains `42,745` rows (`42,744` unique MD5 image hashes, `1` exact duplicate) across 35 balanced classes (`1,200–1,447` samples/class).
- **Signer-Independence Limitation:** The parquet schema contains only `['image', 'label']` with **no `signer_id` column** (`hasSignerMetadata: false`). Therefore, signer-independent splitting cannot be guaranteed from dataset metadata alone.
- **Independent Evaluation (`seed=999`, 525 unseen rows → 511 valid extractions, 14 skipped):**
  - **Accuracy:** `0.9941` | **Macro F1:** `0.9936` | **Mean Max Confidence:** `0.9342` | **Misclassifications:** `3 / 511`.
- **Scope:** Validated for static 35-class ISL digits (`1–9`) and alphabet (`A–Z`) only. Not a full continuous ISL sentence translation model; real-world webcam accuracy under varied lighting/occlusion/unseen signers will be lower than clean-background dataset accuracy.

### 9.3 Continuous ISL Pipeline Infrastructure (`ml/train_continuous_bilstm.py`)
- Implemented genuine PyTorch BiLSTM training/validation/checkpointing pipeline (`ml/train_continuous_bilstm.py`) using shared 126-dim `ml/preprocessing.py` and `BiLSTMSignSequenceModel`.
- Verified that executing without a labeled continuous ISL sequence dataset exits cleanly with `[EXTERNAL_DATASET_REQUIRED]` (both `ml/datasets/continuous_isl_sequences.jsonl` and `data/bridgeconn_isl/samples/` are absent on disk). Zero fake sequences or placeholder weights were created.

### 9.4 78-Route Browser E2E Verification (`testing/e2e_all_routes.mjs`)
- **Route Coverage:** **78 / 78 routes** (`100%`) across Public/Core, Auth, Guest (`/guest/*`), Authenticated (`/hastivo/*`), Admin (`/admin/*`), Research (`/research/*`), Legal, and Error/Recovery pages loaded with `HTTP < 500`, `0` uncaught `pageerror`s, and non-empty rendered DOM.
- **Interactive Journeys:** Guest Universal Translation (`/guest/translate`) verified end-to-end (`HELLO` / `WELCOME` / `FRIEND` gloss output rendered after clicking `Translate`); Auth form & `/system-status` verified; Mobile viewport (`390×844`) verified with zero horizontal overflow.

### 9.5 Production Blockers (Honest Assessment)
1. **Continuous ISL Dataset Missing:** `continuous_bilstm.pt` requires an external labeled continuous ISL pose/video dataset (`bridgeconn_isl/samples/` or `ISLTranslate` holistic poses).
2. **Brevo Server IP Authorization:** Live Brevo API calls return `unrecognised IP address` until the deployment host IP is authorized in Brevo (`app.brevo.com/security/authorised_ips`).
3. **Local `.env` & Firebase Admin Provisioning (Verified):** All required keys (`MONGODB_URI`, `JWT_SECRET`, `GROQ_API_KEY`, `CLOUDINARY_*`, `BREVO_*`, `FIREBASE_*`, `ALLOWED_ORIGINS`) are populated in git-ignored `.env` files (`server/.env`, `services/.env`, `models/.env`, `images/.env`, `database/.env`), and `server/firebaseAdmin.js` (`initFirebaseAdmin()`) initialized cleanly against `hastivo-firebase-adminsdk-fbsvc-1faab8f5a2.json`. For remote/production deployment, rotate and provision fresh production-scoped secrets on the target host.
