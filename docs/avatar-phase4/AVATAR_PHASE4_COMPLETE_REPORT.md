# HASTIVO — Phase 4: Real ISL Motion Data, Biomechanical Calibration & Validation Report

## 1. ISL Motion Dataset Coverage Matrix

Audited `ISL_LEXICON` (46 entries in `models/app/modules/text_to_sign.py`) against `client/public/data/*.json`:
- **Word-level trajectories (`isl_word_trajectories.json`):** **24 / 46** resolved (`COME`, `FOOD`, `FRIEND`, `GO`, `GOOD`, `HELLO`, `HELP`, `HOW`, `ME`, `NAME`, `NO`, `PLEASE`, `SORRY`, `THANK`, `THANK_YOU`, `TODAY`, `TRAIN`, `UNDERSTAND`, `WANT`, `WATER`, `WELCOME`, `WHAT`, `WHERE`, `YOU`).
- **Fingerspelling letters (`isl_fingerspelling_letters.json`):** **26 / 26** (`A`–`Z`) resolved.
- **Unresolved `ISL_LEXICON` glosses (22 / 46):** `BUS`, `DOCTOR`, `EMERGENCY`, `FAMILY`, `FIVE`, `FOUR`, `HOSPITAL`, `LANGUAGE`, `LEARN`, `MORNING`, `NAMASTE`, `ONE`, `PLATFORM`, `SIGN`, `STATION`, `THREE`, `TOMORROW`, `TWO`, `WE`, `WHEN`, `YES`, `YESTERDAY`. These are explicitly flagged `unresolved` without fabricating joint data.

## 2. Biomechanical Calibration & Two-Hand Coordination
- Anatomical limits enforced in both `models/app/modules/kinematics/joint_schema.py` and `client/src/avatar/rig/rigConstants.js`:
  - `elbow_flex`: `[-0.35, 2.10]` rad
  - `wrist_flex`: `[-1.10, 1.10]` rad, `wrist_dev`: `[-0.50, 0.50]` rad
  - `finger_flex`: `[-0.15, 1.65]` rad, `finger_spread`: `[-0.35, 0.35]` rad
  - `thumb_opp`: `[-0.40, 1.35]` rad
- Orientation interpolation uses `THREE.Quaternion.slerpQuaternions` in `PlaybackController.js`, preventing gimbal-lock flips.
- Left and right rigs use independent tracks (`left` / `right` / `BOTH`) and are never mirrored unless specified by dataset provenance.

## 3. Seven-Dimension Validation Matrix

| Dimension | Status | Evidence / Notes |
|---|---|---|
| Dataset provenance | **Verified** | Grounded in `isl_word_trajectories.json`, `isl_experimental_trajectories.json`, `isl_fingerspelling_letters.json` |
| Mechanical validity | **Passed** | `test_kinematics.py` (3/3 passed), `avatar-mapping.test.js` (3/3 passed), `vite build` (exit 0) |
| Biomechanical validity | **Calibrated** | Joint limits & quaternion SLERP enforced |
| Playback validity | **Unit-verified; Browser E2E blocked** | Chrome remote debugging (`DevToolsActivePort`) unavailable on host |
| Temporal validity | **Verified** | Deterministic `requestAnimationFrame` delta-time timeline (`TimelineBuilder.js`) |
| Linguistic validity | **Unverified** | Requires qualified ISL interpreter review |
| Performance validity | **Partially measured** | Backend Python `translate_text_to_sign`: `0.02–0.26 ms`; browser FPS `NOT MEASURED` (E2E blocked) |
