import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/glass/GlassCard";
import {
  Camera,
  Play,
  Square,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Languages,
  Zap,
  Layers,
  ArrowRight,
  Maximize2,
  Radio,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassButton } from "@/components/glass/GlassControls";
import { SpatialLandmarkCanvas } from "@/components/common/SpatialLandmarkCanvas";
import { BrandMark } from "@/components/common/BrandMark";
import { UniversalTutorialGate } from "@/components/tutorial/UniversalTutorialGate";
import { useLanguage } from "@/hooks/useLanguage";
import { useHandLandmarker } from "@/hooks/useHandLandmarker";
import { logStudioActivity } from "@/services/activity/ipActivityService";
import {
  AiLoader,
  AiOrbFace,
  AiResponse,
  AiSuggestions,
  Alert,
  AnimatedList,
  AnimatedTags,
  CountBadge,
  TiltCard,
} from "@/components/ui/smoothui";

const AVAILABLE_SIGNS = [
  "HELLO",
  "NAMASTE",
  "THANK_YOU",
  "PLEASE",
  "WELCOME",
  "FRIEND",
  "FAMILY",
  "WATER",
  "FOOD",
  "HELP",
  "DOCTOR",
  "HOSPITAL",
  "EMERGENCY",
  "HASTIVO", // Zero-Click Trigger Sign
];

