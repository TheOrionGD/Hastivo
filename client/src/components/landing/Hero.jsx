import { Link } from "@tanstack/react-router";
import { ArrowRight, Compass, Globe2, Hand, Languages, Play, Scan } from "lucide-react";

const HERO_IMAGE = "/assets/hero-editorial-ai.jpg";

const HIGHLIGHTS = [
  { icon: Hand, title: "Speech → 3D Sign", note: "Fluid avatar" },
  { icon: Scan, title: "21-Pt Tracking", note: "Hand landmarks" },
  { icon: Languages, title: "7 Languages", note: "Multilingual" },
];

const STATS = [
  { icon: Globe2, value: "70M+", label: "Signers Worldwide" },
  { icon: Scan, value: "21-Pt", label: "Landmark Tracking" },
  { icon: Languages, value: "7", label: "Supported Languages" },
];

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-20 md:pt-24"
    >
      {/* Hero Image layered above the global background video */}
      <div
        data-hero-media
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <img
          src={HERO_IMAGE}
          alt="Sunlit alpine landscape"
          className="h-full w-full object-cover object-[65%_30%] opacity-85 md:object-center"
        />
        {/* Soft atmospheric fade into page background on top & left for readability */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, var(--background) 0%, color-mix(in oklab, var(--background) 78%, transparent) 22%, color-mix(in oklab, var(--background) 14%, transparent) 55%, color-mix(in oklab, var(--background) 85%, transparent) 92%, var(--background) 100%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, color-mix(in oklab, var(--background) 88%, transparent) 0%, color-mix(in oklab, var(--background) 55%, transparent) 38%, transparent 70%)",
          }}
        />
      </div>

      {/* Continuous water-flow bridge into the next section */}
      <div
        data-hero-water-flow
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-24 z-10 flex h-48 justify-center overflow-visible"
      >
        <svg
          viewBox="0 0 400 200"
          className="h-full w-[320px] opacity-70 md:w-[460px]"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="waterFlowGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--brand-blue)" stopOpacity="0" />
              <stop offset="35%" stopColor="var(--brand-blue)" stopOpacity="0.45" />
              <stop offset="75%" stopColor="var(--brand-blue)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--brand-blue)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            data-water-path
            d="M200 0 C 175 45, 225 95, 195 145 C 175 175, 205 190, 200 200"
            fill="none"
            stroke="url(#waterFlowGrad)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="260"
            strokeDashoffset="0"
          />
          <path
            data-water-path
            d="M182 10 C 165 55, 212 105, 186 155 C 172 180, 190 195, 188 200"
            fill="none"
            stroke="url(#waterFlowGrad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeDasharray="260"
            strokeDashoffset="0"
            opacity="0.6"
          />
        </svg>
      </div>

      {/* Main editorial container */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 pb-6 md:px-10 md:pb-8">
        {/* B. Eyebrow */}
        <div
          data-hero-eyebrow
          className="relative z-30 flex items-center gap-4 pt-2 md:pt-4"
        >
          <span className="text-[0.7rem] font-semibold uppercase tracking-[0.26em] text-text-2 md:text-xs">
            Sign Language, Understood
          </span>
          <span aria-hidden="true" className="h-px w-24 bg-border md:w-44" />
        </div>

        {/* C. Oversized Image-Filled Typography */}
        <div className="relative my-auto flex flex-col justify-center py-4 md:py-0">
          <div
            data-hero-title-bg
            aria-hidden="true"
            className="pointer-events-none relative z-10 select-none text-center"
          >
            <span
              className="font-display block bg-cover bg-clip-text text-[20vw] font-extrabold leading-[0.82] tracking-[-0.04em] text-transparent sm:text-[18vw] md:text-[16.5vw] lg:text-[14.5vw] xl:text-[13.5rem]"
              style={{
                backgroundImage: `url(${HERO_IMAGE})`,
                backgroundPosition: "center 28%",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              HASTIVO
            </span>
          </div>

          {/* E. Lower-Left Heading, Description & CTAs */}
          <div
            data-hero-copy
            className="relative z-30 mt-6 max-w-xl md:mt-16 lg:mt-24"
          >
            <h1
              id="hero-title"
              className="font-display text-4xl font-bold leading-[1.04] tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem]"
            >
              Communication
              <br />
              Without <span className="text-blue">Boundaries.</span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-text-2 sm:text-base">
              Speak or type, and watch your words turn into natural sign language—turning
              speech into fluid 3D sign avatars, or sign to the camera and hear them
              spoken aloud.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-5">
              <a
                href="#product"
                className="inline-flex items-center gap-2.5 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-transform duration-300 hover:-translate-y-0.5"
              >
                Explore Experience <ArrowRight size={16} />
              </a>
              <Link
                to="/get-started"
                className="inline-flex items-center gap-2.5 text-sm font-semibold text-foreground transition-colors hover:text-coral"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full border border-border bg-surface/80">
                  <Play size={14} className="ml-0.5 fill-current" />
                </span>
                Get Started
              </Link>
            </div>
          </div>

          {/* F. Floating Right-Side Highlights Rail */}
          <aside
            data-hero-rail
            aria-label="Key capabilities"
            className="relative z-30 mt-8 grid grid-cols-3 gap-3 border-t border-border/60 pt-5 md:hidden lg:absolute lg:right-0 lg:top-1/2 lg:mt-0 lg:flex lg:w-28 lg:-translate-y-1/2 lg:flex-col lg:items-center lg:gap-0 lg:border-t-0 lg:pt-0 lg:text-center"
          >
            <div className="hidden lg:mb-5 lg:flex lg:flex-col lg:items-center">
              <Compass size={20} strokeWidth={1.5} className="text-foreground" />
              <span className="mt-2 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-text-3">
                Sign Beyond
                <br />
                Limits
              </span>
            </div>

            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col items-center text-center lg:w-full"
                >
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:my-4 lg:block lg:h-px lg:w-8 lg:bg-border"
                    />
                  )}
                  <Icon size={18} strokeWidth={1.5} className="text-foreground" />
                  <span className="mt-1.5 text-[0.7rem] font-semibold leading-tight text-foreground">
                    {item.title}
                  </span>
                  <span className="mt-0.5 hidden text-[0.65rem] text-text-3 lg:block">
                    {item.note}
                  </span>
                </div>
              );
            })}
          </aside>
        </div>

        {/* G + H. Bottom Statistics Strip & Destination Indicator */}
        <div
          data-hero-stats
          className="relative z-30 mt-6 flex flex-col justify-between gap-4 border-t border-border/50 pt-5 sm:flex-row sm:items-end md:mt-0 md:border-t-0 md:pt-0"
        >
          {/* G. Bottom-Left Statistics */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:gap-x-8">
            {STATS.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="flex items-center gap-3">
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="hidden h-7 w-px bg-border sm:block"
                    />
                  )}
                  <Icon size={18} strokeWidth={1.5} className="text-text-2" />
                  <div>
                    <div className="font-display text-lg font-bold leading-none text-foreground sm:text-xl">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-[0.68rem] text-text-3">{stat.label}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* H. Bottom-Right Indicator */}
          <a
            href="#product"
            className="hidden items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-text-2 transition-colors hover:text-foreground md:inline-flex"
          >
            <span aria-hidden="true" className="h-px w-10 bg-border" />
            Explore Hastivo
            <ArrowRight size={13} />
          </a>
        </div>
      </div>
    </section>
  );
}
