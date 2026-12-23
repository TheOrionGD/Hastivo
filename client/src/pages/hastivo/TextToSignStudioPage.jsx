import React, { useState, useCallback } from "react";
import {
  Mic,
  MicOff,
  ArrowRight,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Loader2,
  X,
  Play,
  Pause,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassButton } from "@/components/glass/GlassControls";
import { UniversalTutorialGate } from "@/components/tutorial/UniversalTutorialGate";
import { useLanguage } from "@/hooks/useLanguage";
import { useSpeechAndTrigger } from "@/hooks/useSpeechAndTrigger";
import { logStudioActivity } from "@/services/activity/ipActivityService";
import { AiOrbFace, Badge } from "@/components/ui/smoothui";
import { AvatarCanvas } from "@/avatar/AvatarCanvas";
import { loadSignDatasets } from "@/avatar/data/loadSignDatasets";
import { mapSequenceToJoints } from "@/avatar/mapping/SignToJointMapper";
import { buildTimeline } from "@/avatar/animation/TimelineBuilder";

export default function TextToSignStudioPage() {
  const {
    currentLang,
    meta,
    spokenLanguageCode,
    textOutputLanguage,
    targetSignLanguage,
    regionalDialect,
  } = useLanguage();

  const [inputText, setInputText] = useState(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const queryText = urlParams.get("text");
      if (queryText) return queryText;
    }
    return "";
  });

  const [sequence, setSequence] = useState([]);
  const [timeline, setTimeline] = useState(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [replayTrigger, setReplayTrigger] = useState(0);
  const [playbackInfo, setPlaybackInfo] = useState({ state: "idle", activeGloss: null });
  const [submittedText, setSubmittedText] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | translating | success | unavailable | error
  const [errorMessage, setErrorMessage] = useState("");
  const [unavailableNote, setUnavailableNote] = useState("");

  const executeTranslation = useCallback(
    async (textToProcess) => {
      const trimmed = (textToProcess || "").trim();
      if (!trimmed) {
        setStatus("error");
        setErrorMessage("Please enter or speak a sentence to convert.");
        return;
      }

      setStatus("translating");
      setErrorMessage("");
      setUnavailableNote("");
      setIsPlaying(false);
      setSubmittedText(trimmed);

      try {
        const res = await fetch("/api/v1/translation/text-to-sign", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: trimmed,
            language: textOutputLanguage || currentLang,
            dialect: regionalDialect || "standard",
            targetSignLanguage: targetSignLanguage || "ISL",
          }),
        });

        const data = await res.json();
        let resolvedSeq = [trimmed];
        if (res.ok && data?.success) {
          const backendSeq =
            Array.isArray(data.animationSequence) && data.animationSequence.length > 0
              ? data.animationSequence
              : data.islGlossSequence ||
                (data.tokens || []).map((t) =>
                  typeof t === "object" ? t.gloss || t.label || t : t,
                );
          resolvedSeq = backendSeq.length > 0 ? backendSeq : [trimmed];
        }
        setSequence(resolvedSeq);

        try {
          const datasets = await loadSignDatasets();
          const mapped = mapSequenceToJoints(resolvedSeq, datasets);
          const built = buildTimeline(mapped.items);
          setTimeline(built);
          if (mapped.unsupportedGlosses.length > 0) {
            setUnavailableNote(`Unsupported glosses: ${mapped.unsupportedGlosses.join(", ")}`);
          }
        } catch (mapErr) {
          console.warn("Dataset mapping failed:", mapErr);
        }

        setIsPlaying(true);
        setStatus("success");

        logStudioActivity("text_to_sign", {
          title: "Text-to-Sign Studio",
          summary: trimmed.length > 50 ? `${trimmed.substring(0, 50)}...` : trimmed,
          details: { text: trimmed },
          route: "/hastivo/text-to-sign",
        });
      } catch (err) {
        console.warn("Backend translation unavailable, dispatching directly to avatar engine:", err);
        setSequence([trimmed]);
        setIsPlaying(true);
        setStatus("success");
      }
    },
    [currentLang, regionalDialect, targetSignLanguage, textOutputLanguage],
  );

  const { isListening, speechSupported, interimTranscript, toggleListening } = useSpeechAndTrigger({
    currentText: inputText,
    language: spokenLanguageCode || (meta.code ? `${meta.code}-IN` : "en-IN"),
    onTrigger: (extractedSentence) => {
      setInputText(extractedSentence);
      executeTranslation(extractedSentence);
    },
  });

  const handleSequenceComplete = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handlePlaybackStatus = useCallback(({ animationState, unavailableReason }) => {
    if (animationState === "unavailable" && unavailableReason) {
      setIsPlaying(false);
      setStatus("unavailable");
      setUnavailableNote(unavailableReason);
    } else if (animationState === "error" && unavailableReason) {
      setIsPlaying(false);
      setStatus("error");
      setErrorMessage(unavailableReason);
    } else if (unavailableReason) {
      setUnavailableNote(unavailableReason);
    }
  }, []);

  const handleClear = () => {
    setInputText("");
    setSubmittedText("");
    setSequence([]);
    setIsPlaying(false);
    setStatus("idle");
    setErrorMessage("");
    setUnavailableNote("");
  };

  const statusLabel =
    status === "translating"
      ? "Processing"
      : isListening
        ? "Listening"
        : isPlaying
          ? "Signing"
          : status === "unavailable"
            ? "Unavailable"
            : status === "error"
              ? "Error"
              : "Ready";

  return (
    <UniversalTutorialGate featureId="text-to-sign">
      <HastivoUserLayout
        title="Text-to-Sign Studio"
        subtitle="Indian Sign Language Avatar Studio"
        featureId="text-to-sign"
        showFooter={false}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[calc(100vh-7.5rem)] min-h-[540px] pb-4">
          {/* ══════════════════════════════════════════════════════════════ */}
          {/* LEFT PANEL: Input & Conversion Controls                        */}
          {/* ══════════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-[28px] p-5 sm:p-6 bg-surface/40 dark:bg-black/40 border border-white/20 dark:border-white/10 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
            <div className="space-y-5">
              {/* Studio Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <AiOrbFace size={28} />
                  <div>
                    <h1 className="font-heading text-lg font-bold text-foreground leading-tight">
                      Text-to-Sign Studio
                    </h1>
                    <p className="text-xs text-text-3">Indian Sign Language</p>
                  </div>
                </div>
                <Badge variant={isPlaying || isListening ? "default" : "secondary"}>
                  {statusLabel}
                </Badge>
              </div>

              {/* Voice Input Control */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-text-2">
                    Voice Input
                  </span>
                  {!speechSupported && (
                    <span className="text-[11px] text-text-3">Unavailable in this browser</span>
                  )}
                </div>

                {speechSupported && (
                  <button
                    type="button"
                    onClick={toggleListening}
                    aria-label={isListening ? "Stop voice recording" : "Start voice recording"}
                    className={`w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-2xl text-sm font-medium transition-all cursor-pointer border ${
                      isListening
                        ? "bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse"
                        : "bg-white/5 text-foreground hover:bg-white/10 border-white/10"
                    }`}
                  >
                    {isListening ? (
                      <>
                        <Mic className="w-4 h-4" />
                        <span>Listening… Click to Stop</span>
                      </>
                    ) : (
                      <>
                        <MicOff className="w-4 h-4 text-coral" />
                        <span>Speak to Convert</span>
                      </>
                    )}
                  </button>
                )}

                {interimTranscript && (
                  <div className="px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-coral font-mono whitespace-pre-wrap break-words max-h-28 overflow-y-auto select-text">
                    {interimTranscript}
                  </div>
                )}
              </div>

              {/* Text Input Area */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="tts-studio-input"
                    className="text-xs font-mono uppercase tracking-wider text-text-2"
                  >
                    Text Input
                  </label>
                  {inputText && (
                    <button
                      type="button"
                      onClick={handleClear}
                      className="inline-flex items-center gap-1 text-xs text-text-3 hover:text-foreground transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>

                <textarea
                  id="tts-studio-input"
                  rows={6}
                  value={inputText}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    if (status === "error") {
                      setStatus("idle");
                      setErrorMessage("");
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      executeTranslation(inputText);
                    }
                  }}
                  placeholder="Enter a sentence or paragraph to perform in Indian Sign Language…"
                  className="w-full rounded-2xl bg-black/20 border border-white/10 p-4 text-sm font-sans text-foreground placeholder:text-text-3 outline-none focus:border-coral/50 transition-all shadow-inner resize-none"
                />
              </div>

              {/* Status Feedback */}
              {status === "error" && errorMessage && (
                <div
                  role="alert"
                  className="flex items-center gap-2 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {status === "unavailable" && unavailableNote && (
                <div
                  role="status"
                  className="flex items-center gap-2 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{unavailableNote}</span>
                </div>
              )}

              {status === "success" && !isPlaying && sequence.length > 0 && (
                <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Sign performance complete</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsPlaying(true)}
                    className="inline-flex items-center gap-1 font-medium hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Replay</span>
                  </button>
                </div>
              )}
            </div>

            {/* Primary Conversion Action */}
            <div className="pt-4">
              <GlassButton
                variant="primary"
                magnetic={true}
                className="w-full justify-center bg-coral text-charcoal font-semibold py-3.5 shadow-lg shadow-coral/20"
                onClick={() => executeTranslation(inputText)}
                disabled={status === "translating" || !inputText.trim()}
              >
                {status === "translating" ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    <span>Converting…</span>
                  </>
                ) : (
                  <>
                    <span>Convert to Sign</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </GlassButton>
            </div>
          </div>

          {/* RIGHT PANEL: Three.js Two-Handed Articulated Avatar         */}
          {/* ══════════════════════════════════════════════════════════════ */}
          <div className="lg:col-span-8 relative h-[55vh] lg:h-full min-h-[460px] rounded-[28px] overflow-hidden bg-gradient-to-b from-slate-950/80 via-black/75 to-slate-950/90 border border-white/10">
            <AvatarCanvas
              timeline={timeline}
              isPlaying={isPlaying}
              playbackSpeed={playbackSpeed}
              replayTrigger={replayTrigger}
              onPlaybackStateChange={setPlaybackInfo}
              onSequenceComplete={handleSequenceComplete}
            />

            {/* Active Gloss Badge */}
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-xs font-mono font-bold text-white">
                {playbackInfo.activeGloss || (sequence.length > 0 ? "READY" : "IDLE")}
              </span>
            </div>

            {/* Playback Controls */}
            <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-black/65 backdrop-blur-md border border-white/15">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  disabled={!timeline?.segments?.length}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold disabled:opacity-40"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? "Pause" : "Resume"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReplayTrigger((c) => c + 1);
                    setIsPlaying(true);
                  }}
                  disabled={!timeline?.segments?.length}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold disabled:opacity-40"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay</span>
                </button>
              </div>

              <div className="flex items-center gap-1 text-xs font-mono">
                {[0.5, 1.0, 1.5, 2.0].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setPlaybackSpeed(spd)}
                    className={`px-2 py-1 rounded-lg ${
                      playbackSpeed === spd
                        ? "bg-coral text-charcoal font-bold"
                        : "bg-white/10 text-white/80 hover:bg-white/20"
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </HastivoUserLayout>
    </UniversalTutorialGate>
  );
}
