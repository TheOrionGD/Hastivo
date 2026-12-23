# HASTIVO — Avatar Performance Baseline (Phase 1)

## 1. Diagnostics Status

- `engine.getDiagnostics()` and `window.__HASTIVO_TTS_DIAGNOSTICS__` were part of the removed `SignLanguageEngine.ts` and are **no longer present** in `client/src`.
- No live browser session was executed during Phase 1; therefore, browser-side timings (`T0`–`T1`, `T6`–`T11`) are marked `NOT MEASURED`.

## 2. Measured Backend Translation Performance (`translate_text_to_sign`)

Measured directly in Python (`time.perf_counter()`) against `P:\Hastivo\models\app\modules\text_to_sign.py`:

| Test Input | Measured Python Duration | Token Count | `islGlossSequence` | `estimatedDurationMs` | `lexiconCoverage` |
|---|---|---|---|---|---|
| `"water food train"` | **0.26 ms** | 3 | `["WATER", "FOOD", "TRAIN"]` | 2950 ms | 1.0 |
| `"tomorrow"` | **0.03 ms** | 1 | `["TOMORROW"]` | 950 ms | 1.0 |
| `"when"` | **0.02 ms** | 1 | `["WHEN"]` | 1000 ms | 1.0 |

## 3. Stage Timing Matrix

| Stage | Measurement | Status |
|---|---|---|
| T0–T1 | Text submitted / API request initiated | `NOT MEASURED` (no live browser run) |
| T2–T5 | Backend Python translation (`translate_text_to_sign`) | **0.02 ms – 0.26 ms** (in-process) |
| T6–T11 | Response transmitted / validation / Three.js render | `NOT MEASURED` (Phase 2 rig not yet built) |
