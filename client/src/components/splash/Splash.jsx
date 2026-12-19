import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";
import { Mic, Languages, Users, Globe } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1];
const DURATION_MS = 5000;

/**
 * Custom Sign/Ear Accessibility Icon matching the left symbol in the reference
 */
function EarSignIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 4-3 6-4 8.5" />
      <path d="M14 11a3 3 0 0 1-2.5 4.5" />
      <path d="M4 19.5c1.5 1 4 1.5 6.5.5" />
    </svg>
  );
}

/**
 * Exact Pixel-Perfect Cinematic Splash Screen Replication:
 * 1. Deep Midnight Navy space background (#17191E / #17191E)
 * 2. Subtle Dot-Matrix World Map across upper background
 * 3. Layer-by-layer animated Hastivo Brand Icon:
 *    - Ambient neon glow backplate
 *    - Coral/salmon upper curved arc drawing in
 *    - Cerulean/sky-blue lower curved arc drawing in
 *    - Amber glowing center circular core scaling up
 * 4. Crisp White "Hastivo™" wordmark with custom letterforms
 * 5. Subtitle: "Vibrant Connections Through [Language in Coral] [Colors in Cerulean]"
 * 6. Smooth animated gradient progress loading bar:
 *    - #ff6f61 (coral) -> #FF6F61 (violet) -> #6FA3EF (cyan)
 *    - Followed by "Initializing your experience..."
 * 7. Glowing curved horizon line (earth curvature effect) at the bottom
 * 8. Flowing blue and violet neon ribbons sweeping from edges over the horizon
 * 9. Five iconic accessibility & communication symbols separated by fine vertical rules:
 *    [Sign/Ear] | [Microphone] | [Translate 文A] | [Group Community] | [Global Globe]
 * 10. Bottom metadata: "HASTIVO • ACCESSIBLE • INCLUSIVE • GLOBAL"
 */
