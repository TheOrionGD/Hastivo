import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Square,
  Maximize2,
  Minimize2,
  Gauge,
  Layers,
  Sparkles,
  Volume2,
} from "lucide-react";
import AvatarScene from "@/components/three/AvatarScene";
import { GlassButton } from "@/components/glass/GlassControls";
import { ISL_KINEMATIC_POSES } from "@/animations/avatarGestures";

/**
 * AIResponseSigningAvatar
 * Dedicated signing component for AI Responses:
 * - Translates text response into kinematic ISL gloss sequences
 * - Drives the existing 3D Avatar (Three.js rig)
 * - Playback controls: Play, Pause, Resume, Replay, Stop, Speed slider
 * - Word-level synchronized highlighting
 */
export function AIResponseSigningAvatar({
  text = "",
  glossSequence = [],
  modelType = "x-bot",
  targetSignLanguage = "ISL",
  onSigningStateChange,
  className = "",
}) {
  const [tokens, setTokens] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [translationError, setTranslationError] = useState(null);
  const [isTranslating, setIsTranslating] = useState(false);

  const timerRef = useRef(null);

  // Extract or translate text to sign sequence via real backend ISL pipeline
  useEffect(() => {
    if (glossSequence && glossSequence.length > 0) {
      const normalized = glossSequence.map((item) =>
        typeof item === "string"
          ? { gloss: item, durationMs: 1400 }
          : { gloss: item.gloss || String(item), durationMs: Number(item.durationMs) || 1400 }
      );
      setTokens(normalized);
      setTranslationError(null);
      setCurrentIndex(0);
      setIsPlaying(true);
      return;
    }

    if (!text || !text.trim()) {
      setTokens([]);
      setTranslationError(null);
      setIsPlaying(false);
      return;
    }

    let cancelled = false;
    setIsTranslating(true);
    setTranslationError(null);

    fetch("/api/v1/translation/text-to-sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: text.trim(),
        targetSignLanguage,
      }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok && data?.success) {
          const rawTokens = Array.isArray(data.tokens) ? data.tokens : [];
          const normalized =
            rawTokens.length > 0
              ? rawTokens.map((t) =>
                  typeof t === "string"
                    ? { gloss: t, durationMs: 1400 }
                    : { gloss: t.gloss || String(t), durationMs: Number(t.durationMs) || 1400 }
                )
              : (data.islGlossSequence || []).map((g) => ({ gloss: g, durationMs: 1400 }));
          setTokens(normalized);
          setCurrentIndex(0);
          setIsPlaying(normalized.length > 0);
        } else {
          setTokens([]);
          setIsPlaying(false);
          setTranslationError(
            data?.message || "ISL translation service is currently unavailable."
          );
        }
      })
      .catch(() => {
        if (cancelled) return;
        setTokens([]);
        setIsPlaying(false);
        setTranslationError("Unable to reach ISL translation backend.");
      })
      .finally(() => {
        if (!cancelled) setIsTranslating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [text, glossSequence, targetSignLanguage]);

  // Notify parent when signing state changes
  useEffect(() => {
    if (onSigningStateChange) {
      onSigningStateChange(isPlaying && tokens.length > 0);
    }
  }, [isPlaying, tokens.length, onSigningStateChange]);

  // Handle animation timer loop using backend-provided per-token durationMs
  useEffect(() => {
    if (!isPlaying || tokens.length === 0) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    const currentItem = tokens[currentIndex];
    const baseDuration =
      typeof currentItem === "object" && currentItem?.durationMs
        ? Number(currentItem.durationMs)
        : 1400;
    const stepDuration = Math.max(150, Math.round(baseDuration / speed));

    timerRef.current = setTimeout(() => {
      if (currentIndex + 1 >= tokens.length) {
        setIsPlaying(false);
        setCurrentIndex(0);
      } else {
        setCurrentIndex((prev) => prev + 1);
      }
    }, stepDuration);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, tokens, speed, currentIndex]);

  const activeTokenObj = tokens[currentIndex];
  const activeToken = typeof activeTokenObj === "object" ? activeTokenObj?.gloss || "" : activeTokenObj || "";

  const togglePlayPause = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleReplay = () => {
    setCurrentIndex(0);
    setIsPlaying(true);
  };

  const handleStop = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  return (
    <div
      className={`relative rounded-3xl bg-surface/70 border border-border/10 backdrop-blur-xl overflow-hidden flex flex-col ${
        isFullscreen ? "fixed inset-4 z-50 bg-charcoal/95 border-coral/40" : ""
      } ${className}`}
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/10 bg-surface/40">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-coral animate-pulse" />
          <span className="text-xs font-heading font-bold text-foreground">
            3D Signing Avatar ({targetSignLanguage})
          </span>
          {tokens.length > 0 && (
            <span className="text-[10px] text-text-3 font-mono">
              ({currentIndex + 1}/{tokens.length})
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Speed Selector */}
          <div className="flex items-center gap-1 text-[11px] text-text-3 bg-surface/60 border border-border/10 rounded-xl px-2 py-1">
            <Gauge className="w-3 h-3 text-coral" />
            <select
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="bg-transparent text-foreground outline-none cursor-pointer"
            >
              <option value="0.75" className="bg-surface text-foreground">
                0.75x
              </option>
              <option value="1.0" className="bg-surface text-foreground">
                1.0x
              </option>
              <option value="1.25" className="bg-surface text-foreground">
                1.25x
              </option>
              <option value="1.5" className="bg-surface text-foreground">
                1.5x
              </option>
            </select>
          </div>

          <button
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="p-1.5 rounded-xl border border-border/10 bg-surface/40 text-text-2 hover:text-foreground text-xs"
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen View"}
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* 3D Avatar Viewport */}
      <div className="relative flex-1 min-h-[260px] w-full bg-gradient-to-b from-charcoal/90 to-surface/80 flex items-center justify-center overflow-hidden">
        <AvatarScene
          className="w-full h-full"
          activeToken={activeToken || null}
          tokenProgress={isPlaying ? 0.5 : 0}
          modelType={modelType}
        />

        {/* Translation status overlay */}
        {isTranslating && (
          <div className="absolute inset-x-3 bottom-3 px-3 py-1.5 rounded-xl bg-charcoal/85 backdrop-blur-md border border-border/20 text-[11px] font-mono text-text-2">
            Translating to ISL gloss sequence...
          </div>
        )}
        {!isTranslating && translationError && (
          <div className="absolute inset-x-3 bottom-3 px-3 py-1.5 rounded-xl bg-red-950/85 backdrop-blur-md border border-red-500/40 text-[11px] font-mono text-red-200">
            {translationError}
          </div>
        )}

        {/* Live Token Overlay */}
        {activeToken && (
          <div className="absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-charcoal/80 backdrop-blur-md border border-border/20">
            <span className="text-[10px] text-coral font-mono block uppercase">Signing Token</span>
            <span className="text-sm font-bold text-foreground font-mono">{activeToken}</span>
          </div>
        )}
      </div>

      {/* Synchronized Words Strip */}
      {tokens.length > 0 && (
        <div className="px-4 py-2 bg-surface/40 border-t border-border/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {tokens.map((token, idx) => (
            <span
              key={idx}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-mono whitespace-nowrap transition-all ${
                idx === currentIndex
                  ? "bg-coral text-charcoal font-bold shadow-md shadow-coral/30"
                  : idx < currentIndex
                    ? "text-text-3 line-through opacity-60"
                    : "text-text-2 bg-surface/50 border border-border/5"
              }`}
            >
              {token}
            </span>
          ))}
        </div>
      )}

      {/* Playback Controls */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-border/10 bg-surface/60">
        <div className="flex items-center gap-2">
          <GlassButton
            variant={isPlaying ? "secondary" : "primary"}
            size="sm"
            icon={isPlaying ? Pause : Play}
            onClick={togglePlayPause}
            disabled={tokens.length === 0}
          >
            {isPlaying ? "Pause" : "Play"}
          </GlassButton>
          <GlassButton
            variant="ghost"
            size="sm"
            icon={RotateCcw}
            onClick={handleReplay}
            disabled={tokens.length === 0}
          >
            Replay
          </GlassButton>
          <GlassButton
            variant="ghost"
            size="sm"
            icon={Square}
            onClick={handleStop}
            disabled={tokens.length === 0}
          >
            Stop
          </GlassButton>
        </div>

        <span className="text-[11px] text-text-3 font-mono">Rig: {modelType}</span>
      </div>
    </div>
  );
}

export default AIResponseSigningAvatar;
