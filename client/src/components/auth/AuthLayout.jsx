import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";

const EASE = [0.22, 1, 0.36, 1];

function VisualPanel({ headline, support }) {
  const reduce = useReducedMotion();
  return (
    <motion.section
      aria-label="About Hastivo"
      className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-10 lg:p-12 text-white h-full"
      initial={reduce ? false : { opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      {/* 1. Cinematic Architectural Background Art (Fitted at Background, No Avatar Icon) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Dynamic Showcase Background Image */}
        <motion.img
          src="/assets/showcase-ai/avatar-kinematics.png"
          alt="Hastivo Neural Sign Architecture"
          className="w-full h-full object-cover object-center brightness-[0.42] contrast-[1.12]"
          animate={{
            scale: [1.02, 1.06, 1.02],
            y: [-4, 4, -4],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Ambient VisionOS Gradients and Cyber Lines */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/60 to-[#060913]/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060913]/80 via-transparent to-[#060913]/80" />

        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-35"
          viewBox="0 0 800 900"
          preserveAspectRatio="xMidYMid slice"
        >
          <path
            d="M-40 640 C 200 480, 380 760, 560 560 S 760 380, 880 460"
            fill="none"
            stroke="var(--brand-coral)"
            strokeWidth="1.5"
            opacity="0.6"
          />
          <path
            d="M-40 700 C 180 600, 420 840, 600 640 S 780 480, 880 560"
            fill="none"
            stroke="var(--brand-blue)"
            strokeWidth="1.5"
            opacity="0.5"
          />
        </svg>
      </div>

      {/* Top Header Badge */}
      <div className="relative z-10 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 rounded-full border border-coral/30 bg-coral/10 px-3 py-1 text-xs font-mono font-semibold tracking-[0.15em] uppercase text-coral backdrop-blur-md">
          <Sparkles size={12} />
          Hastivo Portal
        </span>
        <span className="text-[10px] font-mono tracking-widest uppercase text-text-3 border border-white/10 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md">
          Client-First
        </span>
      </div>

      {/* Middle Text Narrative */}
      <div className="relative z-10 my-auto py-10 space-y-6">
        <AnimatedHeading
          as="h1"
          className="font-display max-w-[12ch] text-[clamp(2.2rem,4.5vw,4.2rem)] font-medium leading-[1.02] tracking-[-0.03em] text-white"
        >
          {headline}
        </AnimatedHeading>
        <p className="max-w-md text-base sm:text-lg text-text-2 font-normal leading-relaxed">
          {support}
        </p>

        {/* Feature Highlights Grid */}
        <div className="pt-6 border-t border-white/10 grid grid-cols-2 gap-4">
          <div>
            <span className="font-display text-2xl font-bold text-white block">7 Languages</span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-text-3">
              Regional Dialects
            </span>
          </div>
          <div>
            <span className="font-display text-2xl font-bold text-coral block">
              Zero Special Gear
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-text-3">
              Standard Devices
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Trust Badge */}
      <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between font-mono text-xs text-text-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-coral" />
          <span>Biometric Volatile RAM Security</span>
        </div>
        <span>WCAG 2.2 AA</span>
      </div>
    </motion.section>
  );
}

/**
 * Split composition shared by sign in, registration and recovery with VisionOS frosted glass card aesthetic:
 * - Contained inside a max-w component card (not full-fit bleed edge-to-edge).
 * - Column 1 is fixed and does not scroll when entering form data.
 * - Column 2 contains its own internal scrollbar for form data entry.
 * - Global footer is fully reachable when scrolling down to bottom.
 */
export function AuthLayout({ headline, support, children, contained = true }) {
  return (
    <div className="w-full flex flex-col items-center justify-center px-4 sm:px-6 md:px-10 py-12 md:py-16">
      {/* VisionOS Floating Container Card */}
      <div
        className="w-full max-w-[1240px] rounded-[32px] md:rounded-[40px] border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.65)] overflow-hidden backdrop-blur-3xl grid grid-cols-1 lg:grid-cols-12 min-h-[640px] lg:h-[720px] transition-all"
        style={{
          background:
            "radial-gradient(ellipse at 50% 20%, rgba(15, 23, 42, 0.88), rgba(7, 10, 19, 0.96))",
        }}
      >
        {/* COLUMN 1: LEFT PANEL (Fixed, No Scrolling, Image at Background) */}
        <div className="lg:col-span-6 border-b lg:border-b-0 lg:border-r border-white/10 h-full relative overflow-hidden flex flex-col">
          <VisualPanel headline={headline} support={support} />
        </div>

        {/* COLUMN 2: RIGHT PANEL (Data Entry, Independent Scrolling, VisionOS Form Panel) */}
        <section className="lg:col-span-6 relative flex flex-col h-full bg-[#0a0f1d]/50 backdrop-blur-2xl overflow-hidden">
          {/* Internal Sticky Header */}
          <div className="shrink-0 flex items-center justify-between p-6 sm:p-8 border-b border-white/5 bg-black/20 backdrop-blur-md z-20">
            <Link to="/" className="flex items-center gap-3" aria-label="Hastivo home">
              <BrandMark size={32} />
              <span className="font-display text-lg font-medium tracking-tight text-white">
                Hastivo
              </span>
            </Link>
            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="link-action text-sm text-text-2 hover:text-white transition-colors"
              >
                <ArrowLeft size={16} /> Home
              </Link>
              <ThemeSwitch />
            </div>
          </div>

          {/* Column 2 Dedicated Scrollable Content Container (Native smooth scroll) */}
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 lg:p-12 no-scrollbar">
            <div className="mx-auto flex w-full max-w-md flex-col justify-center py-2">
              {children}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } },
};
export const rise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};
