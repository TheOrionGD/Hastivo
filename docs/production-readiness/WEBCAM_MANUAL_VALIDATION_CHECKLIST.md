# HST-009 — Physical Human Webcam Browser-UI Validation Checklist

**Routes:** `/hastivo/sign-to-text`, `/guest/sign-to-text`  
**Automated Browser Status:** Chromium WebRTC/UI lifecycle & track-release check automated; **live human signing requires physical operator verification**.

## Manual Verification Steps (Human Operator)
1. Open `http://localhost:5173/hastivo/sign-to-text` in Chromium.
2. Confirm browser prompts for camera permission (`navigator.mediaDevices.getUserMedia`).
3. Verify physical camera (`HP 5MP Camera` or attached USB/built-in webcam) appears in the camera selector dropdown.
4. Click **Start Camera** and confirm live mirrored video renders at 16:9 without freeze or console errors.
5. Perform real ISL signs (e.g., `HELLO`, `NAMASTE`, `WATER`, `HELP`, `THANK_YOU`) in front of the camera.
6. Verify:
   - `SpatialLandmarkCanvas` renders 21-point hand skeleton overlay on live hand(s).
   - Network tab shows `POST /api/v1/recognize/landmarks` requests with `200 OK` and non-zero confidence.
   - Recognized sign label and confidence percentage update in the top-left HUD card.
7. Switch camera (if >1 camera attached) and confirm seamless stream re-initialization.
8. Click **Stop Camera** and confirm camera hardware LED turns off and all `MediaStreamTrack`s report `readyState === "ended"`.
9. Repeat on `/guest/sign-to-text` and confirm guest quota enforcement + live landmark recognition.
10. Record evidence (timestamp, operator, camera device, observed FPS/latency, screenshot) in `testing/webcam_browser_evidence.json` with `"humanSigningVerified": true`.
