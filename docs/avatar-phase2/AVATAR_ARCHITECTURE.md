# HASTIVO — Avatar Architecture (Phase 2)

- **Anatomical Scope:** Two-handed elbow-to-fingertips Three.js rig (`src/avatar/rig/createHandRig.js`). No torso, shoulders, upper arms, neck, head, or legs.
- **Scene & Lifecycle:** `src/avatar/AvatarCanvas.jsx` manages WebGLRenderer, PerspectiveCamera, OrbitControls, lighting, and full GPU resource disposal on unmount.
- **Mapping & Timeline:** `src/avatar/mapping/SignToJointMapper.js` resolves backend `animationSequence` tokens against `public/data/*.json` and `src/avatar/animation/TimelineBuilder.js` + `PlaybackController.js` execute deterministic `requestAnimationFrame` delta-time playback.