export function Splash({ onDone }) {
  const [open, setOpen] = useState(true);
  const reduced = usePrefersReducedMotion();

  // Keyboard dismiss & timer (start countdown only after page/assets are ready and first frame paints)
  useEffect(() => {
    let id;
    let rafId;
    const startTimer = () => {
      rafId = window.requestAnimationFrame(() => {
        id = window.setTimeout(() => setOpen(false), reduced ? 600 : DURATION_MS);
      });
    };

    if (document.readyState === "complete") {
      startTimer();
    } else {
      window.addEventListener("load", startTimer, { once: true });
    }

    const onKey = (e) => (e.key === "Escape" || e.key === "Enter") && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("load", startTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (id) window.clearTimeout(id);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [reduced]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {open && (
        <motion.div
          key="splash"
          role="dialog"
          aria-label="Hastivo introduction"
          className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden bg-background text-foreground select-none"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02, transition: { duration: 0.35, ease: EASE } }}
        >
          {/* ============================================================== */}
          {/* LAYER 1: Subtle Dotted World Map & Ambient Radial Lighting     */}
          {/* ============================================================== */}
          <motion.div
            initial={{ opacity: 0.7, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: EASE }}
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {/* Top Center Ambient Radial Glow */}
            <motion.div
              initial={{ opacity: 0.5, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.0, ease: EASE }}
              className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-gradient-to-b from-blue/25 via-coral/15 to-transparent blur-[120px] pointer-events-none"
            />

            {/* Dotted Global Map Pattern Canvas */}
            <motion.svg
              initial={{ opacity: 0.16 }}
              animate={{ opacity: 0.24 }}
              transition={{ duration: 0.9, ease: EASE }}
              className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] max-w-none h-[500px]"
              viewBox="0 0 1000 450"
              fill="none"
            >
              <defs>
                <pattern
                  id="dotGrid"
                  x="0"
                  y="0"
                  width="12"
                  height="12"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="2" cy="2" r="1.1" fill="var(--brand-blue)" />
                </pattern>
                {/* World Map Landmass Mask Clustered Silhouettes */}
                <mask id="worldMask">
                  {/* North America */}
                  <ellipse cx="230" cy="140" rx="95" ry="65" fill="var(--foreground)" />
                  <ellipse cx="170" cy="100" rx="60" ry="40" fill="var(--foreground)" />
                  {/* South America */}
                  <ellipse cx="320" cy="290" rx="55" ry="90" fill="var(--foreground)" />
                  {/* Europe */}
                  <ellipse cx="510" cy="120" rx="50" ry="40" fill="var(--foreground)" />
                  <ellipse cx="560" cy="100" rx="45" ry="30" fill="var(--foreground)" />
                  {/* Africa */}
                  <ellipse cx="525" cy="240" rx="65" ry="85" fill="var(--foreground)" />
                  {/* Asia & India */}
                  <ellipse cx="690" cy="145" rx="120" ry="70" fill="var(--foreground)" />
                  <ellipse cx="680" cy="210" rx="45" ry="50" fill="var(--foreground)" />{" "}
                  {/* Indian Subcontinent */}
                  <ellipse cx="800" cy="170" rx="70" ry="55" fill="var(--foreground)" />
                  {/* Australia */}
                  <ellipse cx="840" cy="320" rx="55" ry="45" fill="var(--foreground)" />
                </mask>
              </defs>
              {/* Dotted World Map bounded by continent masks */}
              <rect width="1000" height="450" fill="url(#dotGrid)" mask="url(#worldMask)" />
              {/* Interconnecting Flight & Data Nodes */}
              <g stroke="var(--brand-blue)" strokeWidth="0.75" opacity="0.4" strokeDasharray="3 4">
                <path d="M230 140 Q 370 80, 510 120" fill="none" />
                <path d="M510 120 Q 600 130, 680 210" fill="none" />
                <path d="M680 210 Q 760 250, 840 320" fill="none" />
                <path d="M525 240 Q 600 220, 680 210" fill="none" />
              </g>
              <circle cx="230" cy="140" r="2.5" fill="var(--brand-coral)" />
              <circle cx="510" cy="120" r="2.5" fill="var(--brand-blue)" />
              <circle cx="680" cy="210" r="3.5" fill="var(--brand-yellow)" /> {/* India Node */}
              <circle cx="840" cy="320" r="2.5" fill="var(--brand-blue)" />
            </motion.svg>
          </motion.div>

          {/* Top spacer */}
          <div className="w-full pt-8" />

          {/* ============================================================== */}
          {/* LAYER 2: Center Stage — Animated Logo & Typography            */}
          {/* ============================================================== */}
          <div className="relative z-20 flex flex-col items-center text-center px-4 max-w-xl mx-auto my-auto">
            {/* Layer-by-Layer Animated Logo Construction */}
            <div className="relative w-36 h-36 sm:w-44 sm:h-44 mb-6 flex items-center justify-center">
              {/* Layer 0: Ambient Backlight Glow */}
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: [0.4, 0.75, 0.4], scale: [0.9, 1.15, 0.9] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-0 rounded-full bg-gradient-to-tr from-coral/30 via-blue/35 to-yellow/20 blur-2xl pointer-events-none"
              />

              {/* Vector Logo Drawing One Layer After Another */}
              <svg className="w-32 h-32 sm:w-40 sm:h-40 overflow-visible" viewBox="0 0 100 100" fill="none">
                <defs>
                  {/* Coral Gradient for Upper Hand Arc */}
                  <linearGradient id="coralArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--brand-coral)" />
                    <stop offset="100%" stopColor="var(--brand-coral)" />
                  </linearGradient>

                  {/* Blue Gradient for Lower Hand Arc */}
                  <linearGradient id="blueArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--brand-blue)" />
                    <stop offset="100%" stopColor="var(--brand-blue)" />
                  </linearGradient>

                  {/* Yellow Core Gradient */}
                  <radialGradient id="amberCoreGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="var(--brand-yellow)" />
                    <stop offset="60%" stopColor="var(--brand-yellow)" />
                    <stop offset="100%" stopColor="var(--brand-yellow)" />
                  </radialGradient>

                  <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow
                      dx="0"
                      dy="0"
                      stdDeviation="3"
                      floodColor="var(--brand-coral)"
                      floodOpacity="0.4"
                    />
                  </filter>
                  <filter id="glowBlue" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow
                      dx="0"
                      dy="0"
                      stdDeviation="3"
                      floodColor="var(--brand-blue)"
                      floodOpacity="0.4"
                    />
                  </filter>
                </defs>

                {/* Layer 1: Coral Upper Arc (Draws first) */}
                <motion.path
                  d="M26 62 C 23 38, 42 22, 63 26 C 69 27, 72 32, 67 36 C 53 44, 38 46, 32 60 C 30 65, 27 65, 26 62 Z"
                  fill="url(#coralArcGrad)"
                  filter="url(#glowEffect)"
                  initial={{ opacity: 0.2, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.65, ease: EASE, delay: 0.05 }}
                />

                {/* Layer 2: Blue Lower Arc (Draws second) */}
                <motion.path
                  d="M74 38 C 77 62, 58 78, 37 74 C 31 73, 28 68, 33 64 C 47 56, 62 54, 68 40 C 70 35, 73 35, 74 38 Z"
                  fill="url(#blueArcGrad)"
                  filter="url(#glowBlue)"
                  initial={{ opacity: 0.2, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.65, ease: EASE, delay: 0.2 }}
                />

                {/* Layer 3: Amber Center Sun Core (Pops up third) */}
                <motion.circle
                  cx="50"
                  cy="50"
                  r="7.5"
                  fill="url(#amberCoreGrad)"
                  initial={{ scale: 0.4, opacity: 0.2 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1], delay: 0.35 }}
                  style={{
                    filter: "drop-shadow(0 0 8px color-mix(in oklab, var(--brand-yellow) 75%, transparent))",
                  }}
                />
              </svg>
            </div>

            {/* Layer 4: "Hastivo™" Crisp Wordmark */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.8 }}
              className="flex items-baseline justify-center gap-1"
            >
              <h1 className="text-5xl sm:text-6xl font-sans font-semibold tracking-[-0.03em] text-foreground">
                Hastivo
              </h1>
              <span className="text-xs font-sans text-text-2 font-normal">™</span>
            </motion.div>

            {/* Layer 5: Subtitle Text with Color Accents */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 1.0 }}
              className="mt-3 text-sm sm:text-base font-sans tracking-wide text-text-2"
            >
              Vibrant Connections Through{" "}
              <span className="text-coral font-medium">
                Language
              </span>{" "}
              <span className="text-blue font-medium">
                Colors
              </span>
            </motion.p>

            {/* Layer 6: Animated Loading Bar (System Brand Gradient) */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 1.15 }}
              className="mt-8 w-72 sm:w-80 flex flex-col items-center"
            >
              {/* Outer Progress Track */}
              <div className="relative h-2 w-full rounded-full bg-surface overflow-hidden p-[1px] border border-border shadow-inner">
                {/* Active Colored Fill with Rounded Cap */}
                <motion.div
                  className="h-full rounded-full relative"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  style={{
                    background:
                      "linear-gradient(90deg, var(--brand-coral) 0%, var(--brand-yellow) 50%, var(--brand-blue) 100%)",
                  }}
                  transition={{ ease: "easeOut", duration: reduced ? 0.5 : 1.5 }}
                >
                  {/* Subtle Light Beam */}
                  <motion.div
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-foreground/50 to-transparent skew-x-12"
                  />
                </motion.div>
              </div>

              {/* Status Caption */}
              <p className="mt-3 text-[11px] font-sans text-text-2 tracking-wide">
                Initializing your experience...
              </p>
            </motion.div>
          </div>

          {/* ============================================================== */}
          {/* LAYER 3: Horizon Curvature, Neon Flow Ribbons, & Symbols       */}
          {/* ============================================================== */}
          <div className="relative z-20 w-full flex flex-col items-center pb-8 overflow-hidden">
            {/* Glowing Earth Curvature Horizon Line */}
            <div className="pointer-events-none absolute bottom-12 inset-x-0 h-44 overflow-hidden">
              {/* Horizon Blue Arc */}
              <svg
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1800px] h-36"
                viewBox="0 0 1800 140"
                fill="none"
              >
                <path
                  d="M0 140 Q 900 30, 1800 140"
                  stroke="var(--brand-blue)"
                  strokeWidth="2.5"
                  strokeOpacity="0.85"
                />
                <path
                  d="M0 140 Q 900 30, 1800 140"
                  stroke="var(--brand-blue)"
                  strokeWidth="8"
                  strokeOpacity="0.25"
                  className="blur-sm"
                />
              </svg>

              {/* Left Blue Glowing Wave Ribbon */}
              <motion.svg
                className="absolute -bottom-6 left-0 w-1/2 h-40"
                viewBox="0 0 700 160"
                fill="none"
              >
                <path
                  d="M-50 140 C 200 40, 450 120, 650 90"
                  stroke="var(--brand-blue)"
                  strokeWidth="2"
                  strokeOpacity="0.65"
                />
                <path
                  d="M-50 160 C 220 70, 480 130, 680 85"
                  stroke="var(--brand-yellow)"
                  strokeWidth="1.5"
                  strokeOpacity="0.45"
                />
              </motion.svg>

              {/* Right Coral Wave Ribbon */}
              <motion.svg
                className="absolute -bottom-6 right-0 w-1/2 h-40"
                viewBox="0 0 700 160"
                fill="none"
              >
                <path
                  d="M750 140 C 500 40, 250 120, 50 90"
                  stroke="var(--brand-coral)"
                  strokeWidth="2"
                  strokeOpacity="0.65"
                />
                <path
                  d="M750 160 C 480 70, 220 130, 20 85"
                  stroke="var(--brand-blue)"
                  strokeWidth="1.5"
                  strokeOpacity="0.5"
                />
              </motion.svg>
            </div>

            {/* 5 Iconic Accessibility & Communication Symbols */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE, delay: 1.1 }}
              className="relative z-30 flex items-center justify-center gap-4 sm:gap-6 text-text-2"
            >
              {/* 1. Sign / Ear Accessibility */}
              <div
                className="p-1 text-foreground hover:text-coral transition-colors"
                title="Deaf & Sign Accessibility"
              >
                <EarSignIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>

              {/* Separator */}
              <span className="h-3.5 w-px bg-border" />

              {/* 2. Microphone / Speech */}
              <div
                className="p-1 text-foreground hover:text-coral transition-colors"
                title="Speech & Audio Recognition"
              >
                <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>

              {/* Separator */}
              <span className="h-3.5 w-px bg-border" />

              {/* 3. Multi-Language / Translate */}
              <div
                className="p-1 text-foreground hover:text-coral transition-colors"
                title="Universal Language Translation"
              >
                <Languages className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>

              {/* Separator */}
              <span className="h-3.5 w-px bg-border" />

              {/* 4. Community / Inclusion */}
              <div
                className="p-1 text-foreground hover:text-coral transition-colors"
                title="Inclusive Community"
              >
                <Users className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>

              {/* Separator */}
              <span className="h-3.5 w-px bg-border" />

              {/* 5. Global Globe */}
              <div
                className="p-1 text-foreground hover:text-coral transition-colors"
                title="Global Worldwide Network"
              >
                <Globe className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </motion.div>

            {/* Bottom Metadata */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.65 }}
              transition={{ duration: 0.6, delay: 1.3 }}
              className="relative z-30 mt-3 text-[10px] sm:text-[11px] font-mono tracking-[0.25em] text-text-2 uppercase"
            >
              HASTIVO &nbsp;•&nbsp; ACCESSIBLE &nbsp;•&nbsp; INCLUSIVE &nbsp;•&nbsp; GLOBAL
            </motion.p>
          </div>

          {/* Subtle Skip Button */}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute top-6 right-6 z-40 rounded-full px-4 py-1.5 text-xs font-mono text-foreground/40 hover:text-foreground/80 hover:bg-foreground/5 transition-all"
          >
            Skip (Esc)
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Splash;
