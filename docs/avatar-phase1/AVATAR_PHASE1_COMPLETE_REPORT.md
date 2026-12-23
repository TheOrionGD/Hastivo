# HASTIVO — Phase 1: Backend Connectivity, API Discovery & Performance Analysis (Complete Report)

---

## 1. Connectivity Architecture

```
[User Text / Speech Input]
  └─ TextToSignStudioPage.jsx (/hastivo/text-to-sign) + useSpeechAndTrigger.js
       │  POST /api/v1/translation/text-to-sign
       │  { text, language, dialect, targetSignLanguage }
       ▼
[Node.js Express Gateway — server/server.js]
  ├─ 1. Guest quota check (GUEST_LIMITS.textToSignMax)
  ├─ 2. HTTP Bridge: POST ${AI_SERVICE_URL}/api/v1/ai/text-to-sign (3000ms timeout)
  └─ 3. Direct Python Fallback: execFileSync('python', ...) -> models/app/modules/text_to_sign.py
       │
       ▼
[Python ISL Intelligence Engine — models/app/modules/text_to_sign.py]
  ├─ Language detection (detect_language)
  ├─ Normalization & ISL TSOV grammar reordering (Time-Subject-Object-Verb, Negation-Final, Question-Final)
  ├─ ISL_LEXICON + DIALECT_MAPPINGS lookup
  └─ Fingerspelling fallback for OOV terms
       │  Returns { islGlossSequence, animationSequence, estimatedDurationMs, ... }
       ▼
[Frontend Reception — TextToSignStudioPage.jsx]
  ├─ Extracts backendSeq (animationSequence || islGlossSequence || tokens)
  ├─ Logs activity via POST /api/v1/user/record-action (logStudioActivity)
  └─ [PROPOSED AVATAR BOUNDARY] -> Sign-to-Joint Mapping Layer -> Three.js Elbow-to-Fingertips Rig
```

### Static Sign Datasets (`client/public/data/`)
- `isl_experimental_trajectories.json` (2,728,253 bytes): 99 sentence/phrase pose trajectories (`schemaVersion: 2.1.0`, `validatedMotionCount: 0`).
- `isl_word_trajectories.json` (365,552 bytes): 23 word-level pose trajectories (`schemaVersion: 1.0.0`).
- `isl_fingerspelling_letters.json` (58,334 bytes): 26 fingerspelling letter poses (`A`–`Z`, `schemaVersion: 1.0.0`).

### Proposed Avatar Integration Boundary
The Phase 2 Three.js avatar must **not** call backend APIs directly. Instead:
1. `TextToSignStudioPage.jsx` (and other studios) pass the normalized `animationSequence` array to a dedicated **Sign-to-Joint Mapping Layer**.
2. The mapping layer resolves each token's `gloss` / `kinematicPose` against `isl_word_trajectories.json`, `isl_experimental_trajectories.json`, and `isl_fingerspelling_letters.json`.
3. The Three.js rig consumes a deterministic timeline of joint rotations/orientations driven by `durationMs` and `transitionMs`.

---

## 2. API Endpoint Inventory

| Service | HTTP Method | Endpoint | Controller / Handler | Purpose | Request Schema | Response Schema | Authentication | Consumer | Data Produced | Avatar Relevance | Verification |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Express Gateway (`server/server.js`) | `POST` | `/api/v1/translation/text-to-sign` (alias `/api/v1/translate/text-to-sign`) | `server.js:4098` | Converts English/multilingual text to ISL glosses and symbolic animation sequence | `{ text: string, dialect?: string, language?: string, targetSignLanguage?: string }` | `{ success, inputText, dialect, islGrammarFormat, detectedLanguage, islGlossSequence, tokens, animationSequence, estimatedDurationMs, source }` | Optional JWT (`getAuthenticatedUser`); guest quota enforced | `TextToSignStudioPage.jsx` | Symbolic `animationSequence` with `gloss`, `kinematicPose`, `hand`, `durationMs` | **Direct** | **Verified** |
| Python AI Service (`models/app/modules/text_to_sign.py`) | `POST` (internal HTTP) or `execFileSync` | `${AI_SERVICE_URL}/api/v1/ai/text-to-sign` | `translate_text_to_sign(text, dialect)` | Performs ISL TSOV grammar reordering, lexicon lookup, and fingerspelling fallback | `{ text: string, dialect: string }` | `{ success, sourceText, detectedLanguage, dialect, grammarFormat, islGlossSequence, tokenCount, animationSequence, estimatedDurationMs, lexiconCoverage }` | Internal / local process | `server/server.js:4123` & `:4155` | `animationSequence` + `estimatedDurationMs` | **Direct** | **Verified** |
| Express Gateway (`server/server.js`) | `POST` | `/api/v1/user/record-action` (alias `/api/user/record-action`) | `server.js:826` | Records user studio activity with IP address to MongoDB or memory | `{ actionType: string, payload?: object, isAnonymous?: boolean, userId?: string }` | `{ success, clientIp, recorded, record }` | Optional JWT | `ipActivityService.js` (`logStudioActivity`) | Activity log record | **Indirect** | **Verified** |
| Express Gateway (`server/server.js`) | `POST` | `/api/v1/translation/universal` | `server.js:5268` | Universal translation endpoint with guest limits | `{ sourceText, sourceLanguage, targetLanguage, dialect }` | Translation payload | Optional JWT | Translation pages | Translated text/gloss | **Indirect** | **Verified** |
| Express Gateway (`server/server.js`) | `POST` | `/api/v1/translation/sign-to-text` | `server.js:4289` | Recognizes sign landmarks into text | Landmark frames | Recognized text | Optional JWT | Sign-to-Text studio | Text output | **None** | **Verified** |

