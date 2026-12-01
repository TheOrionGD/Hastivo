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
  ArrowRight,
  FileCode2,
  HardDrive,
  Check
} from 'lucide-react';
import { ScrollStoryElement } from '../animation/ScrollStoryElement';
import { ScrollScrubText } from '../animation/ScrollScrubText';
import {
  ShineText,
  ScrambleHover,
} from './ui/smoothui';

const RELEASE_TAG = 'v2.3.4';
const GITHUB_REPO_URL = 'https://github.com/TheOrionGD/Hastivo';
const DIRECT_DOWNLOADS = {
  windowsExe: `https://github.com/TheOrionGD/Hastivo/releases/download/${RELEASE_TAG}/HastivoSetup-2.3.4-x64.exe`,
  windowsBlockmap: `https://github.com/TheOrionGD/Hastivo/releases/download/${RELEASE_TAG}/HastivoSetup-2.3.4-x64.exe.blockmap`,
  androidZip: `https://github.com/TheOrionGD/Hastivo/releases/download/${RELEASE_TAG}/HastivoMobile-Capacitor-Android-v2.3.4.zip`,
  releasePage: `https://github.com/TheOrionGD/Hastivo/releases/tag/${RELEASE_TAG}`,
};

interface DownloadAssetItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  platform: 'windows' | 'android';
  badge: string;
  fileSize: string;
  version: string;
  architecture: string;
  image: string;
  summary: string;
  impact: string;
  keyHighlights: string[];
  specs: { label: string; value: string }[];
  primaryDownloadUrl: string;
  secondaryActionLabel?: string;
  secondaryActionUrl?: string;
}

const DOWNLOAD_ASSETS: DownloadAssetItem[] = [
  {
    id: 'windows-desktop',
    number: '01',
    title: 'Windows Desktop App',
    subtitle: 'For Windows 10 & 11 PCs and Laptops',
    platform: 'windows',
    badge: 'Desktop Edition',
    fileSize: '103.1 MB',
    version: 'v2.3.4 (x64)',
    architecture: 'Standard PC / Laptop',
    image: './assets/showcase-ai/vision-tracking.png',
    summary:
      'Full-featured Windows application designed for everyday laptops and desktops. Runs fast and smoothly with your built-in webcam and remains completely usable even when you are offline without internet.',
    impact:
      'Zero extra hardware required • Works with ordinary webcams • 100% on-device privacy guarantee',
    keyHighlights: [
      'Easy installer with automatic updates',
      'Smooth, responsive live sign language translation',
      'Works completely offline without cloud uploads',
      'Full 7-language support with simple settings'
    ],
    specs: [
      { label: 'File Size', value: '103.1 MB' },
      { label: 'System', value: 'Windows 10 / 11' },
      { label: 'Format', value: 'Standard .exe' },
      { label: 'Camera', value: 'Standard Webcam' }
    ],
    primaryDownloadUrl: DIRECT_DOWNLOADS.windowsExe,
    secondaryActionLabel: 'Update Package',
    secondaryActionUrl: DIRECT_DOWNLOADS.windowsBlockmap
  },
  {
    id: 'android-mobile',
    number: '02',
    title: 'Android Mobile App',
    subtitle: 'For Android Smartphones & Tablets',
    platform: 'android',
    badge: 'Mobile Edition',
    fileSize: '17.0 MB',
    version: 'v2.3.4 Native',
    architecture: 'Android 9.0+',
    image: './assets/showcase-ai/bilateral-conversation.png',
    summary:
      'Pocket-sized sign language translator for anywhere on the go. Designed with big, easy-to-tap buttons, gentle vibration confirmation when signs are detected, and clear spoken voice playback.',
    impact:
      'Instant camera setup • Hand-held two-way conversation • Lightweight battery-efficient package',
    keyHighlights: [
      'One-tap setup for camera and microphone',
      'Mobile-first responsive design for comfortable one-hand use',
      'Instant voice output with volume controls',
      'Low memory footprint that runs well on budget phones'
    ],
    specs: [
      { label: 'File Size', value: '17.0 MB' },
      { label: 'System', value: 'Android 9.0+' },
      { label: 'Format', value: 'Mobile Package' },
      { label: 'Feedback', value: 'Gentle Haptics' }
    ],
    primaryDownloadUrl: DIRECT_DOWNLOADS.androidZip,
    secondaryActionLabel: "What's New",
    secondaryActionUrl: DIRECT_DOWNLOADS.releasePage
  }
];

