# HASTIVO — Backend Kinematic Pose Generation Engine

## 1. Architecture
- `models/app/modules/kinematics/joint_schema.py`: Defines `SCHEMA_VERSION = "1.0.0"`, `COORDINATE_SYSTEM = "avatar-local"`, `ANGLE_UNIT = "radians"`, `JOINT_LIMITS`, and `validate_kinematics()`.
- `models/app/modules/kinematics/gesture_resolver.py`: Caches and resolves glosses against `client/public/data/isl_word_trajectories.json`, `isl_experimental_trajectories.json`, and `isl_fingerspelling_letters.json`.
- `models/app/modules/kinematics/pose_generator.py`: Generates time-indexed `keyframes` (`timeMs`, `left`, `right`) with `elbow`, `forearm`, `wrist`, `palm`, and 5 individual fingers (`thumb`, `index`, `middle`, `ring`, `little` with `mcp`, `pip`, `dip`, `spread`).
- `models/app/modules/text_to_sign.py`: Preserves all existing fields and attaches `kinematics` to each `animationSequence` item plus `kinematicsMeta`.
- `client/src/avatar/mapping/SignToJointMapper.js`: Consumes `token.kinematics` when `status === "resolved"` and falls back to static dataset lookup only if `kinematics` is absent.

## 2. Validation & Performance
- Mechanical validation (`validate_kinematics`) checks finite values, ordered `timeMs`, and non-empty hand keyframes. Linguistic validation metadata (`linguisticValidation`, `provenance`) is preserved separately.
- Unresolved glosses are explicitly marked `status: "unresolved"` with `keyframes: []`; no gestures are fabricated.
- Python unit tests (`models/tests/test_kinematics.py`): **3/3 passed in 0.092s**.
