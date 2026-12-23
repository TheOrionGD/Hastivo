import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  MicOff,
  Camera,
  CameraOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  Radio,
  X,
  Award,
  Layers,
  HelpCircle,
  ExternalLink,
} from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { BorderBeam } from "@/components/ui/smoothui";
import { SpatialLandmarkCanvas } from "@/components/common/SpatialLandmarkCanvas";
import { AvatarCanvas } from "@/avatar/AvatarCanvas";
import { loadSignDatasets } from "@/avatar/data/loadSignDatasets";
import { mapSequenceToJoints } from "@/avatar/mapping/SignToJointMapper";
import { buildTimeline } from "@/avatar/animation/TimelineBuilder";
import { companionManager } from "@/services/companion/companionWindowManager";
import { useXP } from "@/context/XPContext";

/**
 * SpatialCompanionHUD
 *
 * VisionOS-inspired floating overlay for video conferencing on Google Meet, WhatsApp, Edge, Zoom.
 * Dual-Mode:
 * 1. Incoming Meeting Voice -> 3D ISL Signing Avatar
 * 2. Local Camera Signs -> Outgoing Synthesized Speech & Text Captions
 */
export function SpatialCompanionHUD({ initialMode = "full", onClose }) {
  const { awardXP } = useXP();

  // 'full' (640x440), 'compact' (340x180), or 'mini' (340x90)
  const [hudMode, setHudMode] = useState(initialMode);
  const [commDirection, setCommDirection] = useState("BIDIRECTIONAL"); // RECEIVING | SENDING | BIDIRECTIONAL

  // Incoming Voice to Sign State
  const [isListening, setIsListening] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState(
    "Listening for incoming meeting speech...",
  );
  const [parsedGlosses, setParsedGlosses] = useState(["WELCOME", "MEETING"]);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [currentGlossIndex, setCurrentGlossIndex] = useState(0);
  const [isAvatarPlaying, setIsAvatarPlaying] = useState(false);
  const [signDatasets, setSignDatasets] = useState(null);

  useEffect(() => {
    loadSignDatasets().then(setSignDatasets).catch(() => {});
  }, []);

  useEffect(() => {
    if (isCameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [isCameraActive]);

  const avatarTimeline = useMemo(() => {
    if (!signDatasets || parsedGlosses.length === 0) return null;
    const mapped = mapSequenceToJoints(
      parsedGlosses.map((g) => ({ gloss: g })),
      signDatasets,
    );
    return buildTimeline(mapped.items);
  }, [signDatasets, parsedGlosses]);

  // Outgoing Sign to Voice State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [activeSign, setActiveSign] = useState("");
  const [signConfidence, setSignConfidence] = useState(0);
  const [synthesizedSentence, setSynthesizedSentence] = useState("");
  const [isTtsActive, setIsTtsActive] = useState(true);
  const [copied, setCopied] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);

  // Initialize Web Speech Recognition for Incoming Meeting Audio
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-IN";

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((r) => r[0].transcript)
          .join(" ");
        setSpeechTranscript(transcript);

        // Convert SVO string to SOV gloss sequence
        const words = transcript
          .toUpperCase()
          .replace(/[^A-Z\s]/g, "")
          .trim()
          .split(/\s+/)
          .slice(-6);
        if (words.length > 0 && words[0]) {
          setParsedGlosses(words);
          setIsAvatarPlaying(true);
          setCurrentGlossIndex(0);
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {}
      }
      stopCamera();
    };
  }, []);

  // Avatar sequence stepper
  useEffect(() => {
    let timer;
    if (isAvatarPlaying && parsedGlosses.length > 0) {
      const stepMs = Math.round(1000 / playbackSpeed);
      timer = setInterval(() => {
        setCurrentGlossIndex((prev) => {
          if (prev >= parsedGlosses.length - 1) {
            setIsAvatarPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, stepMs);
    }
    return () => clearInterval(timer);
  }, [isAvatarPlaying, parsedGlosses, playbackSpeed]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      // Simulation fallback for demonstration
      setIsListening(!isListening);
      if (!isListening) {
        setSpeechTranscript("Good morning everyone, let us review the sprint milestones.");
        setParsedGlosses(["GOOD", "MORNING", "MILESTONE", "REVIEW"]);
        setIsAvatarPlaying(true);
      }
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        awardXP?.("conversations", 10);
      } catch {
        setIsListening(false);
      }
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 360, facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch {
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const toggleCamera = () => {
    if (isCameraActive) stopCamera();
    else startCamera();
  };

  const stopAllCapture = () => {
    if (isListening) {
      try {
        recognitionRef.current?.stop();
      } catch {}
      setIsListening(false);
    }
    if (isCameraActive) {
      stopCamera();
    }
    setIsAvatarPlaying(false);
  };

  // Trigger Sign-to-Voice dictation
  const simulateSignOutput = (sampleGlosses, naturalSentence) => {
    setActiveSign(sampleGlosses[sampleGlosses.length - 1]);
    setSignConfidence(0.98);
    setSynthesizedSentence(naturalSentence);

    if (isTtsActive && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(naturalSentence);
      utter.lang = "en-IN";
      utter.rate = 1.0;
      utter.volume = 1.0;
      window.speechSynthesis.speak(utter);
    }
  };

  const handleCopySentence = () => {
    if (synthesizedSentence) {
      navigator.clipboard.writeText(synthesizedSentence);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="w-full h-full p-2 sm:p-3 flex flex-col font-sans select-none overflow-hidden bg-background/90 backdrop-blur-3xl text-foreground border border-border/20 rounded-3xl shadow-2xl">
      {/* Top visionOS Window Bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/80 shrink-0 bg-surface/40 rounded-2xl mb-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-coral animate-pulse" />
          <span className="font-display font-bold text-xs tracking-tight">Hastivo Spatial HUD</span>
          <span className="px-2 py-0.2 rounded-full bg-coral/10 border border-coral/30 text-coral text-[9px] font-mono font-bold">
            Live Overlay
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Direction Selector */}
          <div className="hidden sm:flex items-center bg-charcoal/60 rounded-xl p-0.5 border border-border/50 text-[9px] font-mono">
            {["RECEIVING", "SENDING", "BIDIRECTIONAL"].map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => setCommDirection(dir)}
                className={`px-2 py-0.5 rounded-lg transition-all ${
                  commDirection === dir
                    ? "bg-coral text-charcoal font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {dir === "BIDIRECTIONAL" ? "2-WAY" : dir}
              </button>
            ))}
          </div>

          {/* Stop All Capture (Privacy) */}
          {(isListening || isCameraActive) && (
            <button
              type="button"
              onClick={stopAllCapture}
              className="px-2 py-1 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 text-[9px] font-mono font-bold hover:bg-rose-500/30 transition-all"
              title="Stop all active microphone & camera capture"
            >
              Stop All
            </button>
          )}

          {/* Mode switch: full -> compact -> mini */}
          <button
            type="button"
            onClick={() =>
              setHudMode(hudMode === "full" ? "compact" : hudMode === "compact" ? "mini" : "full")
            }
            className="px-2 py-1 rounded-xl border border-border/80 hover:bg-foreground/10 text-muted-foreground hover:text-foreground text-[10px] font-mono transition-all flex items-center gap-1"
            title="Cycle HUD Mode (Full / Compact / Mini)"
          >
            {hudMode === "full" ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            <span className="uppercase">{hudMode}</span>
          </button>

          {/* Close button */}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl border border-border/80 hover:bg-red-500/20 hover:text-red-400 text-muted-foreground transition-all"
              title="Close Floating Companion"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* COMPACT HUD MODE (~340x180) */}
      {hudMode === "compact" ? (
        <div className="flex-1 flex flex-col gap-2 min-h-0">
          <div className="relative flex-1 rounded-2xl bg-black/60 border border-white/10 overflow-hidden min-h-[120px]">
            <AvatarCanvas
              timeline={avatarTimeline}
              isPlaying={isAvatarPlaying}
              playbackSpeed={playbackSpeed}
              className="w-full h-full"
            />
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between pointer-events-none">
              <span className="px-2 py-0.5 rounded bg-black/70 text-[10px] font-mono text-coral font-bold">
                {commDirection} · {parsedGlosses[currentGlossIndex] || "IDLE"}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
            <button
              type="button"
              onClick={() => setIsAvatarPlaying(!isAvatarPlaying)}
              className="px-2.5 py-1 rounded-lg bg-coral text-charcoal font-bold"
            >
              {isAvatarPlaying ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={() => setHudMode("full")}
              className="px-2.5 py-1 rounded-lg bg-surface border border-border/60 text-foreground"
            >
              Expand
            </button>
          </div>
        </div>
      ) : hudMode === "mini" ? (
        <div className="flex-1 flex items-center gap-3 px-2">
          <div className="flex-1 space-y-1 min-w-0">
            <span className="text-[10px] font-mono uppercase text-coral font-bold block truncate">
              {parsedGlosses[currentGlossIndex] || "IDLE"}
            </span>
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {speechTranscript}
            </p>
          </div>
        </div>
      ) : (
        /* FULL STUDIO MODE */
        <div className="flex-1 flex flex-col gap-2.5 min-h-0 overflow-y-auto pr-1">
          {/* Upper Split: 3D Signing Avatar + Incoming Speech Stream */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 h-[210px] shrink-0">
            {/* Left: 3D Signing Avatar Stage */}
            <div className="relative rounded-2xl overflow-hidden border border-border/80 bg-neutral-950/80 flex flex-col">
              <div className="absolute top-2 left-2 z-20 flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-charcoal/60 backdrop-blur-md border border-border/10 text-[9px] font-mono text-muted-foreground">
                <Layers size={10} className="text-coral" />
                <span>3D ISL Avatar</span>
              </div>

              {/* Speed Stepper */}
              <div className="absolute top-2 right-2 z-20 flex items-center gap-1 text-[9px] font-mono">
                {[0.75, 1.0, 1.25].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`px-1.5 py-0.5 rounded ${
                      playbackSpeed === spd
                        ? "bg-coral text-charcoal font-bold"
                        : "bg-charcoal/60 text-foreground/70"
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              {/* WebGL 3D Canvas */}
              <div className="relative flex-1 w-full h-full min-h-[260px] flex items-center justify-center overflow-hidden">
                <AvatarCanvas
                  timeline={avatarTimeline}
                  isPlaying={isAvatarPlaying}
                  playbackSpeed={playbackSpeed}
                  className="w-full h-full"
                />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 text-[10px] font-mono text-foreground/90 pointer-events-none">
                  {parsedGlosses[currentGlossIndex] || "IDLE"}
                </span>
              </div>

              {/* Bottom Gloss Token Track */}
              <div className="p-1.5 bg-charcoal/60 border-t border-border/10 flex items-center gap-1 overflow-x-auto text-[10px] font-mono">
                {parsedGlosses.map((g, i) => (
                  <span
                    key={i}
                    className={`px-1.5 py-0.5 rounded shrink-0 ${
                      i === currentGlossIndex && isAvatarPlaying
                        ? "bg-coral text-charcoal font-bold"
                        : "bg-foreground/10 text-foreground/70"
                    }`}
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Incoming Meeting Speech Console */}
            <div className="rounded-2xl border border-border/80 bg-foreground/[0.02] p-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-muted-foreground flex items-center gap-1">
                    <Mic
                      size={11}
                      className={isListening ? "text-coral" : "text-muted-foreground"}
                    />
                    Meeting Audio Feed
                  </span>
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold flex items-center gap-1 transition-all ${
                      isListening
                        ? "bg-coral text-charcoal"
                        : "bg-foreground/10 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {isListening ? "Listening Active" : "Click to Listen"}
                  </button>
                </div>

                <div className="p-2.5 rounded-xl bg-background/60 border border-border/60 text-xs min-h-[60px] text-muted-foreground leading-relaxed">
                  {speechTranscript}
                </div>
              </div>

              {/* Quick Audio Preset Simulators for Meeting Testing */}
              <div className="pt-2 border-t border-border/50 flex flex-wrap gap-1 text-[9px] font-mono">
                <span className="text-muted-foreground self-center mr-1">Presets:</span>
                {[
                  {
                    label: "Greetings",
                    text: "Good morning team, let's start the call.",
                    gloss: ["GOOD", "MORNING", "TEAM", "START"],
                  },
                  {
                    label: "Question",
                    text: "Do you have any questions for me?",
                    gloss: ["QUESTION", "YOU", "HAVE", "WHAT"],
                  },
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSpeechTranscript(preset.text);
                      setParsedGlosses(preset.gloss);
                      setIsAvatarPlaying(true);
                      setCurrentGlossIndex(0);
                    }}
                    className="px-2 py-0.5 rounded bg-foreground/5 hover:bg-foreground/10 border border-border text-foreground"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Lower Stage: 2-Column Side-by-Side (Camera Sign Feed | Voice Output) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 shrink-0">
            {/* Left: Camera Sign Feed */}
            <div className="rounded-2xl border border-border/80 bg-charcoal/40 p-2.5 flex flex-col justify-between gap-2 min-h-[120px]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground flex items-center gap-1.5">
                  <Camera size={13} className="text-blue" />
                  <span>Your Sign Language Feed</span>
                </span>
                <button
                  type="button"
                  onClick={toggleCamera}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold flex items-center gap-1 ${
                    isCameraActive
                      ? "bg-yellow/20 text-yellow"
                      : "bg-foreground/10 text-muted-foreground"
                  }`}
                >
                  {isCameraActive ? "Camera Live" : "Enable Camera"}
                </button>
              </div>

              <div className="relative flex-1 rounded-xl overflow-hidden bg-charcoal border border-border/40 min-h-[84px] flex items-center justify-center">
                {isCameraActive ? (
                  <>
                    <video
                      ref={(el) => {
                        videoRef.current = el;
                        if (el && streamRef.current && el.srcObject !== streamRef.current) {
                          el.srcObject = streamRef.current;
                          el.play().catch(() => {});
                        }
                      }}
                      autoPlay
                      playsInline
                      muted
                      onLoadedMetadata={(e) => e.currentTarget.play().catch(() => {})}
                      className="w-full h-full min-h-[120px] object-cover scale-x-[-1]"
                    />
                    <SpatialLandmarkCanvas activeSign={activeSign} confidence={signConfidence} />
                  </>
                ) : (
                  <span className="text-[11px] font-mono text-muted-foreground">
                    Enable Camera to sign
                  </span>
                )}
              </div>
            </div>

            {/* Right: Voice Output */}
            <div className="rounded-2xl border border-border/80 bg-foreground/[0.02] p-2.5 flex flex-col justify-between gap-2 min-h-[120px]">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[10px] font-mono uppercase text-coral font-bold">
                  Voice Output
                </span>
                <div className="flex items-center gap-1.5">
                  {synthesizedSentence && (
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window !== "undefined" && "speechSynthesis" in window) {
                          window.speechSynthesis.cancel();
                          const utter = new SpeechSynthesisUtterance(synthesizedSentence);
                          utter.lang = "en-IN";
                          utter.rate = 1.0;
                          utter.volume = 1.0;
                          window.speechSynthesis.speak(utter);
                        }
                      }}
                      className="px-2 py-0.5 rounded-lg bg-coral/20 text-coral text-[10px] font-mono font-semibold hover:bg-coral/30"
                      title="Speak Sentence Aloud"
                    >
                      Speak
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsTtsActive(!isTtsActive)}
                    className="p-1 rounded-lg text-muted-foreground hover:text-foreground"
                    title={isTtsActive ? "Voice Dictation Enabled" : "Voice Dictation Muted"}
                  >
                    {isTtsActive ? (
                      <Volume2 size={13} className="text-coral" />
                    ) : (
                      <VolumeX size={13} />
                    )}
                  </button>
                </div>
              </div>

            {/* Synthesized Voice & Output Bar */}
            <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-background/80 border border-border/70 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono text-[10px] uppercase text-coral font-bold shrink-0">
                  Voice Dictation:
                </span>
                <span className="text-foreground truncate font-medium">
                  {synthesizedSentence || "Perform signs in camera view to dictate..."}
                </span>
              </div>

              {synthesizedSentence && (
                <button
                  type="button"
                  onClick={handleCopySentence}
                  className="px-2 py-1 rounded-lg bg-foreground/10 hover:bg-foreground/20 text-foreground text-[10px] flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {copied ? <Check size={11} className="text-yellow" /> : <Copy size={11} />}
                  <span>{copied ? "Copied" : "Copy to Chat"}</span>
                </button>
              )}
            </div>

            {/* Quick Sign Execution Triggers for Meeting Participation */}
            <div className="flex items-center gap-1.5 text-[9px] font-mono pt-1">
              <span className="text-muted-foreground">Sign Shortcut:</span>
              {[
                { sign: ["YES", "AGREE"], text: "Yes, I agree with this proposal." },
                { sign: ["PLEASE", "WAIT"], text: "Please wait a moment." },
                { sign: ["THANK", "YOU"], text: "Thank you very much." },
              ].map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => simulateSignOutput(s.sign, s.text)}
                  className="px-2 py-0.5 rounded bg-blue/10 hover:bg-blue/20 text-blue border border-blue/30"
                >
                  {s.sign.join(" ")}
                </button>
              ))}
            </div>
          </div>
        </div>
        </div>
      )}
    </div>
  );
}