export const DownloadSection: React.FC = () => {
  const [activeAssetIndex, setActiveAssetIndex] = useState(0);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const activeAsset = DOWNLOAD_ASSETS[activeAssetIndex];

  const handleDownload = (asset: DownloadAssetItem) => {
    setDownloadingId(asset.id);
    window.open(asset.primaryDownloadUrl, '_blank', 'noopener,noreferrer');
    setTimeout(() => {
      setDownloadingId(null);
    }, 4000);
  };

  return (
    <section
      id="downloads"
      className="relative w-full border-t border-[var(--divider)] bg-[var(--background)] transition-colors overflow-hidden py-10 sm:py-16 md:py-20"
      aria-label="04 Download Official Applications"
    >
      <div className="max-w-[1720px] w-full mx-auto px-4 sm:px-8 lg:px-14 flex flex-col justify-between">
        {/* Top Header Row with Category & Progress Bar (Matching Section 4 layout) */}
        <div className="grid grid-cols-12 gap-4 sm:gap-6 items-center border-b border-[var(--divider)] pb-4 sm:pb-6">
          <div className="col-span-12 sm:col-span-5 flex items-center gap-3">
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--primary)] font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--primary)] animate-pulse" />
              <ScrambleHover duration={400}>Downloads / Assets</ScrambleHover>
            </span>
            <span className="text-[var(--border)]">|</span>
            <span className="font-mono text-xs text-[var(--text-muted)] uppercase tracking-wider">
              <ShineText baseColor="var(--text-muted)" shineColor="var(--primary)">
                Official Releases
              </ShineText>
            </span>
          </div>

          {/* Progress / Step Indicator (Matching Section 4) */}
          <div className="col-span-12 sm:col-span-7 flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
              <span>PLATFORM</span>
              <strong className="text-[var(--text-primary)] font-bold text-sm">
                0{activeAssetIndex + 1}
              </strong>
              <span>/ 0{DOWNLOAD_ASSETS.length}</span>
            </div>

            {/* Segmented Progress Track */}
            <div className="w-28 sm:w-44 h-1.5 bg-[var(--surface-elevated)] border border-[var(--border)] relative overflow-hidden rounded-full">
              <div
                className="h-full bg-gradient-to-r from-[var(--secondary)] via-[var(--primary)] to-amber-400 transition-all duration-300"
                style={{ width: `${((activeAssetIndex + 1) / DOWNLOAD_ASSETS.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Split Content: Left Fixed Narrative & Right Card Stage (Matching Section 4) */}
        <div className="grid grid-cols-12 gap-8 lg:gap-14 items-center my-auto py-6 sm:py-8 lg:py-10">
          {/* Left Column: Bold Sticky Editorial Narrative */}
          <div className="col-span-12 lg:col-span-5 flex flex-col justify-center">
            {/* Title: Character-level animation */}
            <ScrollStoryElement
              as="h2"
              granularity="chars"
              variant="chromatic-lift"
              start="top 85%"
              end="bottom 50%"
              stagger={0.03}
              className="font-felix text-3xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight text-[var(--text-primary)] uppercase mb-3 sm:mb-5 select-none"
            >
              GET HASTIVO.
            </ScrollStoryElement>

            {/* Scroll-Driven Character-by-Character Progress Narrative */}
            <ScrollScrubText
              type="words"
              className="font-exo text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed mb-6 max-w-xl"
            >
              Download Hastivo natively for your Windows computer or Android smartphone. Clean, fast, and completely free of charge—with zero hardware requirements and full on-device privacy protection.
            </ScrollScrubText>

            {/* Dynamic Step Index Points-Level Pills (Matching Section 4 Pills) */}
            <div className="flex flex-wrap gap-2.5 pt-1">
              {DOWNLOAD_ASSETS.map((asset, idx) => (
                <button
                  key={asset.id}
                  onClick={() => setActiveAssetIndex(idx)}
                  className={`px-3.5 py-2 text-xs font-mono transition-all duration-200 border cursor-pointer flex items-center gap-2 ${
                    activeAssetIndex === idx
                      ? 'border-[var(--primary)] bg-[var(--primary)] text-white font-bold shadow-md scale-102'
                      : 'border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:border-[var(--primary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {asset.platform === 'windows' ? (
                    <Monitor className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Smartphone className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{asset.number} • {asset.platform === 'windows' ? 'Windows (x64)' : 'Android (APK)'}</span>
                </button>
              ))}
            </div>

            {/* Indicator Prompt */}
            <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex items-center gap-3 text-xs font-mono text-[var(--text-muted)]">
              <span className="w-1.5 h-5 bg-[var(--primary)] rounded-full animate-pulse" />
              <span>Select a platform above or explore features on the right card</span>
            </div>
          </div>

          {/* Right Column: Section 4 Pinned Journey Card Style */}
          <div className="col-span-12 lg:col-span-7 relative w-full flex items-center justify-center">
            <div
              key={activeAsset.id}
              className="w-full flex flex-col justify-between p-5 sm:p-7 md:p-9 border border-[var(--border)] bg-[var(--surface)] shadow-2xl transition-all duration-300"
            >
              {/* Card Top: Number, Category & Platform Info (Matching Section 4) */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--border-subtle)] font-mono text-xs text-[var(--text-muted)]">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-[var(--primary)] text-white font-bold text-xs uppercase tracking-wider">
                      ASSET {activeAsset.number}
                    </span>
                    <span className="text-[var(--text-secondary)] font-semibold">
                      HASTIVO {activeAsset.badge}
                    </span>
                  </div>
                  <span className="text-[var(--secondary)] font-bold">
                    File Size: {activeAsset.fileSize}
                  </span>
                </div>

                {/* Visual Media & Description Row */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-6 items-center mb-4">
                  <div className="sm:col-span-5 relative aspect-16/10 overflow-hidden bg-black border border-[var(--border-subtle)] shadow-inner">
                    <img
                      src={activeAsset.image}
                      alt={activeAsset.title}
                      className="w-full h-full object-cover filter contrast-110"
                      loading="lazy"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/80 font-mono text-[10px] text-white border border-white/10 uppercase">
                      {activeAsset.version}
                    </div>
                  </div>

                  <div className="sm:col-span-7">
                    <h3 className="font-felix text-2xl sm:text-3xl text-[var(--text-primary)] uppercase leading-tight mb-1.5">
                      {activeAsset.title}
                    </h3>
                    <div className="font-mono text-xs text-[var(--secondary)] font-semibold mb-2">
                      {activeAsset.subtitle}
                    </div>
                    <p className="font-exo text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {activeAsset.summary}
                    </p>
                  </div>
                </div>

                {/* Key Highlights Checklist (Mobile-friendly grid) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4 font-mono text-xs text-[var(--text-secondary)]">
                  {activeAsset.keyHighlights.map((highlight, hIdx) => (
                    <div key={hIdx} className="flex items-center gap-2 p-2 bg-[var(--surface-elevated)] border border-[var(--border-subtle)]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                      <span className="truncate">{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Middle: Impact Strip (Matching Section 4 Clinical Impact strip) */}
              <div className="p-3 bg-[var(--surface-elevated)] border-l-2 border-[var(--primary)] font-mono text-xs text-[var(--text-secondary)] mb-4">
                <strong className="text-[var(--text-primary)] block mb-0.5">
                  Verified Safety & Privacy:
                </strong>
                <span>{activeAsset.impact}</span>
              </div>

              {/* Card Bottom: Specs & Action Download Button (Matching Section 4 card bottom) */}
              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
                  <HardDrive className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                  <span className="truncate">
                    SHA-512 Signed • {RELEASE_TAG}
                  </span>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {activeAsset.secondaryActionUrl && activeAsset.secondaryActionLabel && (
                    <a
                      href={activeAsset.secondaryActionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-initial px-3.5 py-2.5 bg-[var(--surface-elevated)] border border-[var(--border)] hover:border-[var(--secondary)] text-[var(--text-primary)] hover:text-[var(--secondary)] font-mono text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-1.5 transition-all shadow-sm"
                      title={activeAsset.secondaryActionLabel}
                    >
                      <FileCode2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{activeAsset.secondaryActionLabel}</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDownload(activeAsset)}
                    className="flex-1 sm:flex-initial px-5 py-2.5 bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white font-mono text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>
                      {downloadingId === activeAsset.id
                        ? 'Starting Download...'
                        : `Download (${activeAsset.fileSize})`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Status Ribbon (Matching Section 4 Bottom Ribbon) */}
        <div className="border-t border-[var(--divider)] pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>All packages verified and signed against GitHub release {RELEASE_TAG}</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={DIRECT_DOWNLOADS.releasePage}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--primary)] hover:underline inline-flex items-center gap-1 font-semibold"
            >
              <span>View GitHub Release Assets</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
