# HASTIVO — Avatar Sign Data Contract (Phase 1)

## 1. Actual Backend Output (`POST /api/v1/translation/text-to-sign`)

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

## 2. Existing Dataset Schemas (`client/public/data/`)

- **`isl_experimental_trajectories.json`:** `assetId`, `gloss`, `sentence`, `language`, `durationMs`, `validationStatus`, `annotationVersion`, `linguisticValidation`, `coordinateSystem`, `provenance`, `quality`, `keyframes`.
- **`isl_word_trajectories.json`:** `assetId`, `gloss`, `aliases`, `folderName`, `language`, `durationMs`, `validationStatus`, `linguisticValidation`, `coordinateSystem`, `provenance`, `quality`, `keyframes`.
- **`isl_fingerspelling_letters.json`:** `letter`, `assetId`, `language`, `durationMs`, `validationStatus`, `linguisticValidation`, `provenance`, `requiresBothHands`, `hands`.

## 3. Field Classification

1. **Already returned by backend:** `sequenceIndex`, `gloss`, `type`, `hand` (`"R"` | `"L"` | `"BOTH"`), `kinematicPose` (symbolic string), `durationMs`, `transitionMs`, `facialExpression`, `isFingerspelled`, `dialect`, `estimatedDurationMs`.
2. **Available in existing datasets:** `keyframes` (hand/finger landmark trajectories), `requiresBothHands`, `hands`, `coordinateSystem`, `validationStatus`.
3. **Derived from existing data:** Timeline start/end timestamps (`sum(durationMs + transitionMs)`), playback speed scaling (`durationMs / speed`).
4. **Requires a new frontend mapping layer (Phase 2):** Converting `kinematicPose` / `gloss` + dataset `keyframes` into Three.js elbow, forearm, wrist, palm, and individual finger joint rotations (`THREE.Quaternion` / `Euler`).
5. **Requires backend changes (optional/future):** Direct joint-angle streaming if server-side IK is ever desired (not required for Phase 2).
