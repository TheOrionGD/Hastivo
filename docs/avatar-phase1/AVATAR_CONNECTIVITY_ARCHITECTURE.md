# HASTIVO — Avatar Connectivity Architecture (Phase 1)

## 1. End-to-End Data Transmission Pipeline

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

## 2. Static Sign Datasets (`client/public/data/`)

- `isl_experimental_trajectories.json` (2,728,253 bytes): 99 sentence/phrase pose trajectories (`schemaVersion: 2.1.0`, `validatedMotionCount: 0`).
- `isl_word_trajectories.json` (365,552 bytes): 23 word-level pose trajectories (`schemaVersion: 1.0.0`).
- `isl_fingerspelling_letters.json` (58,334 bytes): 26 fingerspelling letter poses (`A`–`Z`, `schemaVersion: 1.0.0`).

## 3. Proposed Avatar Integration Boundary

The Phase 2 Three.js avatar must **not** call backend APIs directly. Instead:
1. `TextToSignStudioPage.jsx` (and other studios) pass the normalized `animationSequence` array to a dedicated **Sign-to-Joint Mapping Layer**.
2. The mapping layer resolves each token's `gloss` / `kinematicPose` against `isl_word_trajectories.json`, `isl_experimental_trajectories.json`, and `isl_fingerspelling_letters.json`.
3. The Three.js rig consumes a deterministic timeline of joint rotations/orientations driven by `durationMs` and `transitionMs`.
