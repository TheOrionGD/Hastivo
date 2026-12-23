# HASTIVO — Avatar Integration Gap Analysis (Phase 1)

## 1. What Already Works
- `TextToSignStudioPage.jsx` and `useSpeechAndTrigger.js` capture text/speech and call `POST /api/v1/translation/text-to-sign`.
- `server/server.js` routes requests to the Python ISL engine (`models/app/modules/text_to_sign.py`) and returns ordered `animationSequence` tokens with `gloss`, `hand`, `kinematicPose`, `durationMs`, and `transitionMs`.
- Three static ISL pose datasets exist in `client/public/data/` (`isl_experimental_trajectories.json`, `isl_word_trajectories.json`, `isl_fingerspelling_letters.json`).

## 2. What Data Is Missing
- The backend returns **symbolic** `kinematicPose` strings (e.g., `SIGN_WATER`), not 3D joint rotations, finger flexion angles, or wrist/forearm quaternions.
- `isl_experimental_trajectories.json` has `validatedMotionCount: 0` (unvalidated experimental data).

## 3. What the Frontend Must Transform (Phase 2)
- Build a **Sign-to-Joint Mapping Layer** that loads the JSON datasets and maps `gloss` / `kinematicPose` to Three.js elbow, forearm, wrist, palm, and finger joint rotations.
- Build a deterministic delta-time playback timeline using `durationMs` and `transitionMs` scaled by user playback speed.

## 4. What the Avatar Needs (Phase 2)
- Three.js elbow-to-fingertips articulated left and right hand/forearm rigs (`Forearm`, `Wrist`, `Palm`, `Thumb`, `Index`, `Middle`, `Ring`, `Little` with individual finger joints).
- Pause, replay, speed control, and resource disposal.
