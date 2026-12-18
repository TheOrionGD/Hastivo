import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

/**
 * Classifies 21 real MediaPipe hand landmarks into basic sign tokens
 * using finger-extension geometry (tip vs PIP y-coordinate).
 * Returns null when the hand pose does not match a known gesture.
 */
function classifyHandLandmarks(landmarks) {
  if (!landmarks || landmarks.length < 21) return null;

  const isFingerExtended = (tipIdx, pipIdx) => landmarks[tipIdx].y < landmarks[pipIdx].y;
  const thumbExtended = Math.abs(landmarks[4].x - landmarks[2].x) > Math.abs(landmarks[3].x - landmarks[2].x) * 0.9;

  const index = isFingerExtended(8, 6);
  const middle = isFingerExtended(12, 10);
  const ring = isFingerExtended(16, 14);
  const pinky = isFingerExtended(20, 18);

  // Distance between thumb tip (4) and index tip (8) for pinch/OK
  const dx = landmarks[4].x - landmarks[8].x;
  const dy = landmarks[4].y - landmarks[8].y;
  const pinchDist = Math.hypot(dx, dy);

  if (index && middle && ring && pinky && thumbExtended) return "HELLO";
  if (!index && !middle && !ring && !pinky && thumbExtended && landmarks[4].y < landmarks[3].y) return "HELP";
  if (index && middle && !ring && !pinky) return "THANK_YOU";
  if (index && !middle && !ring && pinky && thumbExtended) return "WELCOME";
  if (pinchDist < 0.05 && middle && ring && pinky) return "WATER";
  if (!index && !middle && !ring && !pinky && !thumbExtended) return "PLEASE";
  if (index && !middle && !ring && !pinky) return "NAMASTE";

  return null;
}

/**
 * Real-time MediaPipe HandLandmarker hook wired to a live <video> element.
 */
export function useHandLandmarker({ videoRef, active, onSignDetected }) {
  const [landmarks, setLandmarks] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [error, setError] = useState(null);

  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const stableRef = useRef({ sign: null, count: 0, lastEmit: 0 });
  const onSignRef = useRef(onSignDetected);
  onSignRef.current = onSignDetected;

  useEffect(() => {
    if (!active) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setLandmarks([]);
      setStatus("idle");
      return;
    }

    let cancelled = false;

    async function init() {
      try {
        setStatus("loading");
        setError(null);
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.6,
          minHandPresenceConfidence: 0.6,
          minTrackingConfidence: 0.6,
        });

        if (cancelled) {
          handLandmarker.close();
          return;
        }

        landmarkerRef.current = handLandmarker;
        setStatus("ready");
        detectLoop();
      } catch (err) {
        if (!cancelled) {
          console.warn("HandLandmarker init failed:", err);
          setStatus("error");
          setError("Could not load MediaPipe HandLandmarker model.");
        }
      }
    }

    function detectLoop() {
      if (cancelled) return;
      const video = videoRef.current;
      const landmarker = landmarkerRef.current;

      if (video && landmarker && video.readyState >= 2 && video.currentTime !== lastVideoTimeRef.current) {
        lastVideoTimeRef.current = video.currentTime;
        const result = landmarker.detectForVideo(video, performance.now());
        const hands = result.landmarks || [];
        setLandmarks(hands);

        if (hands.length > 0) {
          const gesture = classifyHandLandmarks(hands[0]);
          const score = result.handednesses?.[0]?.[0]?.score ?? 0;
          const now = Date.now();

          if (gesture) {
            if (stableRef.current.sign === gesture) {
              stableRef.current.count += 1;
            } else {
              stableRef.current.sign = gesture;
              stableRef.current.count = 1;
            }

            // Require ~12 steady frames and 1.8s cooldown before emitting a real sign token
            if (stableRef.current.count >= 12 && now - stableRef.current.lastEmit > 1800) {
              stableRef.current.lastEmit = now;
              stableRef.current.count = 0;
              if (onSignRef.current) onSignRef.current(gesture, score);
            }
          } else {
            stableRef.current.sign = null;
            stableRef.current.count = 0;
          }
        }
      }

      rafRef.current = requestAnimationFrame(detectLoop);
    }

    init();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        landmarkerRef.current = null;
      }
    };
  }, [active, videoRef]);

  return { landmarks, status, error };
}
