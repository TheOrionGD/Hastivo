import React from "react";
import { motion } from "framer-motion";
import { Sparkles, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * High-fidelity AI-generated Sign Language Visual for Hastivo.
 * Replaces the heavy 3D avatar on non-realtime screens with an ultra-responsive,
 * animated AI avatar visual illustration with ambient lighting and neural pulses.
 */
export function SignAvatarVisual({
  className = "",
  label = "Hastivo AI Sign Language Assistant",
  status = "Active Neural Representation",
  variant = "coral", // "coral" | "blue" | "dark"
}) {
  const glowVariants = {
    coral: "from-coral/30 via-coral/10 to-transparent shadow-coral/20",
    blue: "from-blue/30 via-blue/10 to-transparent shadow-blue/20",
    dark: "from-charcoal/40 via-surface/30 to-transparent",
  };

  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "relative w-full h-full min-h-[280px] rounded-3xl overflow-hidden flex items-center justify-center select-none bg-gradient-to-b from-surface/80 via-surface/40 to-surface/90 border border-border/80 shadow-2xl backdrop-blur-xl group",
        className
      )}
    >
      {/* Background ambient radial glow */}
      <motion.div
        animate={{
          scale: [1, 1.12, 1],
          opacity: [0.35, 0.6, 0.35],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className={cn(
          "absolute -inset-10 rounded-full bg-gradient-to-tr blur-3xl pointer-events-none",
          glowVariants[variant] || glowVariants.coral
        )}
      />

      {/* Cyber/Neural Grid Backdrop */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255, 122, 89, 0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 122, 89, 0.15) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Center AI Avatar Silhouette & Signing Gesture Art */}
      <div className="relative z-10 flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          animate={{
            y: [-3, 3, -3],
          }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          className="relative mb-5"
        >
          {/* Outer Ring */}
          <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-gradient-to-tr from-coral/20 via-coral/10 to-blue/20 border border-coral/40 flex items-center justify-center shadow-xl backdrop-blur-md relative">
            {/* Spinning focal ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
              className="absolute inset-1 rounded-full border border-dashed border-coral/50"
            />

            {/* AI Avatar Face & Sign Gestures SVG */}
            <svg
              className="w-16 h-16 sm:w-20 sm:h-20 text-coral"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Head Silhouette */}
              <circle cx="32" cy="18" r="10" stroke="currentColor" strokeWidth="2.5" />
              {/* Expressive Visor Line */}
              <motion.line
                x1="26"
                y1="18"
                x2="38"
                y2="18"
                stroke="#60A5FA"
                strokeWidth="2.5"
                strokeLinecap="round"
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              {/* Upper Torso */}
              <path
                d="M20 40 C 20 32, 44 32, 44 40"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Animated Signing Hands */}
              <motion.path
                d="M16 38 C 12 30, 20 22, 24 28"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                animate={{
                  d: [
                    "M16 38 C 12 30, 20 22, 24 28",
                    "M16 34 C 14 26, 22 24, 25 30",
                    "M16 38 C 12 30, 20 22, 24 28",
                  ],
                }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.path
                d="M48 38 C 52 30, 44 22, 40 28"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                animate={{
                  d: [
                    "M48 38 C 52 30, 44 22, 40 28",
                    "M48 34 C 50 26, 42 24, 39 30",
                    "M48 38 C 52 30, 44 22, 40 28",
                  ],
                }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
            </svg>

            {/* Glowing neural node */}
            <span className="absolute bottom-2 right-2 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-coral opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-coral" />
            </span>
          </div>
        </motion.div>

        {/* Status Pills */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface/90 border border-border text-xs font-semibold text-foreground shadow-sm mb-1.5">
          <Sparkles className="w-3.5 h-3.5 text-coral" />
          <span>{label}</span>
        </div>
        <p className="text-[11px] font-mono text-text-3 flex items-center gap-1">
          <Activity className="w-3 h-3 text-blue" />
          <span>{status}</span>
        </p>
      </div>

      {/* Floating subtle telemetry label in corner */}
      <div className="absolute bottom-3 left-4 text-[10px] font-mono text-text-3 opacity-60">
        HASTIVO • NEURAL SIGN SYNTHESIS
      </div>
    </div>
  );
}

export default SignAvatarVisual;
