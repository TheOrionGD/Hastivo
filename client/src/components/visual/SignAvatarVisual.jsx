import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Activity, Layers, Radio } from "lucide-react";
import { cn } from "@/lib/utils";
import { assetUrl } from "@/lib/localEndpointBridge";

/**
 * Enterprise-grade Showcase AI Visual for Hastivo:
 * Features rich 3D neural graphics from showcase-ai:
 * - avatar-kinematics.png
 * - bilateral-conversation.png
 * - spatial-locus.png
 * - vision-tracking.png
 * - dialect-matrix.png
 * - prosodic-voice.png
 * Overlaid with cyber grids, volumetric lighting, and interactive telemetry.
 */

export const SHOWCASE_IMAGES = [
  {
    src: assetUrl("assets/showcase-ai/avatar-kinematics.png"),
    title: "3D Kinematics Avatar Engine",
    subtitle: "Real-time Rigged Joint & SOV Transformation",
    badge: "Kinematics Studio",
  },
  {
    src: assetUrl("assets/showcase-ai/vision-tracking.png"),
    title: "Edge Computer Vision Tracking",
    subtitle: "MediaPipe 21-Point Hand Landmark Detection",
    badge: "Computer Vision",
  },
  {
    src: assetUrl("assets/showcase-ai/spatial-locus.png"),
    title: "Spatial Locus Companion HUD",
    subtitle: "Document Picture-in-Picture Floating Window",
    badge: "Spatial Companion",
  },
  {
    src: assetUrl("assets/showcase-ai/bilateral-conversation.png"),
    title: "Duplex Room Synchronization",
    subtitle: "Simultaneous Sub-80ms Speech & Sign Relay",
    badge: "Duplex Microservice",
  },
  {
    src: assetUrl("assets/showcase-ai/dialect-matrix.png"),
    title: "Multilingual Dialect Matrix",
    subtitle: "ISL Regional Dialects & Multimodal Synthesis",
    badge: "Dialect Matrix",
  },
  {
    src: assetUrl("assets/showcase-ai/prosodic-voice.png"),
    title: "Prosodic Voice & Audio Engine",
    subtitle: "Emotionally Modulated Acoustic Articulation",
    badge: "Acoustic Prosody",
  },
  {
    src: assetUrl("assets/showcase-ai/guest-sign-reference.png"),
    title: "Neural Gesture Recognition Core",
    subtitle: "High-Fidelity Real-time Spatial Hand Landmarks",
    badge: "Sign Recognition",
  },
];

