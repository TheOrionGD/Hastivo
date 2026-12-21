import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Mic,
  MicOff,
  Layers,
  Languages,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  Sliders,
  ChevronRight,
  Info,
  Maximize2,
  Gauge,
  ArrowRight,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { SignLanguageId } from "@/hands/types";
import { getGestureById, translateTextToSigns } from "@/hands/sign/signLexicon";
import AvatarScene from "@/components/three/AvatarScene";
import { UniversalTutorialGate } from "@/components/tutorial/UniversalTutorialGate";
import { useLanguage } from "@/hooks/useLanguage";
import { useSpeechAndTrigger } from "@/hooks/useSpeechAndTrigger";
import { logStudioActivity } from "@/services/activity/ipActivityService";
import { AiOrbFace, Badge, TiltCard } from "@/components/ui/smoothui";

export default function TextToSignStudioPage() {
  const {
    currentLang,
    t,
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

  const [dialect, setDialect] = useState(() => regionalDialect || "standard");
  const [tokens, setTokens] = useState([]);
  const [unsupportedWords, setUnsupportedWords] = useState([]);
  const [grammarDetails, setGrammarDetails] = useState({ format: "ISL_TSOV", coverage: 1.0 });
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [tokenProgress, setTokenProgress] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [selectedAvatar, setSelectedAvatar] = useState("x-bot");
  const [isTranslating, setIsTranslating] = useState(false);
  const [triggerPulse, setTriggerPulse] = useState(false);

  const playbackTimerRef = useRef(null);

  // Core Translation API Caller
  const executeTranslation = async (textToProcess) => {
    if (!textToProcess || !textToProcess.trim()) return;
    setIsTranslating(true);
    setTriggerPulse(true);
    setTimeout(() => setTriggerPulse(false), 2000);

    try {
      const res = await fetch("/api/v1/translation/text-to-sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToProcess.trim(),
          language: textOutputLanguage || currentLang,
          dialect: dialect || regionalDialect || "standard",
          targetSignLanguage: targetSignLanguage || "ISL",
        }),
      });

      const data = await res.json();
      if (res.ok && data?.success) {
        const signList = data.islGlossSequence || (data.tokens || []).map((t) => t.gloss || t);
        setTokens(signList);

        // Identify unsupported words if coverage < 1.0
        const uncov = signList.filter((t) => {
          const res = translateTextToSigns(String(t), SignLanguageId.ISL);
          return res.sequence.gestures.length === 0;
        });
        setUnsupportedWords(uncov);

        setGrammarDetails({
          format: data.islGrammarFormat || "ISL_TSOV",
          coverage:
            data.lexiconCoverage !== undefined
              ? data.lexiconCoverage
              : (signList.length - uncov.length) / Math.max(signList.length, 1),
        });
      } else {
        const local = translateTextToSigns(textToProcess, SignLanguageId.ISL);
        const localTokens = local.sequence.gestures.map((g) => g.label.toUpperCase());
        const total = localTokens.length + local.missingWords.length;
        setTokens(localTokens);
        setUnsupportedWords(local.missingWords);
        setGrammarDetails({
          format: "ISL_LEXICON",
          coverage: total > 0 ? localTokens.length / total : 0,
        });
        setCurrentWordIndex(0);
        setTokenProgress(0);
        setIsPlaying(localTokens.length > 0);
        return;
      }

      // Initialize avatar playback
      setCurrentWordIndex(0);
      setTokenProgress(0);
      setIsPlaying(true);

      logStudioActivity("text_to_sign", {
        title: "Spatial ISL Synthesis",
        summary: textToProcess.length > 50 ? `${textToProcess.substring(0, 50)}...` : textToProcess,
        details: { text: textToProcess, dialect, speed: playbackSpeed },
        route: `/hastivo/text-to-sign`,
      });
    } catch (err) {
      console.warn("Translation service unavailable, using local ISL lexicon:", err);
      const local = translateTextToSigns(textToProcess, SignLanguageId.ISL);
      const localTokens = local.sequence.gestures.map((g) => g.label.toUpperCase());
      const total = localTokens.length + local.missingWords.length;
      setTokens(localTokens);
      setUnsupportedWords(local.missingWords);
      setGrammarDetails({
        format: "ISL_LEXICON",
        coverage: total > 0 ? localTokens.length / total : 0,
      });
      setCurrentWordIndex(0);
      setTokenProgress(0);
      setIsPlaying(localTokens.length > 0);
    } finally {
      setIsTranslating(false);
    }
  };

  // Zero-Click "Hastivo" Trigger Hook
  const { isListening, speechSupported, interimTranscript, toggleListening } = useSpeechAndTrigger({
    currentText: inputText,
    language: spokenLanguageCode || (meta.code ? `${meta.code}-IN` : "en-IN"),
    onTrigger: (extractedSentence) => {
      setInputText(extractedSentence);
      executeTranslation(extractedSentence);
    },
  });

  // Playback is driven natively inside AvatarScene's Three.js useFrame lifecycle.
  // React state only updates when the discrete token index changes or the sequence completes.
  const handleTokenChange = (nextIdx) => {
    setCurrentWordIndex(nextIdx);
    setTokenProgress(0);
  };

  const handleSequenceComplete = () => {
    setCurrentWordIndex(0);
    setTokenProgress(0);
    setIsPlaying(false);
  };

  const activeToken = tokens[currentWordIndex] || null;

  return (
    <UniversalTutorialGate featureId="text-to-sign">
      <HastivoUserLayout
        title="Text-to-Sign Studio"
        subtitle="VisionOS Spatial ISL Synthesis & Kinematics"
        featureId="text-to-sign"
        showFooter={false}
      >
        <div className="space-y-6 pb-6">
          {/* Spatial Title & Status Pill */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-white/[0.06] border border-white/15 backdrop-blur-xl text-foreground mb-2 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-coral animate-pulse" />
                <span>VISIONOS SPATIAL STUDIO</span>
              </div>
              <AnimatedHeading
                as="h1"
                className="font-heading text-3xl sm:text-4xl font-bold text-foreground tracking-tight"
              >
                3D Avatar Indian Sign Language Studio
              </AnimatedHeading>
              <p className="text-xs sm:text-sm text-text-2 mt-1">
                Bimanual kinematics with zero-click phrase trigger: type or speak{" "}
                <span className="font-semibold text-coral underline decoration-dotted">
                  Hastivo
                </span>{" "}
                to synthesize.
              </p>
            </div>

            {/* Model Rig Pill Switcher */}
            <div className="flex items-center gap-1.5 p-1.5 rounded-full bg-white/[0.05] dark:bg-black/30 border border-white/10 backdrop-blur-2xl shadow-lg">
              {[
                { id: "x-bot", label: "X-Bot (Kinematic F)" },
                { id: "y-bot", label: "Y-Bot (Kinematic M)" },
                { id: "default", label: "Procedural" },
              ].map((av) => (
                <button
                  key={av.id}
                  onClick={() => setSelectedAvatar(av.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    selectedAvatar === av.id
                      ? "bg-coral text-charcoal font-semibold shadow-md shadow-coral/25"
                      : "text-text-2 hover:text-foreground"
                  }`}
                >
                  {av.label}
                </button>
              ))}
            </div>
          </div>

          {/* Main Grid: Left Control Window + Right 16:9 Widescreen Avatar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* ══════════════════════════════════════════════════════════════ */}
            {/* LEFT PANEL: VisionOS Glass Control Card (5 cols)               */}
            {/* ══════════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-5 space-y-5">
              <TiltCard maxTilt={5} glareOpacity={0.1} className="rounded-[32px]">
                <div className="relative rounded-[32px] p-6 sm:p-7 bg-surface/40 dark:bg-black/40 border border-white/20 dark:border-white/10 backdrop-blur-3xl shadow-[0_20px_50px_rgba(0,0,0,0.4)] space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <AiOrbFace size={28} />
                      <Badge variant={isPlaying ? "default" : "secondary"}>
                        {isTranslating ? "Translating" : isPlaying ? "Signing" : "Ready"}
                      </Badge>
                    </div>
                    {tokens.length > 0 && (
                      <Badge variant="outline">
                        {tokens[currentWordIndex] || tokens[0]}
                      </Badge>
                    )}
                  </div>
                {/* Dialect & Language Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-text-2">
                    <span className="flex items-center gap-1.5">
                      <Languages className="w-3.5 h-3.5 text-coral" />
                      ISL Regional Dialect
                    </span>
                    <span className="text-[11px] text-text-3">{meta.name}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-black/20 border border-white/5">
                    {[
                      { id: "standard", label: "Standard ISL" },
                      { id: "northern", label: "Northern" },
                      { id: "southern", label: "Southern" },
                    ].map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDialect(d.id)}
                        className={`py-2 px-2.5 rounded-xl text-xs font-medium text-center transition-all cursor-pointer ${
                          dialect === d.id
                            ? "bg-white/15 dark:bg-white/20 text-foreground font-semibold shadow-sm"
                            : "text-text-2 hover:text-foreground"
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Text Input & Voice Recognition */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono uppercase tracking-wider text-text-2">
                      Input Sentence or Transcript
                    </label>
                    {speechSupported && (
                      <button
                        type="button"
                        onClick={toggleListening}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono transition-all cursor-pointer ${
                          isListening
                            ? "bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse"
                            : "bg-white/5 text-text-2 hover:text-foreground border border-white/10"
                        }`}
                      >
                        {isListening ? (
                          <>
                            <Mic className="w-3.5 h-3.5" />
                            <span>Listening Live…</span>
                          </>
                        ) : (
                          <>
                            <MicOff className="w-3.5 h-3.5" />
                            <span>Voice Input</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <textarea
                      rows={4}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder="Type or speak a sentence... Include 'convert' to auto-translate."
                      className="w-full rounded-2xl bg-black/20 border border-white/10 p-4 text-sm font-sans text-foreground placeholder:text-text-3 outline-none focus:border-coral/50 transition-all shadow-inner resize-none"
                    />
                    {interimTranscript && (
                      <div className="absolute bottom-3 left-3 right-3 px-3 py-1.5 rounded-xl bg-charcoal/90 border border-white/10 text-xs text-coral font-mono truncate">
                        Heard: {interimTranscript}
                      </div>
                    )}
                  </div>

                  {/* Zero-Click Trigger Indicator Banner */}
                  <div
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                      triggerPulse
                        ? "bg-coral/20 border-coral text-coral scale-[1.02]"
                        : "bg-surface/30 border-white/5 text-text-2"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs">
                      <Sparkles className="w-4 h-4 text-coral shrink-0" />
                      <span>
                        Zero-click trigger: end input with{" "}
                        <span className="font-mono font-bold text-foreground">"convert"</span>
                      </span>
                    </div>
                    {isTranslating && (
                      <span className="text-[11px] font-mono text-coral animate-pulse font-semibold">
                        Synthesizing…
                      </span>
                    )}
                  </div>
                </div>

                {/* Token Inspector & ISL Grammar */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between text-xs font-mono text-text-2">
                    <span>ISL GLOSS SEQUENCE ({grammarDetails.format})</span>
                    <span className="text-emerald-400 font-semibold">
                      {Math.round(grammarDetails.coverage * 100)}% Coverage
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1">
                    {tokens.map((token, idx) => (
                      <span
                        key={idx}
                        className={`px-3 py-1 rounded-xl text-xs font-mono transition-all ${
                          idx === currentWordIndex
                            ? "bg-coral text-charcoal font-bold shadow-md scale-105"
                            : "bg-white/5 text-text-2 border border-white/5"
                        }`}
                      >
                        {token}
                      </span>
                    ))}
                  </div>

                  {/* Unsupported Vocabulary Limitation Warning */}
                  {unsupportedWords.length > 0 && (
                    <div className="rounded-2xl p-3 bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-xs text-amber-400">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="font-semibold block">Uncovered Vocabulary Segments</span>
                        <p className="text-[11px] text-text-2">
                          No arbitrary gesture substituted for:{" "}
                          <span className="font-mono font-bold text-foreground">
                            {unsupportedWords.join(", ")}
                          </span>
                          . Rendered via standard fingerspelling rig.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Fallback Manual Trigger Button */}
                <GlassButton
                  variant="primary"
                  magnetic={true}
                  className="w-full justify-center bg-coral text-charcoal font-semibold py-3 shadow-lg shadow-coral/20"
                  onClick={() => executeTranslation(inputText)}
                  disabled={isTranslating}
                >
                  <span>{isTranslating ? "Synthesizing Signs…" : "Synthesize Sequence"}</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </GlassButton>
              </div>
              </TiltCard>
            </div>

            {/* ══════════════════════════════════════════════════════════════ */}
            {/* RIGHT PANEL: 16:9 Widescreen 3D Avatar Canvas (7 cols)         */}
            {/* ══════════════════════════════════════════════════════════════ */}
            <div className="lg:col-span-7 space-y-4">
              <div className="relative rounded-[32px] overflow-hidden bg-black/60 border border-white/15 dark:border-white/10 aspect-video shadow-[0_25px_60px_rgba(0,0,0,0.5)] flex flex-col justify-between">
                {/* 3D Scene Viewport */}
                <div className="absolute inset-0">
                  <AvatarScene
                    className="h-full w-full"
                    modelType={selectedAvatar}
                    sequence={tokens}
                    isPlaying={isPlaying}
                    playbackSpeed={playbackSpeed}
                    currentTokenIndex={currentWordIndex}
                    onTokenChange={handleTokenChange}
                    onSequenceComplete={handleSequenceComplete}
                  />
                </div>

                {/* Ambient VisionOS Stage Glass Header */}
                <div className="relative z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/70 via-black/30 to-transparent">
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-xl border border-white/10 text-xs font-mono text-white">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>16:9 Widescreen Kinematic Stage</span>
                  </div>

                  <div className="text-xs font-mono text-white/70">
                    {tokens.length > 0 ? `${currentWordIndex + 1} / ${tokens.length}` : "Idle"}
                  </div>
                </div>

                {/* Bottom Subtitle HUD Overlay */}
                <div className="relative z-10 p-5 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                  <div className="rounded-2xl bg-white/[0.08] backdrop-blur-2xl border border-white/15 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-text-3">CURRENT SIGN:</span>
                      <span className="flex items-center gap-2">
                        {activeToken && unsupportedWords.includes(activeToken) && (
                          <span className="rounded-full bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-semibold text-amber-300 uppercase">
                            No Gesture
                          </span>
                        )}
                        <span
                          className={`font-bold text-sm tracking-wide ${
                            activeToken && unsupportedWords.includes(activeToken)
                              ? "text-amber-300"
                              : "text-coral"
                          }`}
                        >
                          {activeToken || "STANDBY"}
                        </span>
                      </span>
                    </div>

                    {/* Progress Line */}
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-coral transition-all rounded-full"
                        style={{
                          width: isPlaying ? `${Math.round(tokenProgress * 100)}%` : "0%",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* VisionOS Floating Playback Toolbar */}
              <div className="rounded-[28px] p-4 bg-surface/40 dark:bg-black/30 border border-white/10 backdrop-blur-2xl flex flex-wrap items-center justify-between gap-4 shadow-lg">
                <div className="flex items-center gap-2">
                  <GlassButton
                    variant="primary"
                    magnetic={true}
                    className="bg-coral text-charcoal font-semibold text-xs px-4"
                    onClick={() => setIsPlaying(!isPlaying)}
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="w-4 h-4 mr-1.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 mr-1.5" />
                        <span>Play Sequence</span>
                      </>
                    )}
                  </GlassButton>

                  <GlassButton
                    variant="secondary"
                    className="text-xs px-3"
                    onClick={() => {
                      setCurrentWordIndex(0);
                      setTokenProgress(0);
                      setIsPlaying(true);
                    }}
                  >
                    <RotateCcw className="w-4 h-4 mr-1.5" />
                    <span>Replay</span>
                  </GlassButton>
                </div>

                {/* Playback Speed Segmented Buttons */}
                <div className="flex items-center gap-1.5 bg-black/20 p-1 rounded-full border border-white/5">
                  <span className="text-[11px] font-mono text-text-3 px-2">Speed:</span>
                  {[0.5, 0.75, 1, 1.25, 1.5].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setPlaybackSpeed(spd)}
                      className={`px-2.5 py-1 rounded-full text-xs font-mono transition-all cursor-pointer ${
                        playbackSpeed === spd
                          ? "bg-white/20 text-foreground font-bold shadow-sm"
                          : "text-text-3 hover:text-foreground"
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </HastivoUserLayout>
    </UniversalTutorialGate>
  );
}
