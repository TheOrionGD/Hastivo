import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Award, Layers, X } from "lucide-react";
import { useTutorial } from "@/context/TutorialContext";

/**
 * Live Halftone Eclipse Canvas using Hastivo's existing palette (coral, blue, yellow).
 */
function EclipseHalftoneCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let time = 0;
    const w = 320;
    const h = 240;
    canvas.width = w;
    canvas.height = h;

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const step = 6;
      const cx = w * 0.62;
      const cy = h * 0.36;
      const r = 38;

      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const dx = x - cx;
          const dy = y - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Eclipse ring + reflection shimmer below
          let intensity = 0;
          if (dist > r - 6 && dist < r + 26) {
            const ring = 1 - Math.abs(dist - (r + 4)) / 24;
            const pulse = 0.8 + 0.2 * Math.sin(time * 1.4 + Math.atan2(dy, dx) * 2);
            intensity = Math.max(0, ring * pulse);
          } else if (y > h * 0.56 && Math.abs(dx) < 52) {
            const wave = Math.sin(y * 0.25 - time * 2.2) * 0.5 + 0.5;
            const fade = 1 - (y - h * 0.56) / (h * 0.44);
            intensity = Math.max(0, wave * fade * (1 - Math.abs(dx) / 56) * 0.85);
          }

          if (intensity > 0.08) {
            const dotR = intensity * 2.4;
            ctx.fillStyle =
              intensity > 0.65
                ? `rgba(255, 212, 59, ${intensity.toFixed(2)})`
                : `rgba(255, 107, 107, ${(intensity * 0.9).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(x, y, dotR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      time += 0.03;
      rafId = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute right-0 top-0 h-56 w-72 opacity-90 sm:h-64 sm:w-80"
    />
  );
}

/**
 * Giant dot-matrix wordmark that ignites under the cursor.
 */
function DotMatrixWordmark({ text = "HASTIVO" }) {
  const [cursor, setCursor] = useState({ x: -999, y: -999 });

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      onMouseLeave={() => setCursor({ x: -999, y: -999 })}
      className="relative mt-6 select-none overflow-hidden border-t border-white/10 pt-4"
    >
      <div
        className="font-display text-5xl sm:text-7xl font-black tracking-[0.18em] text-center uppercase text-transparent bg-clip-text transition-all duration-150"
        style={{
          backgroundImage:
            cursor.x > 0
              ? `radial-gradient(circle 140px at ${cursor.x}px ${cursor.y}px, #ff6b6b, #4dabf7 55%, rgba(255,255,255,0.12) 100%)`
              : "linear-gradient(to bottom, rgba(255,255,255,0.22), rgba(255,255,255,0.05))",
          WebkitBackgroundClip: "text",
        }}
      >
        {text}
      </div>
    </div>
  );
}

/**
 * FeatureTutorialModal — Umbra-inspired dark halftone intro section
 * using Hastivo's existing color palette.
 */
export function FeatureTutorialModal({ feature, isReplay = false, onClose, onOpenDocs }) {
  const { completeTutorial } = useTutorial();
  const [activeLogIndex, setActiveLogIndex] = useState(0);

  const steps = feature?.steps || [];

  useEffect(() => {
    if (!steps.length) return undefined;
    const id = window.setInterval(() => {
      setActiveLogIndex((prev) => (prev + 1) % steps.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [steps.length]);

  if (!feature) return null;

  const Icon = feature.icon || Layers;

  const handleGetStarted = async () => {
    await completeTutorial(feature.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-background/80 backdrop-blur-xl"
        onClick={isReplay ? onClose : undefined}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -10 }}
        transition={{ type: "spring", damping: 26, stiffness: 320 }}
        className="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-[2rem] border border-white/20 bg-white/[0.06] p-6 sm:p-8 text-foreground backdrop-blur-2xl shadow-[0_8px_40px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.22)]"
      >
        <EclipseHalftoneCanvas />

        {isReplay && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tutorial"
            className="absolute right-5 top-5 z-20 rounded-full border border-white/15 bg-white/5 p-2 text-text-2 hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        {/* Top Hero: Title + Night-Shift CTA */}
        <div className="relative z-10 max-w-lg space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-coral/30 bg-coral/10 px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-coral">
            <Icon className="h-3.5 w-3.5" />
            <span>{feature.category || "Workspace Overview"}</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
            {feature.title}
          </h2>

          <p className="text-sm leading-relaxed text-text-2">
            {feature.whatItDoes || feature.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleGetStarted}
              className="inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 text-sm font-semibold text-charcoal transition-opacity hover:opacity-90"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            {onOpenDocs && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDocs(feature.id);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-white/10"
              >
                <BookOpen className="h-4 w-4 text-blue" />
                <span>Learn More (Full Docs)</span>
              </button>
            )}
          </div>
        </div>

        {/* Middle Row: Rotating Step Log + Why It Matters + XP Reward */}
        <div className="relative z-10 mt-8 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-coral">
              <span className="h-2 w-2 rounded-full bg-coral animate-pulse" />
              <span>Live Guide · {steps.length} Steps</span>
            </div>
            {steps[activeLogIndex] && (
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 font-mono text-xs">
                <div className="text-foreground font-semibold">
                  0{activeLogIndex + 1} · {steps[activeLogIndex].title}
                </div>
                <div className="mt-1 text-text-2">{steps[activeLogIndex].description}</div>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-blue">
                Why It Matters
              </div>
              <p className="mt-1 text-xs leading-relaxed text-text-2">{feature.whyItMatters}</p>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-text-2">
                <Award className="h-3.5 w-3.5 text-yellow" />
                {isReplay ? "Tutorial Replay" : "First-Time Introduction Reward"}
              </span>
              <span className="font-mono font-semibold text-coral">
                {isReplay ? "Completed" : "+5 XP"}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom: Giant Dot-Matrix Wordmark */}
        <DotMatrixWordmark text="HASTIVO" />
      </motion.div>
    </div>
  );
}
