import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Hastivo AI Orb Component — Upgraded Multimodal Version
 * Supported States:
 * - 'idle': gentle floating & breathing aura
 * - 'listening': audio-reactive pulse rings
 * - 'capturing_sign': scanning landmark targeting aura
 * - 'processing': internal spinning illumination rings
 * - 'generating': radiating gradient expansion
 * - 'speaking': harmonic voice pulse wave
 * - 'signing': kinetic spatial beacon
 * - 'error': warning coral/red state
 */
export function HastivoAIOrb({
  state = "idle",
  size = "md",
  className = "",
  onClick,
  showLabel = false,
}) {
  const sizeMap = {
    sm: "w-14 h-14",
    md: "w-24 h-24",
    lg: "w-36 h-36",
    xl: "w-48 h-48",
  };

  const stateLabels = {
    idle: "AI Available",
    listening: "Listening...",
    capturing_sign: "Tracking Signs...",
    processing: "Processing...",
    generating: "Generating...",
    speaking: "Speaking...",
    signing: "Signing...",
    error: "System Notice",
  };

  const orbVariants = {
    idle: {
      scale: [1, 1.04, 1],
      rotate: [0, 180, 360],
      transition: { duration: 7, repeat: Infinity, ease: "easeInOut" },
    },
    listening: {
      scale: [1, 1.15, 0.95, 1.1, 1],
      transition: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
    },
    capturing_sign: {
      scale: [1, 1.08, 1],
      rotate: [0, 90, 180, 270, 360],
      transition: { duration: 4, repeat: Infinity, ease: "linear" },
    },
    processing: {
      scale: [0.96, 1.08, 0.96],
      rotate: [0, -360],
      transition: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
    },
    generating: {
      scale: [1, 1.18, 1],
      transition: { duration: 1.4, repeat: Infinity, ease: "easeInOut" },
    },
    speaking: {
      scale: [1, 1.12, 1.02, 1.15, 1],
      transition: { duration: 0.9, repeat: Infinity, ease: "easeInOut" },
    },
    signing: {
      scale: [1, 1.06, 1],
      transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" },
    },
    error: {
      scale: [1, 1.06, 1],
      transition: { duration: 0.4, repeat: 3 },
    },
  };

  const colorStyles = {
    idle: "from-blue/40 via-coral/30 to-yellow/20 shadow-blue/20",
    listening: "from-coral/80 via-coral/50 to-yellow/40 shadow-coral/40",
    capturing_sign: "from-emerald-500/80 via-teal-400/50 to-blue/40 shadow-emerald-500/30",
    processing: "from-yellow/70 via-coral/50 to-blue/40 shadow-yellow/30",
    generating: "from-purple-500/70 via-coral/50 to-blue/50 shadow-purple-500/40",
    speaking: "from-blue/80 via-sky-400/50 to-coral/40 shadow-blue/40",
    signing: "from-amber-400/80 via-coral/60 to-purple-500/40 shadow-amber-400/30",
    error: "from-red-500/80 via-coral/60 to-red-600/40 shadow-red-500/40",
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "relative flex flex-col items-center justify-center cursor-pointer select-none group",
        sizeMap[size] || sizeMap.md,
        className,
      )}
    >
      {/* Outer ambient blur */}
      <motion.div
        animate={{
          scale:
            state === "listening" || state === "speaking" || state === "generating"
              ? [1, 1.35, 1]
              : [1, 1.1, 1],
          opacity: [0.4, 0.75, 0.4],
        }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className={cn(
          "absolute -inset-4 rounded-full bg-gradient-to-tr blur-xl opacity-60 transition-all",
          colorStyles[state] || colorStyles.idle,
        )}
      />

      {/* Main Glass Orb */}
      <motion.div
        variants={orbVariants}
        animate={state}
        className={cn(
          "relative w-full h-full rounded-full bg-gradient-to-tr border border-white/40 shadow-2xl backdrop-blur-md overflow-hidden flex items-center justify-center",
          colorStyles[state] || colorStyles.idle,
        )}
      >
        {/* Core highlight reflection */}
        <div className="absolute top-1 left-2 w-1/3 h-1/3 rounded-full bg-white/40 blur-[2px]" />

        {/* Internal scanning rings for Processing, Recognizing & Signing */}
        {(state === "processing" || state === "capturing_sign" || state === "signing") && (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-3/4 h-3/4 rounded-full border border-dashed border-white/60"
          />
        )}

        {/* Audio Pulse Ring for Listening & Speaking */}
        {(state === "listening" || state === "speaking") && (
          <motion.div
            animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.8, 0.2, 0.8] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-1 rounded-full border border-white/70"
          />
        )}
      </motion.div>

      {/* Optional State Label */}
      {showLabel && (
        <span className="mt-2 text-[11px] font-sans font-medium text-text-2 tracking-wide uppercase">
          {stateLabels[state] || "AI Available"}
        </span>
      )}
    </div>
  );
}

export default HastivoAIOrb;
