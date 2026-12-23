# HASTIVO — Avatar Connectivity (Phase 2)

1. `TextToSignStudioPage.jsx` + `useSpeechAndTrigger.js` capture text/speech and call `POST /api/v1/translation/text-to-sign`.
2. `server/server.js` routes to `models/app/modules/text_to_sign.py` and returns `animationSequence`.
3. `TextToSignStudioPage.jsx` loads static datasets via `loadSignDatasets()`, maps tokens via `mapSequenceToJoints()`, builds the timeline via `buildTimeline()`, and passes `timeline` to `<AvatarCanvas />`.
4. Activity is logged via `POST /api/v1/user/record-action`.
