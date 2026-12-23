# HASTIVO — Phase 2: Two-Handed Three.js Avatar Reconstruction & Backend Integration (Complete Report)

---

## 1. Architecture Overview

- **Anatomical Scope:** Two-handed elbow-to-fingertips Three.js rig (`client/src/avatar/rig/createHandRig.js`). No torso, shoulders, upper arms, neck, head, or legs.
- **Scene & Lifecycle:** `client/src/avatar/AvatarCanvas.jsx` manages `THREE.WebGLRenderer`, `THREE.PerspectiveCamera`, `OrbitControls`, lighting, shadows, and full GPU resource disposal on unmount.
- **Mapping & Timeline:** `client/src/avatar/mapping/SignToJointMapper.js` resolves backend `animationSequence` tokens against `client/public/data/*.json`, and `client/src/avatar/animation/TimelineBuilder.js` + `PlaybackController.js` execute deterministic `requestAnimationFrame` delta-time playback.

---

## 2. Connectivity Pipeline

1. `TextToSignStudioPage.jsx` (`/hastivo/text-to-sign`) and `useSpeechAndTrigger.js` capture text/speech and call `POST /api/v1/translation/text-to-sign`.
2. `server/server.js` routes requests to `models/app/modules/text_to_sign.py` and returns `animationSequence`.
3. `TextToSignStudioPage.jsx` loads static datasets via `loadSignDatasets()`, maps tokens via `mapSequenceToJoints()`, builds the timeline via `buildTimeline()`, and passes `timeline` to `<AvatarCanvas />`.
4. Studio activity is logged via `POST /api/v1/user/record-action`.

---

## 3. Sign Data Mapping

- **Resolution Order:**
  1. `isl_word_trajectories.json` (exact `gloss` or `aliases` match)
  2. `isl_experimental_trajectories.json` (exact `gloss` match)
  3. `isl_fingerspelling_letters.json` (single-letter `A`–`Z` match)
  4. Unmatched glosses are marked `resolutionStatus: "unsupported"` and surfaced to the UI without fabricating gestures.
- **Hand Selection:** Supports `hand: "L" | "R" | "BOTH"` and `requiresBothHands` metadata.

---

## 4. Anatomical Rig Specification

- **Hierarchy:** `HandRoot -> ElbowPivot -> Forearm -> WristPivot -> Palm -> [ThumbBase, IndexBase, MiddleBase, RingBase, LittleBase]`, each finger with `proximal -> middle -> distal` pivots.
- **Visual Treatment:** Grey surface (`#6b7280`), black joints (`#111827`), blue forearm band (`#3b82f6`), violet knuckle trim (`#8b5cf6`), and orange fingertips (`#f97316`).
- **Mirroring:** `left` uses `mirrorSign = -1`, `right` uses `mirrorSign = +1`.

---

## 5. Performance & Validation

- **Backend Python Translation (`translate_text_to_sign`):** `0.02 ms – 0.26 ms` (measured in-process).
- **Browser Runtime Instrumentation:** Dataset loading, mapping, and timeline build durations are measured with `performance.now()` in `loadSignDatasets.js`, `SignToJointMapper.js`, and `TimelineBuilder.js`.
- **Unit & Mapping Tests:** `npx vitest run src/test/avatar-mapping.test.js` passed **3/3** tests.
- **Production Build:** `npm run build` (`vite build`) passed with exit code `0`.
