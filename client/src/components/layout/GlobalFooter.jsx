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
  Sparkles,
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
  const [progress, setProgress] = useState(78);

  useEffect(() => {
    // Sync state with global audio tag if available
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
      className="relative z-30 w-full overflow-hidden bg-[#050811] text-[#e2e8f0] select-none border-t border-white/[0.08]"
      aria-labelledby="footer-brand"
    >
      {/* 1. Frosted Liquid Flow Gradients & Organic Refraction Waves */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-45">
        {/* Subtle Radial Blue & Cyan Light Wells */}
        <div className="absolute -top-32 left-1/4 h-[420px] w-[500px] rounded-full bg-gradient-to-br from-[#1d4ed8]/35 via-[#06b6d4]/20 to-transparent blur-[110px]" />
        <div className="absolute bottom-0 right-1/4 h-[380px] w-[540px] rounded-full bg-gradient-to-tl from-[#7c3aed]/25 via-[#ff6f61]/15 to-transparent blur-[120px]" />

        {/* Animated Flowing Liquid Wave Ribbons */}
        <motion.svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1440 600"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="liquidGradA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#818cf8" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="liquidGradB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
              <stop offset="60%" stopColor="#06b6d4" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          <motion.path
            d="M-80 320 C 320 180, 680 440, 1040 240 S 1420 180, 1560 300"
            fill="none"
            stroke="url(#liquidGradA)"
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
            stroke="url(#liquidGradB)"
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
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 backdrop-blur-xl shadow-sm mb-6">
                <BrandMark size={20} />
                <span className="text-xs font-mono font-medium tracking-wide text-white/90">
                  {cfg.brand.name}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-mono text-emerald-400 font-semibold">
                  {cfg.brand.version}
                </span>
              </div>

              {/* Big Wordmark & Trademark */}
              <div className="space-y-2">
                <h2
                  id="footer-brand"
                  className="font-display text-4xl sm:text-5xl font-medium tracking-tight text-white flex items-baseline gap-1"
                >
                  {cfg.brand.name}
                  <span className="text-xs font-sans text-white/50 -top-4 relative">™</span>
                </h2>
                <p className="font-sans text-sm font-medium tracking-wide text-white/80">
                  Vibrant Connections Through{" "}
                  <span className="text-[#ff6f61] font-semibold drop-shadow-[0_0_10px_rgba(255,111,97,0.4)]">
                    Language
                  </span>{" "}
                  Colors
                </p>
                <p className="pt-2 text-xs text-[#94a3b8] leading-relaxed max-w-sm">
                  {cfg.brand.mission}
                </p>
              </div>
            </div>

            {/* Neural Progress Telemetry Card */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-xl shadow-lg">
              <div className="flex items-center justify-between text-xs font-mono text-[#94a3b8] mb-2.5">
                <span className="flex items-center gap-1.5 text-white/90">
                  <Activity size={13} className="text-[#ff6f61] animate-pulse" />
                  Initializing your experience...
                </span>
                <span className="text-cyan-400 font-semibold">{progress}%</span>
              </div>
              <div className="relative h-2 w-full rounded-full bg-[#0a1122] overflow-hidden border border-white/10 p-[1px]">
                <div
                  className="h-full rounded-full relative"
                  style={{
                    width: `${progress}%`,
                    background: "linear-gradient(90deg, #ff6f61 0%, #a855f7 40%, #06b6d4 100%)",
                    boxShadow: "0 0 14px rgba(6,182,212,0.4)",
                  }}
                >
                  <motion.div
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent skew-x-12"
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
                    className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] backdrop-blur-md hover:border-white/20 transition-colors"
                  >
                    <Icon size={16} className="text-cyan-400 mb-1" />
                    <span className="text-[10px] font-mono text-white/70 leading-tight">
                      {h.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: 3 Compact Frosted Liquid Glass Sections (lg:col-span-8) */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {cfg.sections.map((section) => {
              const SectionIcon = ICON_MAP[section.icon] || LayoutGrid;

              return (
                <div
                  key={section.id}
                  className="relative group rounded-3xl border border-white/[0.12] bg-[#0b1224]/55 hover:bg-[#0d162d]/65 backdrop-blur-2xl p-4 sm:p-5 shadow-2xl transition-all duration-300 hover:border-cyan-500/30 overflow-hidden"
                >
                  {/* Subtle edge illumination gradient */}
                  <div className="absolute top-0 right-0 w-44 h-24 bg-gradient-to-bl from-cyan-500/10 via-blue-500/5 to-transparent pointer-events-none rounded-tr-3xl" />

                  {/* Section Top Header */}
                  <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.07]">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 via-blue-600/20 to-purple-600/20 border border-cyan-400/30 text-cyan-400 shadow-inner">
                        <SectionIcon size={18} />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold tracking-wide text-white flex items-center gap-2">
                          {section.title}
                        </h3>
                        <p className="text-[11px] text-[#94a3b8]">{section.subtitle}</p>
                      </div>
                    </div>

                    <Link
                      to={section.viewAllTo}
                      className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-white/70 hover:text-cyan-400 px-3 py-1 rounded-full border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] transition-all"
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
                          className="group/tile relative flex flex-col items-center justify-center p-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.08] hover:border-cyan-400/40 backdrop-blur-md transition-all duration-200 text-center select-none active:scale-95 shadow-sm min-h-[92px]"
                        >
                          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-[#131d36] border border-white/10 group-hover/tile:border-cyan-400/50 group-hover/tile:bg-cyan-500/10 group-hover/tile:text-cyan-400 transition-colors">
                            <TileIcon
                              size={16}
                              className="text-cyan-400 group-hover/tile:scale-110 transition-transform"
                            />
                          </div>
                          <span className="text-xs font-medium text-white/90 group-hover/tile:text-white leading-tight">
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
          <div className="flex flex-col gap-3 rounded-2xl border border-white/[0.12] bg-[#080e1c]/80 px-4 py-2.5 backdrop-blur-2xl shadow-2xl md:flex-row md:items-center md:justify-between text-xs font-mono text-[#94a3b8]">
            {/* Left: System Status & Interactive Audio */}
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold text-[11px]">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Online</span>
              </div>

              <button
                type="button"
                onClick={toggleFooterAudio}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-white/90 transition-colors text-[11px]"
                title="Toggle Serene Ambience Background Audio"
              >
                <Music
                  size={12}
                  className={activeAudio ? "text-cyan-400 animate-pulse" : "text-white/50"}
                />
                <span>{activeAudio ? "Serene Ambience Playing" : "Serene Ambience Paused"}</span>
                {activeAudio ? (
                  <Volume2 size={12} className="text-cyan-400" />
                ) : (
                  <VolumeX size={12} className="text-white/40" />
                )}
              </button>
            </div>

            {/* Center: Copyright Statement */}
            <div className="text-center md:text-left text-[11px] text-white/60">
              {cfg.copyright}
            </div>

            {/* Right: Deaf Accessibility Commitment */}
            <div className="flex items-center justify-end gap-1.5 text-[11px] text-white/80">
              <span>{cfg.attribution}</span>
              <Heart size={13} className="text-[#ff6f61] fill-[#ff6f61]" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default GlobalFooter;
