import React, { useState } from 'react';
import {
  Download,
  Monitor,
  Smartphone,
  ShieldCheck,
  Cpu,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Layers,
  ArrowRight,
  Terminal,
  Activity,
  FileCode2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const RELEASE_TAG = 'v2.3.4';
const GITHUB_REPO_URL = 'https://github.com/TheOrionGD/Hastivo';
const DIRECT_DOWNLOADS = {
  windowsExe: `https://github.com/TheOrionGD/Hastivo/releases/download/${RELEASE_TAG}/HastivoSetup-2.3.4-x64.exe`,
  windowsBlockmap: `https://github.com/TheOrionGD/Hastivo/releases/download/${RELEASE_TAG}/HastivoSetup-2.3.4-x64.exe.blockmap`,
  androidZip: `https://github.com/TheOrionGD/Hastivo/releases/download/${RELEASE_TAG}/HastivoMobile-Capacitor-Android-v2.3.4.zip`,
  releasePage: `https://github.com/TheOrionGD/Hastivo/releases/tag/${RELEASE_TAG}`,
};

export const DownloadSection: React.FC = () => {
  const [downloadStarted, setDownloadStarted] = useState<string | null>(null);

  const handleDownloadTrigger = (platform: string, url: string) => {
    setDownloadStarted(platform);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => setDownloadStarted(null), 4000);
  };

  return (
    <section
      id="downloads"
      className="relative w-full py-24 sm:py-32 md:py-36 border-t border-[var(--divider)] overflow-hidden transition-colors bg-[var(--background-secondary)]"
    >
      {/* 1. Continuous Flowing Liquid Aurora & Glowing Ribbons Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,var(--surface-elevated)_0%,var(--background)_85%)] opacity-85" />

        {/* Continuous Fluid Liquid Wave Motion */}
        <motion.div
          animate={{
            x: ['-10%', '10%', '-10%'],
            y: ['-5%', '5%', '-5%'],
            rotate: [0, 5, 0, -5, 0],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -top-[30%] -left-[20%] w-[140%] h-[160%] opacity-40 blur-3xl pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 30% 40%, rgba(255, 111, 97, 0.25) 0%, rgba(111, 163, 239, 0.25) 40%, rgba(255, 193, 7, 0.15) 70%, transparent 100%)',
          }}
        />

        {/* Cyber Holographic Grid Lines */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #6fa3ef 1px, transparent 1px), linear-gradient(to bottom, #6fa3ef 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[var(--primary)]/30 bg-[var(--primary)]/10 text-[var(--primary)] text-xs font-mono font-semibold tracking-widest uppercase mb-4 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Official Distribution Hub • {RELEASE_TAG}</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-medium text-[var(--text-primary)] tracking-tight leading-[1.1]"
          >
            Get Hastivo on Your Devices.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-5 text-base sm:text-lg md:text-xl text-[var(--text-secondary)] font-normal max-w-2xl mx-auto leading-relaxed"
          >
            Experience frictionless assistive Indian Sign Language recognition and real-time spatial synthesis natively on Windows Desktop or Android Mobile.
          </motion.p>
        </div>

        {/* Dynamic Download Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-10 items-stretch">
          {/* CARD 1: Windows Desktop Software */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            whileHover={{ y: -6 }}
            className="group relative flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-10 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-[var(--primary)]/40 hover:shadow-[0_25px_60px_-15px_rgba(255,111,97,0.2)] overflow-hidden"
          >
            {/* Top Glowing Edge Bar */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--accent)] opacity-70 group-hover:opacity-100 transition-opacity" />

            <div>
              {/* Header Lockup */}
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary)]/10 border border-[var(--primary)]/20 text-[var(--primary)] shadow-inner group-hover:scale-105 transition-transform">
                    <Monitor className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-[var(--text-muted)] tracking-widest uppercase">
                      Windows 10 / 11 (x64)
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-display font-semibold text-[var(--text-primary)]">
                      Desktop Software
                    </h3>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-elevated)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-secondary)]">
                  <Activity className="w-3 h-3 text-[var(--primary)] animate-pulse" />
                  <span>103.1 MB</span>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-6">
                Full-featured Windows production desktop suite with local hardware acceleration, high-frequency MediaPipe tracking, multi-dialect matrix, and offline session resilience.
              </p>

              {/* Feature Highlights */}
              <ul className="space-y-3 mb-8 text-xs sm:text-sm text-[var(--text-secondary)]">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>Standalone NSIS installer with verified auto-update channel</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>Low-latency 60 FPS 3D Avatar Kinematics engine</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--primary)] shrink-0" />
                  <span>Integrated volatile biometric privacy architecture</span>
                </li>
              </ul>
            </div>

            {/* Actions */}
            <div className="pt-6 border-t border-[var(--border)]/60 flex flex-col sm:flex-row items-center gap-4">
              <button
                type="button"
                onClick={() => handleDownloadTrigger('windows', DIRECT_DOWNLOADS.windowsExe)}
                className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[var(--primary)] text-[#2e2e2e] font-semibold text-sm shadow-xl hover:shadow-[0_0_25px_rgba(255,111,97,0.4)] hover:brightness-105 active:scale-95 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>
                  {downloadStarted === 'windows' ? 'Downloading Installer...' : 'Download for Windows'}
                </span>
              </button>

              <a
                href={DIRECT_DOWNLOADS.windowsBlockmap}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-4 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-overlay)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                title="Download delta update blockmap"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>.blockmap</span>
              </a>
            </div>
          </motion.div>

          {/* CARD 2: Mobile Capacitor Application */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            whileHover={{ y: -6 }}
            className="group relative flex flex-col justify-between rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-10 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:border-[var(--secondary)]/40 hover:shadow-[0_25px_60px_-15px_rgba(111,163,239,0.2)] overflow-hidden"
          >
            {/* Top Glowing Edge Bar */}
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[var(--secondary)] via-[var(--accent)] to-[var(--primary)] opacity-70 group-hover:opacity-100 transition-opacity" />

            <div>
              {/* Header Lockup */}
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--secondary)]/10 border border-[var(--secondary)]/20 text-[var(--secondary)] shadow-inner group-hover:scale-105 transition-transform">
                    <Smartphone className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="text-xs font-mono text-[var(--text-muted)] tracking-widest uppercase">
                      Android Native (Capacitor)
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-display font-semibold text-[var(--text-primary)]">
                      Mobile Application
                    </h3>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--surface-elevated)] border border-[var(--border)] text-[11px] font-mono text-[var(--text-secondary)]">
                  <Activity className="w-3 h-3 text-[var(--secondary)] animate-pulse" />
                  <span>17.0 MB</span>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-6">
                Native Android package built on Capacitor 8 with automated camera & microphone permissions lifecycle, haptic sign detection feedback, and deep midnight status bar theming.
              </p>

              {/* Feature Highlights */}
              <ul className="space-y-3 mb-8 text-xs sm:text-sm text-[var(--text-secondary)]">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secondary)] shrink-0" />
                  <span>Automatic camera and microphone permissions handshake</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secondary)] shrink-0" />
                  <span>Mobile-first fluid responsive UI with 44px+ touch targets</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--secondary)] shrink-0" />
                  <span>Hardware back button and offline network state listener</span>
                </li>
              </ul>
            </div>

            {/* Actions */}
            <div className="pt-6 border-t border-[var(--border)]/60 flex flex-col sm:flex-row items-center gap-4">
              <button
                type="button"
                onClick={() => handleDownloadTrigger('android', DIRECT_DOWNLOADS.androidZip)}
                className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[var(--secondary)] text-[#111827] font-semibold text-sm shadow-xl hover:shadow-[0_0_25px_rgba(111,163,239,0.4)] hover:brightness-105 active:scale-95 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>
                  {downloadStarted === 'android' ? 'Downloading Mobile App...' : 'Download Android Package'}
                </span>
              </button>

              <a
                href={DIRECT_DOWNLOADS.releasePage}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-4 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] hover:bg-[var(--surface-overlay)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                title="View full GitHub release details"
              >
                <span>Release Notes</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.div>
        </div>

        {/* Bottom Banner: Direct Repository & Integrity Verification */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-12 sm:mt-16 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/70 p-5 sm:p-6 backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[var(--text-secondary)]"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[var(--accent)] shrink-0" />
            <span>
              All binaries signed and validated against GitHub release <strong className="text-[var(--text-primary)]">{RELEASE_TAG}</strong> with SHA-512 blockmaps.
            </span>
          </div>

          <a
            href={DIRECT_DOWNLOADS.releasePage}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[var(--primary)] hover:underline whitespace-nowrap"
          >
            <span>Explore All GitHub Assets</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </motion.div>
      </div>
    </section>
  );
};
