import { RevealText, PerWordCrossfade, FloatInput } from "@/components/ui/smoothui";
import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Sliders,
  Sparkles,
  Layers,
  Send,
  FastForward,
  AlertTriangle,
} from "lucide-react";
import { GuestLayout } from "@/components/guest/GuestLayout";
import { AvatarStage } from "@/components/three/AvatarStage";
import { UniversalTutorialGate } from "@/components/tutorial/UniversalTutorialGate";

/**
 * 3. GUEST TEXT-TO-SIGN
 * - FETCH: Available sign vocabulary, sign sequences, avatar assets and animation clips.
 * - DISPLAY: 3D avatar, generated sign sequence, current word, playback progress.
 * - INPUT: Text or sentence, playback speed, pause, resume, replay.
 *
 * Implemented in Apple Vision Pro spatial aesthetic with glass overlay,
 * fluid speed step slider, and live current gloss marker.
 */
export default function GuestTextToSignPage() {
  const [inputText, setInputText] = useState("");
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [glossSequence, setGlossSequence] = useState([]);
  const [usageRemaining, setUsageRemaining] = useState(2);
  const [resetCountdown, setResetCountdown] = useState("");
  const [limitReached, setLimitReached] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState("mpfb-cc0");

  // FETCH: Guest 24h rolling usage limits
  useEffect(() => {
    let active = true;
    fetch("/api/v1/guest/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (active && res?.usageLimits?.textToSign) {
          const tts = res.usageLimits.textToSign;
          setUsageRemaining(tts.remaining);
          if (tts.remaining <= 0) {
            setLimitReached(true);
            if (tts.resetAt) {
              const resetTime = new Date(tts.resetAt).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              });
              setResetCountdown(resetTime);
            }
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Playback timer loop across gloss sequence
  useEffect(() => {
    let interval;
    if (isPlaying && glossSequence.length > 0) {
      const stepDuration = Math.round(900 / playbackSpeed);
      interval = setInterval(() => {
        setCurrentWordIndex((prev) => {
          if (prev >= glossSequence.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, stepDuration);
    }
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, glossSequence]);

  const handleSynthesize = async (e) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    if (usageRemaining <= 0) {
      setLimitReached(true);
      return;
    }

    setIsSynthesizing(true);
    try {
      // Consume 24-hour rate limit quota
      const quotaRes = await fetch("/api/v1/guest/consume-quota", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feature: "textToSign" }),
      });

      if (quotaRes.status === 429) {
        const qData = await quotaRes.json();
        setLimitReached(true);
        if (qData.resetAt) {
          setResetCountdown(
            new Date(qData.resetAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          );
        }
        setIsSynthesizing(false);
        return;
      }

      const res = await fetch("/api/v1/translation/text-to-sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
      });

      if (res.status === 429) {
        setLimitReached(true);
        return;
      }

      if (res.ok) {
        const data = await res.json();
        const glosses = data.islGlossSequence || inputText.trim().toUpperCase().split(/\s+/);
        setGlossSequence(glosses);
        setCurrentWordIndex(0);
        setIsPlaying(true);
        setUsageRemaining((prev) => Math.max(0, prev - 1));
      } else {
        const fallback = inputText.trim().toUpperCase().split(/\s+/);
        setGlossSequence(fallback);
        setCurrentWordIndex(0);
        setIsPlaying(true);
      }
    } catch {
      // Fallback local glossing
      const fallback = inputText.toUpperCase().split(/\s+/);
      setGlossSequence(fallback);
      setCurrentWordIndex(0);
      setIsPlaying(true);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleReplay = () => {
    setCurrentWordIndex(0);
    setIsPlaying(true);
  };

  return (
    <UniversalTutorialGate featureId="text-to-sign">
      <GuestLayout
        activeId="text-to-sign"
        title="Guest Text-to-Sign 3D Studio"
        subtitle="3D avatar spatial animation pipeline with Apple Vision Pro visual design aesthetic"
        featureId="text-to-sign"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">
          {/* Left: 3D Avatar Stage in Apple Vision Pro Floating Glass Canvas */}
          <div className="space-y-4">
            <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full rounded-3xl overflow-hidden border border-white/20 bg-gradient-to-b from-neutral-900/80 via-neutral-950 to-black shadow-2xl flex items-center justify-center">
              {/* Ambient Radial Glass Backlight */}
              <div
                className="absolute inset-0 pointer-events-none opacity-40"
                style={{
                  background:
                    "radial-gradient(circle at 50% 40%, rgba(111,163,239,0.3) 0%, rgba(255,111,97,0.15) 50%, transparent 80%)",
                }}
              />

              {/* 3D WebGL Avatar Canvas */}
              <div className="relative w-full h-full z-10">
                <AvatarStage
                  className="w-full h-full"
                  modelType={selectedAvatar}
                  sequence={glossSequence}
                  isPlaying={isPlaying}
                  currentTokenIndex={currentWordIndex}
                  playbackSpeed={playbackSpeed}
                />
              </div>

              {/* Avatar Selector Switcher */}
              <div className="absolute top-6 left-6 z-30 hidden sm:flex items-center gap-1.5 p-1 rounded-xl bg-black/60 backdrop-blur-md border border-white/15">
                {[
                  { id: "x-bot", label: "X-Bot (F)" },
                  { id: "y-bot", label: "Y-Bot (M)" },
                ].map((av) => (
                  <button
                    key={av.id}
                    onClick={() => setSelectedAvatar(av.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                      selectedAvatar === av.id
                        ? "bg-coral text-white shadow-md shadow-coral/20"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    {av.label}
                  </button>
                ))}
              </div>

              {/* Vision Pro Floating Glass Pill: Current Signing Word & Progress */}
              <div className="absolute top-6 inset-x-6 sm:inset-x-12 z-20 flex flex-col items-center">
                <motion.div
                  key={glossSequence[currentWordIndex] || "IDLE"}
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="px-6 py-3 rounded-2xl bg-neutral-900/70 backdrop-blur-2xl border border-white/20 shadow-xl flex items-center gap-3 text-white"
                >
                  <span className="h-2 w-2 rounded-full bg-coral animate-ping" />
                  <span className="text-xs font-mono uppercase tracking-wider text-white/70">
                    Gloss:
                  </span>
                  <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {glossSequence[currentWordIndex] || "READY"}
                  </span>
                  <span className="text-xs font-mono text-blue ml-2 px-2 py-0.5 rounded-full bg-blue/20 border border-blue/40">
                    {currentWordIndex + 1} / {glossSequence.length}
                  </span>
                </motion.div>
              </div>

              {/* Bottom Progress Bar across Sequence */}
              <div className="absolute bottom-4 inset-x-8 z-20 space-y-1.5">
                <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden backdrop-blur-xs">
                  <motion.div
                    className="h-full bg-gradient-to-r from-blue via-coral to-yellow rounded-full"
                    animate={{
                      width: `${
                        glossSequence.length > 0
                          ? ((currentWordIndex + 1) / glossSequence.length) * 100
                          : 0
                      }%`,
                    }}
                    transition={{ duration: 0.2 }}
                  />
                </div>
              </div>
            </div>

            {/* Playback Controls & Speed Stepper */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border border-border/80 bg-foreground/[0.02]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="px-5 py-2.5 rounded-xl bg-coral text-charcoal font-medium text-xs sm:text-sm hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                  <span>{isPlaying ? "Pause Avatar" : "Play Sign"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReplay}
                  className="px-4 py-2.5 rounded-xl border border-border bg-foreground/5 hover:bg-foreground/10 text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw size={14} />
                  <span>Replay</span>
                </button>
              </div>

              {/* INPUT: Playback speed (Locked on Guest session - speed reduction barred) */}
              <div className="flex items-center gap-3 text-xs font-mono opacity-60">
                <span className="text-muted-foreground flex items-center gap-1">
                  <FastForward size={14} className="text-blue" /> Speed:
                </span>
                <span className="px-2.5 py-1 rounded-lg border border-border bg-foreground/10 text-foreground font-bold">
                  1.0x (Fixed)
                </span>
                <span className="text-[10px] text-muted-foreground hidden sm:inline">
                  (Upgrade to unlock 0.5x–1.5x)
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Sentence Input & Sequence Tokens */}
          <div className="space-y-6">
            {/* Sentence Input Form */}
            <form
              onSubmit={handleSynthesize}
              className="p-5 rounded-2xl border border-border bg-foreground/[0.02] space-y-4"
            >
              <div>
                <label
                  htmlFor="inputText"
                  className="block text-xs font-mono uppercase text-muted-foreground mb-1.5"
                >
                  Input Sentence / Spoken Transcript
                </label>
                <textarea
                  id="inputText"
                  rows={3}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Type or paste words to synthesize 3D signing..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background focus:outline-none focus:border-coral text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={isSynthesizing || limitReached}
                className="w-full py-2.5 px-4 rounded-xl bg-coral text-charcoal font-medium text-xs sm:text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-sm"
              >
                <Send size={15} />
                <span>{isSynthesizing ? "Synthesizing ISL..." : "Synthesize 3D Signs"}</span>
              </button>
            </form>

            {/* Generated ISL Sequence Tokens */}
            <div className="p-5 rounded-2xl border border-border bg-foreground/[0.02] space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                  Synthesized ISL Gloss Tokens
                </h4>
                <span className="text-[11px] font-mono text-coral">
                  {glossSequence.length} Glosses
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {glossSequence.map((gloss, idx) => {
                  const isCurrent = idx === currentWordIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCurrentWordIndex(idx);
                        setIsPlaying(true);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                        isCurrent
                          ? "bg-coral text-charcoal font-bold scale-105 shadow-sm"
                          : "bg-foreground/5 hover:bg-foreground/10 text-foreground border border-border/80"
                      }`}
                    >
                      {gloss}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Guest 24h Quota Limit Notice */}
            {limitReached && (
              <div className="p-4 rounded-xl border border-coral/40 bg-coral/10 text-xs space-y-2">
                <div className="flex items-center gap-1.5 font-semibold text-coral">
                  <AlertTriangle size={15} /> 24-Hour Guest Quota Reached
                </div>
                <p className="text-[11px] text-muted-foreground">
                  You have reached your 2 Text-to-Sign guest limit for this 24-hour cycle.
                  {resetCountdown && ` Quota resets tomorrow around ${resetCountdown}.`} Upgrade
                  your guest account with Google to unlock unlimited avatar synthesis.
                </p>
                <Link
                  to="/upgrade-account"
                  className="w-full py-2 px-3 rounded-lg bg-coral text-charcoal font-semibold text-xs flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={14} /> Upgrade Now (Keep Saved Progress)
                </Link>
              </div>
            )}
          </div>
        </div>
      </GuestLayout>
    </UniversalTutorialGate>
  );
}
