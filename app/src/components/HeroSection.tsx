import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { ScrollStoryElement } from '../animation/ScrollStoryElement';
import { ScrollCardReveal } from '../animation/ScrollCardReveal';
import { MagneticButton } from '../animation/MagneticButton';
import { AnimatedBadge } from '../animation/AnimatedBadge';
import { CircularTagline } from './CircularTagline';

interface HeroSectionProps {
  onOpenDiscoveryCall: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenDiscoveryCall }) => {
  const { t, language } = useTheme();

  return (
    <section id="top" className="relative w-full pt-16 sm:pt-20 md:pt-28 pb-20 sm:pb-28 md:pb-36 overflow-hidden">
      {/* Dynamic Background Rotating System Tagline Circle */}
      <div className="intro-circle red" aria-hidden="true">
        <CircularTagline
          text="• EVERY GESTURE DESERVES TO BE HEARD • CONNECTING PEOPLE THROUGH SIGN LANGUAGE • EASY TO USE "
          className="w-full h-full text-[var(--primary)] opacity-85 dark:opacity-90"
        />
      </div>

      <div className="max-w-[1720px] mx-auto px-4 sm:px-8 md:px-14 relative z-10">
        <div className="grid grid-cols-12 gap-6 items-start relative">
          {/* Cinematic Editorial Hero Imagery (Replacing favicon emblem) */}
          <div
            className="absolute -right-6 sm:right-0 lg:right-6 -top-6 sm:-top-14 md:-top-20 z-0 pointer-events-none select-none w-[200px] sm:w-[340px] md:w-[480px] lg:w-[540px] xl:w-[580px] opacity-75 sm:opacity-90 dark:opacity-95"
            aria-hidden="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full aspect-[3/4] overflow-hidden border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
            >
              <img
                src="./assets/hero-editorial.jpg"
                alt="HASTIVO Spatial Sign Language Communication"
                className="w-full h-full object-cover filter contrast-110 brightness-95"
              />
              {/* Subtle gradient vignette blend into the page */}
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--background)] via-transparent to-transparent opacity-85" />
              <div className="absolute inset-0 bg-gradient-to-r from-[var(--background)]/70 via-transparent to-transparent opacity-60" />

              {/* Technical Telemetry Badge overlay on image bottom-right */}
              <div className="absolute bottom-4 right-4 px-3 py-1.5 bg-black/80 backdrop-blur-md border border-white/15 font-mono text-[10px] text-white/90 tracking-widest uppercase flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-pulse" />
                <span>NATURAL SIGNING • REAL-TIME</span>
              </div>
            </motion.div>
          </div>

          {/* Left Column: Vertical Category Identifier */}
          <div className="col-span-12 md:col-span-1 relative pt-2">
            {/* Desktop Vertical Text with character-level scroll scrub */}
            <div className="hidden md:block">
              <ScrollStoryElement
                as="span"
                granularity="chars"
                variant="chromatic-lift"
                start="top 95%"
                end="bottom 70%"
                className="vertical-text-mode inline-block text-[14px] font-mono tracking-widest text-[var(--text-primary)] select-none opacity-80 uppercase"
              >
                HASTIVO • Sign Language For Everyone
              </ScrollStoryElement>
            </div>
            {/* Mobile Horizontal Text */}
            <div className="block md:hidden pb-4">
              <ScrollStoryElement
                as="span"
                granularity="words"
                start="top 95%"
                end="bottom 70%"
                className="text-xs font-mono font-semibold tracking-widest uppercase text-[var(--primary)] flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
                HASTIVO • Sign Language For Everyone
              </ScrollStoryElement>
            </div>
          </div>

          {/* Right Column: Hero Headline & Narrative */}
          <div className="col-span-12 md:col-span-11 relative z-10">
            {/* Brand Title Badge with progressive char animation */}
            <div className="mb-6 sm:mb-8 md:mb-12 inline-flex items-center gap-2 select-none">
              <ScrollStoryElement
                as="span"
                granularity="chars"
                variant="chromatic-lift"
                start="top 95%"
                end="bottom 75%"
                className="font-felix text-2xl sm:text-3xl md:text-4xl tracking-widest text-[var(--text-primary)] font-normal uppercase"
              >
                HASTIVO
              </ScrollStoryElement>
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--primary)] shadow-[0_0_12px_var(--primary)]" />
            </div>

            {/* Large Editorial Headline: EVERY GESTURE DESERVES TO BE HEARD - Character-Level Scroll-Driven */}
            <div className="font-felix text-[38px] sm:text-[64px] md:text-[96px] lg:text-[120px] xl:text-[140px] leading-[0.96] sm:leading-[0.92] tracking-[-0.02em] text-[var(--text-primary)] uppercase mb-8 sm:mb-12 md:mb-16 select-none break-words">
              <ScrollStoryElement
                as="h1"
                granularity="chars"
                variant="chromatic-lift"
                start="top 85%"
                end="bottom 45%"
                stagger={0.04}
              >
                EVERY GESTURE  DESERVES
              </ScrollStoryElement>
              <ScrollStoryElement
                as="div"
                granularity="chars"
                variant="chromatic-lift"
                start="top 80%"
                end="bottom 40%"
                stagger={0.05}
                className="text-[var(--primary)] drop-shadow-[0_2px_24px_rgba(255,111,97,0.35)]"
              >
                TO BE HEARD
              </ScrollStoryElement>
            </div>

            {/* Narrative Description & CTA Row */}
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 md:col-start-2 md:col-span-10 lg:col-start-3 lg:col-span-9">
                {/* Passage-level & Word-level Scroll Scrubbing */}
                <ScrollStoryElement
                  as="p"
                  granularity="words"
                  variant="progressive-clarity"
                  start="top 85%"
                  end="bottom 50%"
                  stagger={0.04}
                  className="font-exo text-lg sm:text-xl md:text-2xl lg:text-[25px] leading-relaxed md:leading-[1.7] text-[var(--text-secondary)] mb-10"
                >
                  HASTIVO is an easy-to-use communication platform built on the belief that every gesture deserves to be heard. We help Deaf and hearing people understand each other effortlessly—turning speech into clear 3D sign language and turning hand signs into spoken words across seven languages in real time.
                </ScrollStoryElement>

                {/* Action CTAs with Card-Level / Button-Level Scroll-Driven entrance */}
                <ScrollCardReveal
                  start="top 90%"
                  end="bottom 60%"
                  className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2 w-full sm:w-auto"
                >
                  <MagneticButton
                    asAnchor
                    href="#downloads"
                    strength={0.25}
                    className="scroll-card-item w-full sm:w-auto px-6 sm:px-7 py-3.5 sm:py-4 bg-[var(--primary)] text-white font-mono text-xs uppercase tracking-widest hover:bg-[var(--primary-hover)] transition-all rounded-full shadow-md text-center flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                    <span>Download App</span>
                  </MagneticButton>

                  <MagneticButton
                    asAnchor
                    href="#architecture"
                    strength={0.25}
                    className="scroll-card-item w-full sm:w-auto px-6 py-3.5 sm:py-4 border border-[var(--border)] text-[var(--text-primary)] font-mono text-xs uppercase tracking-widest hover:border-[var(--primary)] hover:text-[var(--primary)] transition-all group bg-[var(--surface)] text-center flex items-center justify-center gap-2"
                  >
                    <span>How It Works</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
                  </MagneticButton>

                  <MagneticButton
                    asAnchor
                    href="#vision-telemetry"
                    strength={0.25}
                    className="scroll-card-item w-full sm:w-auto px-6 py-3.5 sm:py-4 border border-[var(--border)] text-[var(--text-primary)] font-mono text-xs uppercase tracking-widest hover:border-[var(--secondary)] hover:text-[var(--secondary)] transition-all group bg-[var(--surface)] text-center flex items-center justify-center gap-2"
                  >
                    <span>Try Camera AI</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
                  </MagneticButton>
                </ScrollCardReveal>

                {/* Language Availability Points-Level Animated Badges */}
                <ScrollCardReveal
                  start="top 92%"
                  end="bottom 65%"
                  stagger={0.06}
                  itemSelector=".scroll-badge-point"
                  className="mt-8 pt-6 border-t border-[var(--divider)] flex flex-wrap items-center gap-2 text-xs font-mono"
                >
                  <span className="text-[var(--primary)] font-semibold mr-2">Supported:</span>
                  {[
                    'English (EN)',
                    'हिन्दी (Hindi)',
                    'தமிழ் (Tamil)',
                    'తెలుగు (Telugu)',
                    'ಕನ್ನಡ (Kannada)',
                    'മലയാളം (Malayalam)',
                    'اردو (Urdu RTL)',
                  ].map((lang, idx) => (
                    <div key={idx} className="scroll-badge-point">
                      <AnimatedBadge variant="neutral">
                        {lang}
                      </AnimatedBadge>
                    </div>
                  ))}
                </ScrollCardReveal>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
