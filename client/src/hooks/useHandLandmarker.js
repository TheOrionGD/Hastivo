import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

/**
 * Real-time MediaPipe HandLandmarker hook wired to a live <video> element.
 * Streams live 21-point landmarks to the backend ISL classifier endpoint
 * (/api/v1/recognize/landmarks) with no hardcoded client-side gesture rules.
 */
export function useHandLandmarker({ videoRef, active, onSignDetected }) {
  const [landmarks, setLandmarks] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [error, setError] = useState(null);

  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const onSignRef = useRef(onSignDetected);
  const stableRef = useRef({ lastRequest: 0, inFlight: false, lastEmit: 0, sign: null });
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
        const createLandmarker = (delegate) =>
          HandLandmarker.createFromOptions(vision, {
            baseOptions: {
              modelAssetPath:
                "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
              delegate,
            },
            runningMode: "VIDEO",
            numHands: 2,
            minHandDetectionConfidence: 0.6,
            minHandPresenceConfidence: 0.6,
            minTrackingConfidence: 0.6,
          });

        let handLandmarker;
        try {
          handLandmarker = await createLandmarker("GPU");
        } catch {
          handLandmarker = await createLandmarker("CPU");
        }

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
        // Flatten primary hand (21 {x, y, z} landmarks) for SpatialLandmarkCanvas
        setLandmarks(hands[0] || null);

        if (hands.length > 0 && hands[0]?.length >= 21) {
          const now = Date.now();
          if (!stableRef.current.inFlight && now - stableRef.current.lastRequest > 900) {
            stableRef.current.inFlight = true;
            stableRef.current.lastRequest = now;

            fetch("/api/v1/recognize/landmarks", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ landmarks: hands[0] }),
            })
              .then((res) => (res.ok ? res.json() : null))
              .then((data) => {
                if (cancelled || !data) return;
                const signs = data.recognizedSigns || data.detectedSigns || data.tokens || [];
                const top = Array.isArray(signs) ? signs[0] : null;
                const label = top?.label || top?.gloss || null;
                const score = top?.confidence ?? 0;

                if (label) {
                  const emitNow = Date.now();
                  if (stableRef.current.sign !== label || emitNow - stableRef.current.lastEmit > 1800) {
                    stableRef.current.sign = label;
                    stableRef.current.lastEmit = emitNow;
                    if (onSignRef.current) onSignRef.current(label, score);
                  }
                }
              })
              .catch(() => {
                // Backend CV service unreachable: emit nothing (zero mock fallback)
              })
              .finally(() => {
                stableRef.current.inFlight = false;
              });
          }
        } else {
          stableRef.current.sign = null;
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
