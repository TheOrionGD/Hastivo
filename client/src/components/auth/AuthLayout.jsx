import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Globe, MessageCircle, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";
import { assetUrl } from "@/lib/localEndpointBridge";
import { SMOOTHUI_EASE } from "@/lib/smoothui-transitions";

const EASE = SMOOTHUI_EASE;

const SERVICES = [
  "Real-Time Sign Translation",
  "3D Sign Avatar",
  "Speech-to-Sign Synthesis",
  "Sign-to-Text Recognition",
  "Live Video Conferencing",
  "Multilingual Captions",
  "Gesture & Pose AI",
  "Accessible Communication",
];

/**
 * Split-screen layout shared by sign in, registration and recovery:
 * Left: Full-bleed tinted lifestyle/editorial image with an organic wavy right edge.
 * Right: Centered brand mark, tagline, form content, and support footer.
 */
export function AuthLayout({ headline, support, topLabel = "Welcome Back", children }) {
  const reduce = useReducedMotion();

  return (
    <div className="vision-backdrop min-h-[100svh] w-full p-2 sm:p-4 lg:p-6 flex items-center justify-center">
    <div className="vision-window relative h-[calc(100svh-1rem)] sm:h-[calc(100svh-2rem)] lg:h-[calc(100svh-3rem)] w-full max-w-[1440px] grid grid-cols-1 lg:grid-cols-12 text-foreground overflow-hidden">
      {/* Clip-path definition for organic S-curve edge (no white overlay layer) */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id="authWaveClip" clipPathUnits="objectBoundingBox">
            <path d="M 0,0 L 0.9,0 C 1.02,0.22 0.82,0.45 0.92,0.7 C 0.98,0.85 0.95,0.94 0.9,1 L 0,1 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* LEFT PANEL: Full-bleed image clipped to wavy edge */}
      <motion.section
        aria-label="About Hastivo"
        className="relative hidden lg:block lg:col-span-6 overflow-hidden"
        style={{ clipPath: "url(#authWaveClip)" }}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <img
          src={assetUrl("assets/showcase-ai/spatial-locus.png")}
          alt="Hastivo communication"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-x-0 top-0 z-10 p-10 xl:p-12 pr-20 font-display text-3xl xl:text-4xl font-bold tracking-tight text-white pointer-events-none">
          {topLabel}
        </div>
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to bottom, rgba(10, 12, 16, 0.72) 0%, transparent 28%, rgba(10, 12, 16, 0.35) 55%, rgba(10, 12, 16, 0.88) 100%)",
          }}
        />
        <div
          className="absolute left-5 top-1/2 -translate-y-1/2 z-10 text-[10px] font-mono uppercase tracking-[0.15em] text-white/75 select-none pointer-events-none"
          style={{ writingMode: "vertical-rl", textOrientation: "upright" }}
        >
          Communication Without Boundaries
        </div>
        {(headline || support) && (
          <div className="absolute inset-x-0 bottom-0 z-10 p-10 xl:p-12 pr-20 text-white">
            {headline && (
              <h2 className="font-display text-3xl xl:text-4xl font-semibold leading-tight tracking-tight">
                {headline}
              </h2>
            )}
            {support && (
              <p className="mt-3 max-w-md text-sm xl:text-base text-white/80 leading-relaxed">
                {support}
              </p>
            )}
          </div>
        )}
      </motion.section>

      {/* RIGHT PANEL: Centered form + brand header + support footer */}
      <section className="lg:col-span-6 flex flex-col justify-between h-[100svh] px-6 pt-4 pb-12 sm:px-10 md:px-14 overflow-y-auto no-scrollbar text-foreground">
        {/* Top utility bar */}
        <div className="flex items-center justify-between w-full">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-text-2 hover:text-foreground transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Home</span>
          </Link>
          <ThemeSwitch />
        </div>

        {/* Centered Form */}
        <div className="mx-auto flex w-full max-w-md flex-col items-center py-2">
          <div className="w-full">{children}</div>
        </div>

        {/* Bottom Legal & Support Footer */}
        <footer className="mx-auto w-full max-w-md pt-2 pb-1 text-center space-y-2">
          <p className="text-xs text-text-3 leading-relaxed">
            By creating an account or logging in, you agree to the current{" "}
            <Link to="/terms" className="underline hover:text-foreground">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="underline hover:text-foreground">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="flex items-center justify-center gap-8 text-xs text-text-2">
            <span className="inline-flex items-center gap-1.5">
              <Globe size={14} />
              <span>English</span>
            </span>
            <Link
              to="/support"
              className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
            >
              <MessageCircle size={14} />
              <span>Get Support</span>
            </Link>
          </div>
        </footer>
      </section>

      {/* Flowing Services Marquee */}
      <div
        aria-label="Hastivo services"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 overflow-hidden border-t border-white/10 bg-surface/35 dark:bg-background/35 backdrop-blur-md py-2"
      >
        <motion.div
          className="flex w-max items-center gap-6 whitespace-nowrap"
          animate={reduce ? undefined : { x: ["0%", "-50%"] }}
          transition={
            reduce
              ? undefined
              : { repeat: Infinity, ease: "linear", duration: 30 }
          }
        >
          {[...SERVICES, ...SERVICES].map((service, idx) => (
            <span
              key={`${service}-${idx}`}
              className="inline-flex items-center gap-2 text-[11px] font-medium tracking-wide text-text-2"
            >
              <Sparkles size={11} className="text-primary/80 shrink-0" />
              <span>{service}</span>
            </span>
          ))}
        </motion.div>
      </div>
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
