# HST-009 — Physical Webcam & Real Human Signing Validation Report

**Gate Status:** `BLOCKED_EXTERNAL_DEPENDENCY`  
**Routes Verified in Code:** [`SignToTextStudioPage.jsx`](file:///P:/Hastivo/client/src/pages/hastivo/SignToTextStudioPage.jsx), [`GuestSignToTextPage.jsx`](file:///P:/Hastivo/client/src/pages/guest/GuestSignToTextPage.jsx), [`useHandLandmarker.js`](file:///P:/Hastivo/client/src/hooks/useHandLandmarker.js)  
**Evidence File:** [`webcam_browser_evidence.json`](file:///P:/Hastivo/testing/webcam_browser_evidence.json)  
**Operator Checklist:** [`WEBCAM_MANUAL_VALIDATION_CHECKLIST.md`](file:///P:/Hastivo/docs/production-readiness/WEBCAM_MANUAL_VALIDATION_CHECKLIST.md)

---

## 1. Browser Camera & Landmark Pipeline Inspection
Code inspection of `useHandLandmarker.js`, `SignToTextStudioPage.jsx`, and `GuestSignToTextPage.jsx` confirms:
- **Camera Enumeration & Switching:** `navigator.mediaDevices.enumerateDevices()` lists available `videoinput` devices and allows switching streams cleanly.
- **Stream Initialization & Cleanup:** `getUserMedia` attaches `MediaStream` to `<video>`, and stopping/unmounting/navigating stops all `MediaStreamTrack`s (`track.stop()`).
- **Two-Hand Landmark Detection:** `HandLandmarker.createFromOptions` configured with `runningMode: "VIDEO"`, `numHands: 2`, GPU-to-CPU delegate fallback, and `requestAnimationFrame` loop.
- **Backend Inference Communication:** Sends `{ landmarks: hands[0], hands }` to `POST /api/v1/recognize/landmarks` with in-flight gating (`750ms` throttle), latency measurement (`inferenceLatencyMs`), and `backendError` surfacing.
- **Error & Lifecycle Handling:** Handles permission denial, `HandLandmarker` initialization errors, and unmount cleanup (`landmarker.close()`, `cancelAnimationFrame`).

## 2. Automated Browser Verification vs. Physical Human Validation
- **Automated Chromium WebRTC Check:** Verified `mediaTracksReleased: true` (`testing/webcam_browser_evidence.json`) using Chromium's fake media stream.
- **Physical Human Signing Status:** `humanSigningVerified: false`. Per Phase 2 rules, headless/synthetic streams **cannot** substitute for real physical-camera human signing.

## 3. Remaining External Dependency
A human operator on a physical device with a webcam must execute all 10 steps in [`WEBCAM_MANUAL_VALIDATION_CHECKLIST.md`](file:///P:/Hastivo/docs/production-readiness/WEBCAM_MANUAL_VALIDATION_CHECKLIST.md) (testing left/right/two-hand signing, continuous sentences, lighting/background variation, temporary occlusion, camera switching, disconnection, permission denial/retry, and tab visibility) and record actual device, browser, resolution, FPS, and recognition outputs in `testing/webcam_browser_evidence.json` with `"humanSigningVerified": true`.
