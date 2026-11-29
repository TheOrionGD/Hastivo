import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Award, CheckCircle, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { TypewriterText, NumberFlow, BorderBeam } from "@/components/ui/smoothui";

const BG_VIDEO_SRC = "https://res.cloudinary.com/b4qngi2o/video/upload/v1793781030/bg.mp4";

/**
 * XPMilestoneCelebrationModal
 *
 * Cinematic simulation upon reaching 100, 200, 300... XP intervals.
 * - Background video from landing page playing behind frosted blur glass.
 * - Glass card with gyro tilt and neon border beam.
 * - Typewriter text animation explaining the milestone.
 * - HTML5 canvas firework and cracker burst simulation with zero mock dependencies.
 * - Synthesized celebratory chime using the browser Web Audio API.
 */
export function XPMilestoneCelebrationModal({ milestone, onClose }) {
  const canvasRef = useRef(null);

  // Synthesized harmonic celebration chime
  useEffect(() => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        const ctx = new AudioContext();
        const now = ctx.currentTime;
        const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6 major arpeggio
        freqs.forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, now + idx * 0.12);
          gain.gain.setValueAtTime(0.001, now + idx * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.2, now + idx * 0.12 + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.8);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.12);
          osc.stop(now + idx * 0.12 + 0.85);
        });
      }
    } catch {}
  }, []);

  // HTML5 Canvas Firework Cracker Burst Simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    const particles = [];
    const colors = ["#ff6b4a", "#38bdf8", "#fbbf24", "#34d399", "#f43f5e", "#a855f7"];

    // Spawn 3 firework burst clusters
    const spawnBurst = (x, y) => {
      for (let i = 0; i < 45; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          decay: Math.random() * 0.015 + 0.01,
          radius: Math.random() * 3 + 1.5,
        });
      }
    };

    spawnBurst(width * 0.3, height * 0.4);
    spawnBurst(width * 0.7, height * 0.35);
    setTimeout(() => spawnBurst(width * 0.5, height * 0.3), 300);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06; // Gravity
        p.vx *= 0.98;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.restore();
      }

      if (particles.length > 0) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Background Video with Backdrop Blur */}
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover scale-105"
          src={BG_VIDEO_SRC}
        />
        <div className="absolute inset-0 bg-background/70 backdrop-blur-md" />
      </div>

      {/* Cracker & Firework Burst Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none -z-10" />

      {/* Glass Card Reward Presentation */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="w-full max-w-lg"
      >
        <GlassCard
          hoverTilt={true}
          borderBeam={true}
          className="relative overflow-hidden p-8 sm:p-10 text-center space-y-6 shadow-2xl bg-background/85 backdrop-blur-2xl border-white/20"
        >
          {/* Milestone Badge Glow */}
          <div className="mx-auto w-20 h-20 rounded-3xl bg-gradient-to-tr from-coral to-coral/80 flex items-center justify-center text-charcoal shadow-lg shadow-coral/30">
            <Award className="w-10 h-10 animate-bounce" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-coral/10 border border-coral/30 text-coral font-mono text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Milestone Unlocked
            </span>
            <h2 className="text-3xl font-display font-bold text-foreground">
              <NumberFlow value={milestone} /> Experience Points Achieved!
            </h2>
          </div>

          {/* SmoothUI Typewriter Text Animation */}
          <div className="min-h-[60px] text-muted-foreground text-sm leading-relaxed font-sans px-2">
            <TypewriterText
              text={`Outstanding progress on Hastivo! You have reached the ${milestone} XP milestone, elevating your relative JEE percentile standing and unlocking high-tier communicative autonomy.`}
              speed={28}
            />
          </div>

          {/* Action Trigger */}
          <div className="pt-2">
            <GlassButton
              variant="primary"
              magnetic={true}
              onClick={onClose}
              className="w-full py-3.5 text-sm font-semibold flex items-center justify-center gap-2"
            >
              <span>Continue Workspace Journey</span>
              <ArrowRight className="w-4 h-4" />
            </GlassButton>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
