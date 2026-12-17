import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ShieldCheck, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";
import { assetUrl } from "@/lib/localEndpointBridge";
import { SMOOTHUI_EASE } from "@/lib/smoothui-transitions";
import { AuroraCurtain, BorderBeam } from "@/components/ui/smoothui";

const EASE = SMOOTHUI_EASE;

function VisualPanel({ headline, support }) {
  const reduce = useReducedMotion();
  return (
    <motion.section
      aria-label="About Hastivo"
      className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-10 lg:p-12 text-foreground h-full bg-background-2/85 dark:bg-background/90 transition-colors duration-500"
      initial={reduce ? false : { opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      {/* 1. Architectural Background Art blended with the Landing Page palette */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.img
          src={assetUrl("assets/showcase-ai/avatar-kinematics.png")}
          alt="Hastivo Neural Sign Architecture"
          className="w-full h-full object-cover object-center opacity-15 dark:opacity-35 contrast-[1.08]"
          animate={
            reduce
              ? {}
              : {
                  scale: [1.02, 1.06, 1.02],
                  y: [-4, 4, -4],
                }
          }
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Theme-adaptive Landing Page Gradients */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, var(--background-2) 8%, color-mix(in oklab, var(--background-2) 72%, transparent) 55%, color-mix(in oklab, var(--background) 55%, transparent) 100%)",
          }}
        />
        <div
          className="absolute -top-24 -left-24 h-72 w-72 rounded-full blur-[90px] opacity-30"
          style={{
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--brand-coral) 45%, transparent), transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full blur-[90px] opacity-25"
          style={{
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--brand-blue) 40%, transparent), transparent 70%)",
          }}
        />

        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-45"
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
        <span className="inline-flex items-center gap-2 rounded-full border border-coral/35 bg-coral/10 px-3 py-1 text-xs font-mono font-semibold tracking-[0.15em] uppercase text-coral backdrop-blur-md">
          <Sparkles size={12} />
          Hastivo Portal
        </span>
        <span className="text-[10px] font-mono tracking-widest uppercase text-text-2 border border-border px-2.5 py-1 rounded-full bg-surface/80 backdrop-blur-md">
          Client-First
        </span>
      </div>

      {/* Middle Text Narrative */}
      <div className="relative z-10 my-auto py-10 space-y-6">
        <AnimatedHeading
          as="h1"
          className="font-display max-w-[12ch] text-[clamp(2.2rem,4.5vw,4.2rem)] font-medium leading-[1.02] tracking-[-0.03em]"
        >
          {headline}
        </AnimatedHeading>
        <p className="max-w-md text-base sm:text-lg text-text-2 font-normal leading-relaxed">
          {support}
        </p>

        {/* Feature Highlights Grid */}
        <div className="pt-6 border-t border-border grid grid-cols-2 gap-4">
          <div>
            <span className="font-display text-2xl font-bold text-foreground block">
              7 Languages
            </span>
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
      <div className="relative z-10 pt-4 border-t border-border flex items-center justify-between font-mono text-xs text-text-2">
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
 * Split composition shared by sign in, registration and recovery:
 * Uses the exact Hastivo Landing Page design system palette across both Light and Dark themes.
 */
export function AuthLayout({ headline, support, children, contained = true }) {
  return (
    <div className="relative w-full flex flex-col items-center justify-center px-4 sm:px-6 md:px-10 py-12 md:py-16 overflow-hidden">
      <AuroraCurtain
        intensity={0.2}
        bands={3}
        colors={["var(--brand-coral)", "var(--brand-blue)"]}
        className="pointer-events-none absolute inset-0"
      />
      {/* Floating System-Palette Container Card */}
      <BorderBeam
        radius={36}
        duration={8}
        borderWidth={1.5}
        colorFrom="#FF6F61"
        colorTo="#6FA3EF"
        className="w-full rounded-[32px] md:rounded-[40px]"
      >
        <div className="w-full rounded-[32px] md:rounded-[40px] border border-border bg-surface/90 dark:bg-background/90 shadow-[var(--shadow-ambient)] overflow-hidden backdrop-blur-3xl grid grid-cols-1 lg:grid-cols-12 min-h-[640px] lg:h-[720px] transition-colors duration-500">
        {/* COLUMN 1: LEFT PANEL (Fixed, No Scrolling) */}
        <div className="lg:col-span-6 border-b lg:border-b-0 lg:border-r border-border h-full relative overflow-hidden flex flex-col">
          <VisualPanel headline={headline} support={support} />
        </div>

        {/* COLUMN 2: RIGHT PANEL (Data Entry, Independent Scrolling) */}
        <section className="lg:col-span-6 relative flex flex-col h-full bg-background/85 dark:bg-background-2/75 backdrop-blur-2xl overflow-hidden transition-colors duration-500">
          {/* Internal Sticky Header */}
          <div className="shrink-0 flex items-center justify-between px-5 py-3 sm:px-6 sm:py-3.5 border-b border-border bg-surface/70 dark:bg-surface/50 backdrop-blur-md z-20 transition-colors duration-500">
            <Link to="/" className="flex items-center gap-2.5" aria-label="Hastivo home">
              <BrandMark size={26} />
              <span className="font-display text-base font-medium tracking-tight text-foreground">
                Hastivo
              </span>
            </Link>
            <div className="flex items-center gap-4">
              <Link
                to="/"
                className="link-action text-sm text-text-2 hover:text-foreground transition-colors"
              >
                <ArrowLeft size={16} /> Home
              </Link>
              <ThemeSwitch />
            </div>
          </div>

          {/* Column 2 Dedicated Scrollable Content Container */}
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 lg:p-12 no-scrollbar">
            <div className="mx-auto flex w-full max-w-md flex-col justify-center py-2">
              {children}
            </div>
          </div>
        </section>
      </div>
      </BorderBeam>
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