export function SignAvatarVisual({
  className = "",
  label = "Hastivo Interactive Assistant",
  status = "Active Neural Representation",
  variant = "coral",
  interactive = true,
  imageIndex = 0,
}) {
  const [activeIdx, setActiveIdx] = useState(imageIndex);
  const current = SHOWCASE_IMAGES[activeIdx % SHOWCASE_IMAGES.length];

  // Keep activeIdx in sync if imageIndex prop changes
  React.useEffect(() => {
    setActiveIdx(imageIndex);
  }, [imageIndex]);

  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "relative w-full h-full min-h-[200px] sm:min-h-[260px] lg:min-h-[340px] rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col justify-between select-none border border-border shadow-2xl backdrop-blur-2xl group bg-background",
        className,
      )}
    >
      {/* 1. Dynamic Floating Showcase Neural Image Background */}
      <div className="absolute inset-0 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={current.src}
            src={current.src}
            alt={current.title}
            className="w-full h-full object-cover object-center brightness-[0.82] contrast-[1.08] pointer-events-none"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{
              opacity: 1,
              scale: [1.02, 1.08, 1.02],
              y: [-6, 6, -6],
              rotate: [-0.5, 0.5, -0.5],
            }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.6 },
              scale: { duration: 8, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 6, repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 9, repeat: Infinity, ease: "easeInOut" },
            }}
          />
        </AnimatePresence>

        {/* Ambient Floating Shimmer Ray */}
        <motion.div
          animate={{
            x: ["-100%", "200%"],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            repeatDelay: 2,
          }}
          className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent skew-x-12 pointer-events-none"
        />

        {/* Cinematic Vignette & Radial Shadow */}
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(to top, #17191E 0%, rgba(23,25,30,0.4) 55%, rgba(23,25,30,0.2) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(to right, rgba(23,25,30,0.6) 0%, transparent 50%, rgba(23,25,30,0.6) 100%)",
          }}
        />
      </div>

      {/* 2. Cyber/Neural Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(111, 163, 239, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(111, 163, 239, 0.25) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* 3. Top Header Bar: Telemetry & Live Status Badge */}
      <div className="relative z-10 flex items-center justify-between px-3 py-2 sm:p-5 border-b border-white/10 bg-black/30 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-coral opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-coral" />
          </span>
          <span className="text-[10px] sm:text-[11px] font-mono tracking-wider text-white/90 uppercase font-semibold">
            {current.badge}
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 sm:px-2.5 rounded-full bg-white/10 border border-white/15 text-[9px] sm:text-[10px] font-mono text-white/80">
          <Radio className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-coral animate-pulse" />
          <span>60 FPS</span>
        </div>
      </div>

      {/* 4. Center Neural Focal Reticle */}
      <div className="relative z-10 flex flex-col items-center justify-center px-3 py-2 sm:p-6 text-center">
        {/* Pulsing reticle ring with gentle dynamic hover float */}
        <motion.div
          animate={{
            y: [-3, 3, -3],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative w-14 h-14 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full border border-coral/40 bg-coral/10 flex items-center justify-center backdrop-blur-md shadow-2xl"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
            className="absolute inset-1 rounded-full border border-dashed border-coral/60"
          />
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-2 sm:inset-3 rounded-full bg-gradient-to-tr from-coral/20 to-blue/20"
          />

          {/* Center Avatar Glyph */}
          <svg
            className="w-7 h-7 sm:w-11 sm:h-11 md:w-12 md:h-12 text-coral relative z-10"
            viewBox="0 0 64 64"
            fill="none"
          >
            <circle cx="32" cy="20" r="10" stroke="currentColor" strokeWidth="2.5" />
            <line
              x1="26"
              y1="20"
              x2="38"
              y2="20"
              stroke="#6fa3ef"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M18 52 C18 40, 24 34, 32 34 C40 34, 46 40, 46 52"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M26 38 L22 46 M38 38 L42 46"
              stroke="#ffc107"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          {/* Orbital indicator dot */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 rounded-full"
          >
            <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-coral shadow-[0_0_10px_#ff6f61]" />
          </motion.div>
        </motion.div>

        {/* Title Badges */}
        <div className="mt-3 sm:mt-4 flex flex-col items-center gap-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 rounded-full bg-black/60 border border-white/15 text-[11px] sm:text-xs font-semibold text-white shadow-md backdrop-blur-md">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-coral" />
            <span>{current.title}</span>
          </div>
          <p className="text-[10px] sm:text-[11px] font-mono text-blue/90 flex items-center gap-1.5 mt-0.5">
            <Activity className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-coral" />
            <span>{current.subtitle}</span>
          </p>
        </div>
      </div>

      {/* 5. Bottom Interactive Dial & Watermark */}
      <div className="relative z-10 p-3 sm:p-4 border-t border-white/10 bg-black/40 backdrop-blur-md flex items-center justify-between">
        <div className="text-[9px] sm:text-[10px] font-mono text-white/40 tracking-[0.15em] sm:tracking-[0.2em] uppercase">
          HASTIVO • NEURAL SIGN SYNTHESIS
        </div>

        {/* Thumbnail Selector Dots / Buttons */}
        {interactive && (
          <div className="flex items-center gap-1.5">
            {SHOWCASE_IMAGES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`Showcase view ${idx + 1}`}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  activeIdx === idx
                    ? "w-6 bg-coral shadow-[0_0_8px_#ff6f61]"
                    : "w-2 bg-white/20 hover:bg-white/40",
                )}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SignAvatarVisual;
