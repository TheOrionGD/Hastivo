import React, { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Globe,
  Shield,
  Zap,
  Heart,
  LayoutGrid,
  GraduationCap,
  ShieldCheck,
  ChevronRight,
  Edit3,
  MessageCircle,
  Split,
  BookOpen,
  History,
  BarChart2,
  Database,
  FileText,
  Lock,
  FileCheck,
  UserCheck,
  Volume2,
  VolumeX,
  Music,
  Activity,
} from "lucide-react";
import { BrandMark } from "@/components/common/BrandMark";
import { footerConfig as cfg } from "./footerConfig";
import { usePrefersReducedMotion } from "@/hooks/useReducedMotion";

const ICON_MAP = {
  globe: Globe,
  shield: Shield,
  zap: Zap,
  heart: Heart,
  "layout-grid": LayoutGrid,
  "graduation-cap": GraduationCap,
  "shield-check": ShieldCheck,
  "edit-3": Edit3,
  "message-circle": MessageCircle,
  split: Split,
  "book-open": BookOpen,
  history: History,
  "bar-chart-2": BarChart2,
  database: Database,
  "file-text": FileText,
  lock: Lock,
  "file-check": FileCheck,
  "user-check": UserCheck,
};

export function GlobalFooter() {
  const reduced = usePrefersReducedMotion();
  const [activeAudio, setActiveAudio] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [progress] = useState(78);

  useEffect(() => {
    const checkAudio = () => {
      const audioElem = document.querySelector("audio");
      if (audioElem) {
        setActiveAudio(!audioElem.paused);
        setAudioMuted(audioElem.muted);
      }
    };
    checkAudio();
    const interval = setInterval(checkAudio, 1500);
    return () => clearInterval(interval);
  }, []);

  const toggleFooterAudio = () => {
    const audioElem = document.querySelector("audio");
    if (audioElem) {
      if (audioElem.paused) {
        audioElem
          .play()
          .then(() => setActiveAudio(true))
          .catch(() => {});
      } else {
        audioElem.pause();
        setActiveAudio(false);
      }
    }
  };

  return (
    <footer
      className="relative z-30 w-full overflow-hidden bg-background/92 dark:bg-background-2/95 text-foreground select-none border-t border-border backdrop-blur-2xl transition-colors duration-500"
      aria-labelledby="footer-brand"
    >
      {/* 1. System-Palette Ambient Refraction & Sign-Motion Wave Ribbons */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-25 dark:opacity-45 transition-opacity duration-500">
        <div
          className="absolute -top-32 left-1/4 h-[420px] w-[500px] rounded-full blur-[110px]"
          style={{
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--brand-coral) 22%, transparent), color-mix(in oklab, var(--brand-blue) 12%, transparent), transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-0 right-1/4 h-[380px] w-[540px] rounded-full blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--brand-yellow) 16%, transparent), color-mix(in oklab, var(--brand-coral) 14%, transparent), transparent 70%)",
          }}
        />

        {/* Flowing Wave Ribbons using System Palette (--brand-coral, --brand-blue, --brand-yellow) */}
        <motion.svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1440 600"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="systemWaveGradA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--brand-coral)" stopOpacity="0.35" />
              <stop offset="50%" stopColor="var(--brand-yellow)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--brand-blue)" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id="systemWaveGradB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--brand-blue)" stopOpacity="0.28" />
              <stop offset="60%" stopColor="var(--brand-coral)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--brand-yellow)" stopOpacity="0.18" />
            </linearGradient>
          </defs>

          <motion.path
            d="M-80 320 C 320 180, 680 440, 1040 240 S 1420 180, 1560 300"
            fill="none"
            stroke="url(#systemWaveGradA)"
            strokeWidth="2.5"
            animate={
              reduced
                ? {}
                : {
                    d: [
                      "M-80 320 C 320 180, 680 440, 1040 240 S 1420 180, 1560 300",
                      "M-80 280 C 360 220, 640 400, 1000 280 S 1380 200, 1560 270",
                      "M-80 320 C 320 180, 680 440, 1040 240 S 1420 180, 1560 300",
                    ],
                  }
            }
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.path
            d="M-80 390 C 280 280, 720 480, 1100 320 S 1380 260, 1560 380"
            fill="none"
            stroke="url(#systemWaveGradB)"
            strokeWidth="1.8"
            animate={
              reduced
                ? {}
                : {
                    d: [
                      "M-80 390 C 280 280, 720 480, 1100 320 S 1380 260, 1560 380",
                      "M-80 360 C 340 320, 680 420, 1060 360 S 1440 240, 1560 340",
                      "M-80 390 C 280 280, 720 480, 1100 320 S 1380 260, 1560 380",
                    ],
                  }
            }
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.svg>
      </div>

      {/* 2. Main Content Container */}
      <div className="relative mx-auto w-full max-w-[1440px] px-5 py-10 md:px-10 lg:py-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-8 items-start">
          {/* LEFT COLUMN: Brand Identity & Telemetry Card (lg:col-span-4) */}
          <div className="lg:col-span-4 flex flex-col justify-between h-full space-y-6">
            <div>
              {/* Brand Header Pill */}
              <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface/85 px-3 py-1 backdrop-blur-xl shadow-sm mb-6">
                <BrandMark size={20} />
                <span className="text-xs font-mono font-medium tracking-wide text-foreground">
                  {cfg.brand.name}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-coral animate-pulse" />
                <span className="text-[11px] font-mono text-coral font-semibold">
                  {cfg.brand.version}
                </span>
              </div>

              {/* Big Wordmark & Trademark */}
              <div className="space-y-2">
                <h2
                  id="footer-brand"
                  className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-foreground flex items-baseline gap-1"
                >
                  {cfg.brand.name}
                  <span className="text-xs font-sans text-text-3 -top-4 relative">™</span>
                </h2>
                <p className="font-sans text-sm font-medium tracking-wide text-text-2">
                  Vibrant Connections Through{" "}
                  <span className="text-coral font-semibold">Language</span> Colors
                </p>
                <p className="pt-2 text-xs text-text-2 leading-relaxed max-w-sm">
                  {cfg.brand.mission}
                </p>
              </div>
            </div>

            {/* Neural Progress Telemetry Card */}
            <div className="rounded-2xl border border-border bg-surface/80 p-4 backdrop-blur-xl shadow-sm">
              <div className="flex items-center justify-between text-xs font-mono text-text-2 mb-2.5">
                <span className="flex items-center gap-1.5 text-foreground">
                  <Activity size={13} className="text-coral animate-pulse" />
                  Initializing your experience...
                </span>
                <span className="text-coral font-semibold">{progress}%</span>
              </div>
              <div className="relative h-2 w-full rounded-full bg-elevated overflow-hidden border border-border p-[1px]">
                <div
                  className="h-full rounded-full relative"
                  style={{
                    width: `${progress}%`,
                    background:
                      "linear-gradient(90deg, var(--brand-coral) 0%, var(--brand-yellow) 55%, var(--brand-blue) 100%)",
                  }}
                >
                  <motion.div
                    animate={reduced ? {} : { x: ["-100%", "200%"] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12"
                  />
                </div>
              </div>
            </div>

            {/* Micro Highlight Pills */}
            <div className="grid grid-cols-4 gap-2 text-center pt-1">
              {cfg.highlights.map((h) => {
                const Icon = ICON_MAP[h.icon] || Globe;
                return (
                  <div
                    key={h.label}
                    className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-border bg-surface/75 backdrop-blur-md hover:border-coral/40 transition-colors"
                  >
                    <Icon size={16} className="text-coral mb-1" />
                    <span className="text-[10px] font-mono text-text-2 leading-tight">
                      {h.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: 3 Compact Frosted Glass Sections (lg:col-span-8) */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {cfg.sections.map((section) => {
              const SectionIcon = ICON_MAP[section.icon] || LayoutGrid;

              return (
                <div
                  key={section.id}
                  className="relative group rounded-3xl border border-border bg-background-2/85 dark:bg-surface/75 hover:bg-elevated/90 backdrop-blur-2xl p-4 sm:p-5 shadow-xs transition-all duration-300 hover:border-coral/35 overflow-hidden"
                >
                  {/* Subtle edge illumination using system coral & yellow */}
                  <div className="absolute top-0 right-0 w-44 h-24 bg-gradient-to-bl from-coral/10 via-yellow/5 to-transparent pointer-events-none rounded-tr-3xl" />

                  {/* Section Top Header */}
                  <div className="flex items-center justify-between pb-3.5 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral/10 border border-coral/25 text-coral shadow-inner">
                        <SectionIcon size={18} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold tracking-wide text-foreground flex items-center gap-2">
                          {section.title}
                        </h3>
                        <p className="text-[11px] text-text-2">{section.subtitle}</p>
                      </div>
                    </div>

                    <Link
                      to={section.viewAllTo}
                      className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-text-2 hover:text-coral px-3 py-1 rounded-full border border-border bg-background-2/80 hover:bg-elevated transition-all"
                    >
                      <span>Explore</span>
                      <ChevronRight size={13} />
                    </Link>
                  </div>

                  {/* Section Content: Compact Icon-Led Tiles Grid */}
                  <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
                    {section.tiles.map((tile) => {
                      const TileIcon = ICON_MAP[tile.icon] || FileText;

                      return (
                        <Link
                          key={tile.label}
                          to={tile.to}
                          className="group/tile relative flex flex-col items-center justify-center p-3 rounded-2xl border border-border bg-surface/95 dark:bg-background-2/75 hover:bg-elevated hover:border-coral/40 backdrop-blur-md transition-all duration-200 text-center select-none active:scale-95 shadow-xs min-h-[92px]"
                        >
                          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-background-2 dark:bg-surface border border-border group-hover/tile:border-coral/45 group-hover/tile:bg-coral/10 transition-colors">
                            <TileIcon
                              size={16}
                              className="text-coral group-hover/tile:scale-110 transition-transform"
                            />
                          </div>
                          <span className="text-xs font-medium text-foreground leading-tight">
                            {tile.label}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Floating Bottom Status Bar */}
        <div className="mt-8 relative z-20">
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface/85 px-4 py-2.5 backdrop-blur-2xl shadow-sm md:flex-row md:items-center md:justify-between text-xs font-mono text-text-2">
            {/* Left: System Status & Interactive Audio */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-coral/10 border border-coral/25 text-coral font-semibold text-[11px]">
                <span className="h-2 w-2 rounded-full bg-coral animate-ping" />
                <span>Online</span>
              </div>

              <button
                type="button"
                onClick={toggleFooterAudio}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-background-2/80 hover:bg-elevated text-foreground transition-colors text-[11px] cursor-pointer"
                title="Toggle Serene Ambience Background Audio"
              >
                <Music
                  size={12}
                  className={activeAudio ? "text-coral animate-pulse" : "text-text-3"}
                />
                <span>
                  {activeAudio
                    ? audioMuted
                      ? "Serene Ambience Muted"
                      : "Serene Ambience Playing"
                    : "Serene Ambience Paused"}
                </span>
                {activeAudio && !audioMuted ? (
                  <Volume2 size={12} className="text-coral" />
                ) : (
                  <VolumeX size={12} className="text-text-3" />
                )}
              </button>
            </div>

            {/* Center: Copyright Statement */}
            <div className="text-center md:text-left text-[11px] text-text-3">
              {cfg.copyright}
            </div>

            {/* Right: Deaf Accessibility Commitment */}
            <div className="flex items-center justify-end gap-1.5 text-[11px] text-text-2">
              <span>{cfg.attribution}</span>
              <Heart size={13} className="footer-heart fill-coral" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default GlobalFooter;
