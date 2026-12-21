import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

/**
 * Real-time MediaPipe HandLandmarker hook wired to a live <video> element.
 * Streams live 21-point landmarks (both hands when present) to the backend ISL classifier
 * endpoint (/api/v1/recognize/landmarks) with no hardcoded client-side gesture rules.
 */
export function useHandLandmarker({ videoRef, active, onSignDetected }) {
  const [landmarks, setLandmarks] = useState(null);
  const [allHands, setAllHands] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | error
  const [error, setError] = useState(null);
  const [backendError, setBackendError] = useState(null);
  const [inferenceLatencyMs, setInferenceLatencyMs] = useState(null);

  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const lastVideoTimeRef = useRef(-1);
  const onSignRef = useRef(onSignDetected);
  const stableRef = useRef({ lastRequest: 0, inFlight: false, lastEmit: 0, sign: null });
  onSignRef.current = onSignDetected;

  useEffect(() => {
    if (!active) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setLandmarks(null);
      setAllHands([]);
      setStatus("idle");
      setBackendError(null);
      return;
    }

    let cancelled = false;

    async function init() {
      try {
        setStatus("loading");
        setError(null);
        setBackendError(null);
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm",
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
            minHandDetectionConfidence: 0.55,
            minHandPresenceConfidence: 0.55,
            minTrackingConfidence: 0.55,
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

      if (
        video &&
        landmarker &&
        video.readyState >= 2 &&
        video.currentTime !== lastVideoTimeRef.current
      ) {
        lastVideoTimeRef.current = video.currentTime;
        const result = landmarker.detectForVideo(video, performance.now());
        const hands = result.landmarks || [];
        setLandmarks(hands[0] || null);
        setAllHands(hands);

        if (hands.length > 0 && hands[0]?.length >= 21) {
          const now = Date.now();
          if (!stableRef.current.inFlight && now - stableRef.current.lastRequest > 750) {
            stableRef.current.inFlight = true;
            stableRef.current.lastRequest = now;
            const reqStart = performance.now();

            const handsPayload = hands.map((lm, i) => ({
              handedness:
                results.handednesses?.[i]?.[0]?.categoryName || (i === 0 ? "Right" : "Left"),
              landmarks: lm.map((p) => [p.x, p.y, p.z]),
            }));

            fetch("/api/v1/recognize/landmarks", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ landmarks: hands[0], hands: handsPayload }),
            })
              .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
              })
              .then((data) => {
                if (cancelled || !data) return;
                setBackendError(null);
                setInferenceLatencyMs(Math.round(performance.now() - reqStart));
                const signs = data.recognizedSigns || data.detectedSigns || data.tokens || [];
                const top = Array.isArray(signs) ? signs[0] : null;
                const label = top?.label || top?.gloss || data.detectedGloss || null;
                const score = top?.confidence ?? data.confidence ?? 0;

                if (label) {
                  const emitNow = Date.now();
                  if (
                    stableRef.current.sign !== label ||
                    emitNow - stableRef.current.lastEmit > 1500
                  ) {
                    stableRef.current.sign = label;
                    stableRef.current.lastEmit = emitNow;
                    if (onSignRef.current) onSignRef.current(label, score);
                  }
                }
              })
              .catch((err) => {
                if (!cancelled) {
                  setBackendError(err?.message || "Recognition backend unreachable");
                }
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

  return { landmarks, allHands, status, error, backendError, inferenceLatencyMs };
}