export default function SignToTextStudioPage() {
  const {
    currentLang,
    t,
    meta,
    supportedLanguages,
    changeLanguage,
    textOutputLanguage,
    ttsLanguageCode,
  } = useLanguage();

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [availableCameras, setAvailableCameras] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [activeSign, setActiveSign] = useState("");
  const [confidence, setConfidence] = useState(0);
  const [recognizedTokens, setRecognizedTokens] = useState([]);
  const [synthesizedSentence, setSynthesizedSentence] = useState("");
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [autoDictate, setAutoDictate] = useState(true);
  const [triggerPulse, setTriggerPulse] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const lastSynthesizedRef = useRef("");

  // Real-time MediaPipe 21-point HandLandmarker tracking
  const {
    landmarks: liveLandmarks,
    allHands,
    status: trackerStatus,
    error: trackerError,
    backendError,
    inferenceLatencyMs,
  } = useHandLandmarker({
    videoRef,
    active: cameraActive,
    onSignDetected: (signName, realScore) => {
      const formatted = formatSignLabel(signName);
      setActiveSign(formatted);
      setConfidence(realScore);
      dictateSentence(formatted);
      setRecognizedTokens((prev) => {
        const updated = [...prev, signName];
        if (signName === "HASTIVO") {
          triggerGroqSentenceFormation(updated);
        }
        return updated;
      });
    },
  });

  // Enumerate video input devices & listen for hardware connect/disconnect
  const refreshCameras = async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter((d) => d.kind === "videoinput");
      setAvailableCameras(videoInputs);
      if (videoInputs.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(videoInputs[0].deviceId);
      }
    } catch {
      // Ignore enumeration errors before permission
    }
  };

  useEffect(() => {
    refreshCameras();
    const md = navigator.mediaDevices;
    if (md?.addEventListener) {
      md.addEventListener("devicechange", refreshCameras);
      return () => md.removeEventListener("devicechange", refreshCameras);
    }
  }, []);

  // Start Camera Stream
  const startCamera = async (deviceIdOverride) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Browser does not support navigator.mediaDevices.getUserMedia.");
      return;
    }
    try {
      setCameraError(null);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      const targetId = typeof deviceIdOverride === "string" ? deviceIdOverride : selectedDeviceId;
      const videoConstraints = targetId
        ? { deviceId: { exact: targetId }, width: { ideal: 1280 }, height: { ideal: 720 } }
        : { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" };

      const stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints });
      stream.getVideoTracks().forEach((track) => {
        track.onended = () => {
          setCameraError("Camera device disconnected.");
          stopCamera();
        };
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setActiveSign(null);
      setConfidence(0);
      await refreshCameras();
    } catch (err) {
      console.warn("Camera start exception:", err);
      const msg =
        err?.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access in browser settings."
          : err?.name === "NotFoundError"
            ? "No physical camera device found."
            : "Camera permission denied or camera device unavailable.";
      setCameraError(msg);
      setCameraActive(false);
    }
  };

  const handleCameraChange = async (newId) => {
    setSelectedDeviceId(newId);
    if (cameraActive) {
      await startCamera(newId);
    }
  };

  // Stop Camera & Release Resources
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Text-To-Speech Auto-Dictation
  const dictateSentence = (text) => {
    if (!text || typeof window === "undefined" || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speechRate;
      utterance.lang = ttsLanguageCode || (meta.code ? `${meta.code}-IN` : "en-IN");
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis error:", e);
    }
  };

  // Groq AI Sentence Synthesizer Trigger
  const triggerGroqSentenceFormation = async (signsToProcess) => {
    if (!signsToProcess || signsToProcess.length === 0) return;
    setIsSynthesizing(true);
    setTriggerPulse(true);
    setTimeout(() => setTriggerPulse(false), 2200);

    // Strip "HASTIVO" trigger sign from linguistic input
    const cleanSigns = signsToProcess.filter((s) => s.toUpperCase() !== "HASTIVO");
    const rawTokens = cleanSigns.length > 0 ? cleanSigns : signsToProcess;

    try {
      const resp = await fetch("/api/v1/translation/groq-synthesize-sentence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          glosses: rawTokens,
          targetLanguage: textOutputLanguage || currentLang,
        }),
      });

      const data = await resp.json();
      if (data?.success && data?.synthesizedSentence) {
        const formedSentence = data.synthesizedSentence;
        setSynthesizedSentence(formedSentence);
        lastSynthesizedRef.current = formedSentence;

        // Auto dictate if enabled
        if (autoDictate) {
          dictateSentence(formedSentence);
        }

        logStudioActivity("sign_to_text", {
          title: "Groq AI Sign to Text Synthesis",
          summary: formedSentence,
          details: { tokens: rawTokens, language: currentLang },
          route: "/hastivo/sign-to-text",
        });
      }
    } catch (err) {
      console.warn("Groq AI synthesis unavailable:", err);
      setSynthesizedSentence("");
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Live sign recognition stream placeholder removed: no simulated/mock tokens are emitted.
  // Real-time 21-point hand tracking requires installing and wiring @mediapipe/tasks-vision (HandLandmarker)
  // or streaming frames to a live backend inference endpoint.

  const formatSignLabel = (sign) => {
    return sign
      .split("_")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
  };

  // Manual trigger shortcut (confidence 0 indicates manual input, not model inference)
  const injectSign = (signName) => {
    setActiveSign(formatSignLabel(signName));
    setConfidence(0);
    setRecognizedTokens((prev) => {
      const updated = [...prev, signName];
      if (signName === "HASTIVO") {
        triggerGroqSentenceFormation(updated);
      }
      return updated;
    });
  };

  return (
    <UniversalTutorialGate featureId="sign-to-text">
      <HastivoUserLayout
        title="Sign-to-Text Studio"
        subtitle="Apple Vision Pro Spatial ISL Tracking & Groq AI Synthesis"
        featureId="sign-to-text"
        showFooter={false}
      >
        <div className="w-full space-y-6 pb-8">
          {/* Main 16:9 Vision Pro Cinema Viewport */}
          <div className="relative rounded-[32px] overflow-hidden bg-black/80 aspect-video w-full border border-white/20 dark:border-white/10 shadow-[0_30px_70px_rgba(0,0,0,0.6)] flex flex-col justify-between select-none">
            {/* Background Video Stream */}
            <video
              ref={videoRef}
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] transition-opacity duration-500 ${
                cameraActive ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            />

            {/* Interactive MediaPipe Skeletal Landmark Mesh */}
            {cameraActive && (
              <SpatialLandmarkCanvas
                landmarks={liveLandmarks}
                activeSign={activeSign}
                confidence={confidence}
              />
            )}

            {(trackerError || backendError) && cameraActive && (
              <div className="absolute top-4 right-4 z-30 max-w-xs rounded-xl bg-red-950/90 border border-red-400/40 px-3 py-2 text-xs text-red-100">
                {trackerError || `Recognition backend error: ${backendError}`}
              </div>
            )}

            {/* Inactive Camera Poster / Placeholder */}
            {!cameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-charcoal via-background to-charcoal">
                <div className="mb-4 flex items-center justify-center">
                  <AiOrbFace size={64} />
                </div>
                {cameraError && (
                  <Alert variant="destructive" className="mb-4 max-w-md text-left text-xs">
                    {cameraError}
                  </Alert>
                )}
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                  Hastivo Spatial Gesture Workspace
                </h2>
                <p className="mt-2 text-sm sm:text-base text-text-2 max-w-md">
                  Launch the 16:9 landscape camera to track ISL finger kinematics, recognize
                  continuous signs, and auto-dictate with Groq AI.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  {availableCameras.length > 0 && (
                    <select
                      aria-label="Select camera device"
                      value={selectedDeviceId}
                      onChange={(e) => handleCameraChange(e.target.value)}
                      className="rounded-xl border border-white/20 bg-black/60 px-3 py-2.5 text-xs text-white"
                    >
                      {availableCameras.map((cam, idx) => (
                        <option key={cam.deviceId || idx} value={cam.deviceId}>
                          {cam.label || `Camera ${idx + 1}`}
                        </option>
                      ))}
                    </select>
                  )}
                  <GlassButton
                    variant="primary"
                    magnetic={true}
                    className="px-6 py-3 bg-coral text-charcoal font-semibold text-sm shadow-lg shadow-coral/25"
                    onClick={() => startCamera()}
                  >
                    <Play className="w-4 h-4 mr-2" />
                    <span>{t.startCamera}</span>
                  </GlassButton>
                </div>
              </div>
            )}

            {/* ══════════════════════════════════════════════════════════════ */}
            {/* VISIONOS SPATIAL OVERLAYS (WITH HASTIVO PLATFORM DATA)        */}
            {/* ══════════════════════════════════════════════════════════════ */}

            {/* 1. TOP-LEFT: Floating Frosted Glass Card Displaying Detected Sign */}
            <div className="relative z-20 p-6 sm:p-8">
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="w-56 sm:w-64 rounded-[28px] p-6 bg-white/[0.12] dark:bg-black/35 backdrop-blur-3xl border border-white/25 dark:border-white/15 shadow-[0_16px_36px_rgba(0,0,0,0.35)] space-y-3"
              >
                <span className="text-[11px] font-mono uppercase tracking-widest text-white/70 block">
                  RECOGNIZED SIGN
                </span>
                <h1 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow-md">
                  {activeSign}
                </h1>

                {/* Progress & Confidence Line */}
                <div className="flex items-center gap-2 pt-1">
                  <CountBadge count={Math.round(confidence * 100)} />
                  <div className="h-1 flex-1 rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full bg-white/80 rounded-full transition-all duration-300"
                      style={{ width: `${Math.round(confidence * 100)}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* 2. TOP-RIGHT: Hastivo Spatial Vision Status Badge */}
            <div className="absolute top-6 right-6 sm:top-8 sm:right-8 z-20">
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.1] dark:bg-black/40 backdrop-blur-2xl border border-white/20 shadow-lg text-white font-mono text-xs sm:text-sm font-semibold">
                <div className="w-6 h-6 rounded-full bg-coral/80 flex items-center justify-center text-charcoal shadow-inner font-bold text-xs">
                  <Radio className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="tracking-wide">Hastivo Spatial Vision</span>
              </div>
            </div>

            {/* 3. BOTTOM ROW: Headline Typography + Hastivo Brand Badge */}
            <div className="relative z-20 p-6 sm:p-10 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
              {/* Bottom-Left: "Breaking Down Communication Barriers" / Groq AI Sentence */}
              <div className="max-w-2xl space-y-2">
                <span className="text-xs font-mono tracking-widest uppercase text-coral font-bold flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  {isSynthesizing ? "Groq AI Synthesizing..." : "Groq AI Translated Sentence"}
                </span>
                <h2 className="font-heading text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight drop-shadow-md">
                  {synthesizedSentence}
                </h2>
              </div>

              {/* Bottom-Right: Hastivo Platform Badge */}
              <div className="shrink-0">
                <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-black/60 dark:bg-black/75 backdrop-blur-3xl border border-white/15 text-white shadow-2xl font-sans font-semibold text-sm">
                  <BrandMark size={20} />
                  <span>Hastivo ISL</span>
                </div>
              </div>
            </div>

          {/* ══════════════════════════════════════════════════════════════ */}
          {/* SPATIAL CONTROLS & GROQ AI ORCHESTRATION DOCK (INSIDE FEED)   */}
          {/* ══════════════════════════════════════════════════════════════ */}
          <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-6 space-y-3">
            <div className="rounded-2xl p-4 bg-black/60 border border-white/15 backdrop-blur-2xl shadow-xl">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              {/* Camera Controls & Calibration */}
              <div className="flex flex-wrap items-center gap-3">
                {cameraActive ? (
                  <GlassButton
                    variant="danger"
                    magnetic={true}
                    className="bg-rose-500 text-white font-semibold text-xs px-4 py-2.5"
                    onClick={stopCamera}
                  >
                    <Square className="w-4 h-4 mr-1.5" />
                    <span>{t.stopCamera}</span>
                  </GlassButton>
                ) : (
                  <GlassButton
                    variant="primary"
                    magnetic={true}
                    className="bg-coral text-charcoal font-semibold text-xs px-4 py-2.5"
                    onClick={startCamera}
                  >
                    <Play className="w-4 h-4 mr-1.5" />
                    <span>{t.startCamera}</span>
                  </GlassButton>
                )}

                <GlassButton
                  variant="secondary"
                  className="text-xs px-3 py-2.5"
                  onClick={() => {
                    setRecognizedTokens([]);
                    setSynthesizedSentence("Breaking Down Communication Barriers");
                  }}
                >
                  <RotateCcw className="w-4 h-4 mr-1.5" />
                  <span>Reset Buffer</span>
                </GlassButton>

                {/* Auto Dictate Toggle */}
                <button
                  type="button"
                  onClick={() => setAutoDictate(!autoDictate)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-mono font-medium border transition-all cursor-pointer ${
                    autoDictate
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400"
                      : "bg-surface border-border text-text-3"
                  }`}
                >
                  {autoDictate ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span>Auto-Dictate: {autoDictate ? "ON" : "OFF"}</span>
                </button>
              </div>

              {/* Manual Send Action */}
              <div
                className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  triggerPulse
                    ? "bg-coral/20 border-coral text-coral scale-[1.02]"
                    : "bg-surface/50 border-white/5 text-text-2"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-mono">
                  <Zap className="w-4 h-4 text-coral shrink-0" />
                  <span>Capture signs and press Send to convert</span>
                </div>
                <button
                  type="button"
                  onClick={() => triggerGroqSentenceFormation(recognizedTokens)}
                  disabled={recognizedTokens.length === 0 || isSynthesizing}
                  className="px-4 py-1.5 rounded-lg bg-coral text-charcoal font-bold text-xs font-mono shadow cursor-pointer hover:bg-coral/90 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                >
                  {isSynthesizing ? "Sending…" : "Send"}
                </button>
              </div>
            </div>

            {/* Live Captured Tokens Card */}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <GlassCard className="p-5 space-y-3" hover={false}>
              <div className="flex items-center justify-between text-xs font-mono text-text-2">
                <span>LIVE CAPTURED SIGN SEQUENCE</span>
                <span className="text-text-3">Detected from camera</span>
              </div>

              {recognizedTokens.length === 0 ? (
                <p className="text-xs font-mono text-text-3">
                  Waiting for live hand signs from the camera…
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {recognizedTokens.map((sign, idx) => (
                    <span
                      key={`${sign}-${idx}`}
                      className="px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-coral text-charcoal shadow-sm"
                    >
                      {sign}
                    </span>
                  ))}
                </div>
              )}
            </GlassCard>

            {/* Calibration & Dictation Actions Card */}
            <GlassCard className="p-5 flex flex-col justify-between gap-4 text-xs font-mono text-text-3" hover={false}>
              <div className="flex items-center gap-2">
                <span>Calibration Reference: Standard capture window (0.8m – 2.5m)</span>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => dictateSentence(synthesizedSentence)}
                  className="link-action font-semibold text-foreground hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-coral" />
                  <span>Re-Dictate Sentence</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(synthesizedSentence);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="link-action font-semibold text-foreground hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{copied ? "Copied" : "Copy Sentence"}</span>
                </button>
              </div>
            </GlassCard>
          </div>
          </div>
          </div>
        </div>
      </HastivoUserLayout>
    </UniversalTutorialGate>
  );
}