**Real-time protocol:** All verified Text-to-Sign communication uses standard HTTP `POST` (`fetch`). No WebSocket or SSE transport is used for Text-to-Sign.

---

## 3. Sign Data Contract

### Actual Backend Output (`POST /api/v1/translation/text-to-sign`)
Each item in `animationSequence` returned by `models/app/modules/text_to_sign.py` and `server/server.js` contains:

```json
{
  "sequenceIndex": 0,
  "gloss": "WATER",
  "type": "gesture",
  "hand": "R",
  "kinematicPose": "SIGN_WATER",
  "durationMs": 800,
  "transitionMs": 150,
  "facialExpression": "neutral",
  "isFingerspelled": false,
  "dialect": "standard"
}
```

### Existing Dataset Schemas (`client/public/data/`)
- **`isl_experimental_trajectories.json`:** `assetId`, `gloss`, `sentence`, `language`, `durationMs`, `validationStatus`, `annotationVersion`, `linguisticValidation`, `coordinateSystem`, `provenance`, `quality`, `keyframes`.
- **`isl_word_trajectories.json`:** `assetId`, `gloss`, `aliases`, `folderName`, `language`, `durationMs`, `validationStatus`, `linguisticValidation`, `coordinateSystem`, `provenance`, `quality`, `keyframes`.
- **`isl_fingerspelling_letters.json`:** `letter`, `assetId`, `language`, `durationMs`, `validationStatus`, `linguisticValidation`, `provenance`, `requiresBothHands`, `hands`.

### Field Classification
1. **Already returned by backend:** `sequenceIndex`, `gloss`, `type`, `hand` (`"R"` | `"L"` | `"BOTH"`), `kinematicPose` (symbolic string), `durationMs`, `transitionMs`, `facialExpression`, `isFingerspelled`, `dialect`, `estimatedDurationMs`.
2. **Available in existing datasets:** `keyframes` (hand/finger landmark trajectories), `requiresBothHands`, `hands`, `coordinateSystem`, `validationStatus`.
3. **Derived from existing data:** Timeline start/end timestamps (`sum(durationMs + transitionMs)`), playback speed scaling (`durationMs / speed`).
4. **Requires a new frontend mapping layer (Phase 2):** Converting `kinematicPose` / `gloss` + dataset `keyframes` into Three.js elbow, forearm, wrist, palm, and individual finger joint rotations (`THREE.Quaternion` / `Euler`).
5. **Requires backend changes (optional/future):** Direct joint-angle streaming if server-side IK is ever desired (not required for Phase 2).

---

## 4. Performance Baseline

### Diagnostics Status
- `engine.getDiagnostics()` and `window.__HASTIVO_TTS_DIAGNOSTICS__` were part of the removed `SignLanguageEngine.ts` and are **no longer present** in `client/src`.
- No live browser session was executed during Phase 1; therefore, browser-side timings (`T0`–`T1`, `T6`–`T11`) are marked `NOT MEASURED`.

### Measured Backend Translation Performance (`translate_text_to_sign`)
Measured directly in Python (`time.perf_counter()`) against `P:\Hastivo\models\app\modules\text_to_sign.py`:

| Test Input | Measured Python Duration | Token Count | `islGlossSequence` | `estimatedDurationMs` | `lexiconCoverage` |
|---|---|---|---|---|---|
| `"water food train"` | **0.26 ms** | 3 | `["WATER", "FOOD", "TRAIN"]` | 2950 ms | 1.0 |
| `"tomorrow"` | **0.03 ms** | 1 | `["TOMORROW"]` | 950 ms | 1.0 |
| `"when"` | **0.02 ms** | 1 | `["WHEN"]` | 1000 ms | 1.0 |

### Stage Timing Matrix

| Stage | Measurement | Status |
|---|---|---|
| T0–T1 | Text submitted / API request initiated | `NOT MEASURED` (no live browser run) |
| T2–T5 | Backend Python translation (`translate_text_to_sign`) | **0.02 ms – 0.26 ms** (in-process) |
| T6–T11 | Response transmitted / validation / Three.js render | `NOT MEASURED` (Phase 2 rig not yet built) |

---

## 5. Integration Gap Analysis

- **What Already Works:** `TextToSignStudioPage.jsx` and `useSpeechAndTrigger.js` capture text/speech and call `POST /api/v1/translation/text-to-sign`; `server/server.js` routes to `models/app/modules/text_to_sign.py` and returns ordered `animationSequence` tokens with `gloss`, `hand`, `kinematicPose`, `durationMs`, and `transitionMs`. Three static ISL pose datasets exist in `client/public/data/`.
- **What Data Is Missing:** The backend returns **symbolic** `kinematicPose` strings (e.g., `SIGN_WATER`), not 3D joint rotations, finger flexion angles, or wrist/forearm quaternions. `isl_experimental_trajectories.json` has `validatedMotionCount: 0`.
- **What the Frontend Must Transform (Phase 2):** Build a **Sign-to-Joint Mapping Layer** that loads the JSON datasets and maps `gloss` / `kinematicPose` to Three.js elbow, forearm, wrist, palm, and finger joint rotations, driven by a deterministic delta-time playback timeline using `durationMs` and `transitionMs` scaled by user playback speed.
- **What the Avatar Needs (Phase 2):** Three.js elbow-to-fingertips articulated left and right hand/forearm rigs (`Forearm`, `Wrist`, `Palm`, `Thumb`, `Index`, `Middle`, `Ring`, `Little` with individual finger joints), pause, replay, speed control, and GPU resource disposal.
