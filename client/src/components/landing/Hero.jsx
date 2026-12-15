import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, Hand, Languages, Sparkles } from "lucide-react";
import { SignAvatarVisual } from "@/components/visual/SignAvatarVisual";
import { ShineText } from "@/components/ui/smoothui";
import { motion } from "framer-motion";
import { SpatialGlassCard } from "@/components/ui/spatial-glass-card";
import { SpatialLens } from "@/components/ui/spatial-lens";

const HERO_HIGHLIGHTS = [
  {
    icon: Sparkles,
    label: "Speech → 3D Sign",
    detail: "Real-time SOV spatial avatar",
    accent: "text-coral",
  },
  {
    icon: Hand,
    label: "21-Point Tracking",
    detail: "60 FPS webcam gesture capture",
    accent: "text-blue",
  },
  {
    icon: Languages,
    label: "7 Languages",
    detail: "Two-way live conversation",
    accent: "text-yellow",
  },
];

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] flex-col overflow-hidden"
    >
      {/* Abstract sign-language motion trails */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          data-parallax="40"
          d="M-50 640 C 300 420, 520 820, 820 560 S 1300 300, 1500 420"
          fill="none"
          stroke="var(--brand-coral)"
          strokeWidth="1.5"
          opacity="0.55"
        />
        <path
          data-parallax="70"
          d="M-50 700 C 260 560, 600 860, 900 640 S 1280 420, 1500 520"
          fill="none"
          stroke="var(--brand-blue)"
          strokeWidth="1.5"
          opacity="0.5"
        />
      </svg>

      <div className="relative mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-12 items-center gap-x-6 gap-y-6 px-5 pt-22 pb-6 sm:pt-24 md:px-10 md:pt-28">
        <div className="col-span-12 lg:col-span-7">
          <motion.p
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="eyebrow mb-4 sm:mb-6 text-text-2 font-semibold text-sm sm:text-base md:text-lg tracking-wider flex items-center"
          >
            <span className="mr-3 inline-block h-2.5 w-2.5 rounded-full bg-coral align-middle shadow-[0_0_10px_#ff6f61] animate-ping" />
            <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full bg-coral align-middle" />
            Sign language, understood
          </motion.p>
          <AnimatedHeading
            as="h1"
            id="hero-title"
            className="font-display text-[2.85rem] sm:text-6xl md:text-7xl xl:text-[6.25rem] leading-[0.94] tracking-[-0.035em] font-medium"
          >
            <span className="block overflow-hidden">
              <span data-line className="block">
                <ShineText baseColor="var(--foreground)" shineColor="var(--brand-coral)" duration={3}>
                  Communication
                </ShineText>
              </span>
            </span>
            <span className="block overflow-hidden">
              <span data-line className="block text-text-3">
                Without
              </span>
            </span>
            <span className="block overflow-hidden">
              <span data-line className="block">
                Boundaries<span className="text-coral">.</span>
              </span>
            </span>
          </AnimatedHeading>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15 }}
            className="mt-5 sm:mt-7 max-w-2xl text-foreground/85 font-normal text-lg sm:text-xl md:text-[1.4rem] leading-relaxed"
          >
            Bringing spoken language and sign language closer through intelligent, expressive
            technology — turning speech into fluid 3D sign avatars and hand gestures into natural
            voice in real time.
          </motion.p>

          {/* Concise Hero Feature Strip */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.25 }}
            className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 max-w-2xl"
          >
            {HERO_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <SpatialGlassCard
                  key={item.label}
                  tilt3D
                  className="flex items-center sm:items-start gap-2.5 rounded-2xl px-3.5 py-2.5 sm:p-3.5"
                >
                  <Icon size={17} className={`${item.accent} shrink-0 sm:mt-0.5`} />
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-foreground leading-tight">
                      {item.label}
                    </div>
                    <div className="text-[11px] sm:text-xs text-text-2 leading-snug mt-0.5">
                      {item.detail}
                    </div>
                  </div>
                </SpatialGlassCard>
              );
            })}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.35 }}
            className="mt-6 sm:mt-8 flex flex-wrap items-center gap-4 sm:gap-7"
          >
            <a href="#product" className="pill-action vision-pill-btn text-sm sm:text-base md:text-lg px-6 sm:px-8 py-3">
              Explore the Experience <ArrowDown size={19} />
            </a>
            <Link to="/get-started" className="link-action text-base sm:text-xl font-medium">
              Get Started <ArrowRight size={20} />
            </Link>
          </motion.div>
        </div>

        {/* Reduced mobile visual height so copy, CTAs, and 3D card stay balanced */}
        <div className="col-span-12 h-[220px] sm:h-[290px] md:h-[340px] lg:col-span-5 lg:h-[74vh]">
          <SpatialLens className="h-full w-full">
            <SignAvatarVisual
              className="h-full w-full"
              label="Hastivo Real-time Sign AI"
              imageIndex={0}
            />
          </SpatialLens>
        </div>
      </div>

      <div className="relative mx-auto flex w-full max-w-[1440px] justify-between px-5 pb-6 pt-2 text-xs sm:text-sm text-text-3 md:px-10">
        <span>Text to sign · Sign to text · Real time</span>
        <span className="hidden md:inline">Scroll to begin</span>
      </div>
    </section>
  );
}

export default Hero;
