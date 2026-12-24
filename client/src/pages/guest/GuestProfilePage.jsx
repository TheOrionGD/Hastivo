import React, { useState, useEffect } from "react";
import { useLanguage } from "@/hooks/useLanguage";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  User,
  ShieldAlert,
  ArrowUpRight,
  Database,
  Lock,
  Layers,
  Sparkles,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Sun,
  Moon,
  Palette,
  Share2,
  Download,
  Copy,
  ExternalLink,
  Smartphone,
  Monitor,
} from "lucide-react";
import { GuestLayout } from "@/components/guest/GuestLayout";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { sessionManager } from "@/services/auth/sessionManager";
import { useTheme } from "@/context/ThemeContext";

export default function GuestProfilePage() {
  const [session, setSession] = useState(() => sessionManager.getUser());
  const { theme, toggle } = useTheme();
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    return sessionManager.subscribe((user) => setSession(user));
  }, []);

  const guestId = session?.id || session?.uid || "guest_sess_anon";

  const shareText =
    "Here is the Hastivo Assistive Platform I have gone through, it could be useful for you!";
  const githubReleaseUrl = "https://github.com/theoriongd/Hastivo/releases";
  const androidDownloadUrl =
    "https://github.com/theoriongd/Hastivo/releases/download/v2.3.4/Hastivo-v2.3.4.apk";
  const windowsDownloadUrl =
    "https://github.com/theoriongd/Hastivo/releases/download/v2.3.4/Hastivo-Setup-2.3.4.exe";

  const handleCopyShareLink = () => {
    const fullShare = `${shareText}\n• Web Platform: ${window.location.origin}\n• Android App: ${androidDownloadUrl}\n• Windows Software: ${windowsDownloadUrl}\n• GitHub Assets: ${githubReleaseUrl}`;
    navigator.clipboard.writeText(fullShare).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    });
  };

  return (
    <GuestLayout
      activeId="profile"
      title="Guest Profile"
      subtitle="Guest Settings, Appearance, Account Upgrade & Software Access Distribution"
    >
      <div className="w-full space-y-8 pb-12">
        {/* Header Intro */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-6">
          <div>
            <AnimatedHeading
              as="h1"
              className="font-heading text-3xl sm:text-4xl font-bold text-foreground"
            >
              Guest Profile & Preferences
            </AnimatedHeading>
            <p className="mt-2 text-sm sm:text-base text-text-2">
              Manage your appearance themes, account upgrade, and distribution assets directly.
            </p>
          </div>
          <Link to="/upgrade-account">
            <GlassButton
              variant="primary"
              magnetic={true}
              className="gap-2 shrink-0 bg-coral text-charcoal hover:bg-coral/90 font-semibold shadow-lg shadow-coral/20"
            >
              <Sparkles className="w-4 h-4" />
              <span>Upgrade to Permanent Account</span>
              <ArrowUpRight className="w-4 h-4" />
            </GlassButton>
          </Link>
        </div>

        {/* 1. COLOR THEME SWITCHER (Dark Theme or Light Theme) */}
        <GlassCard className="p-6 sm:p-8 space-y-4 border-border/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-coral/10 text-coral">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading text-xl font-bold text-foreground">
                  1. Workspace Color Theme
                </h2>
                <p className="text-xs text-text-3 font-mono">
                  Toggle between high-contrast dark room mode and clean daylight mode
                </p>
              </div>
            </div>
            <span className="font-mono text-xs uppercase px-3 py-1 rounded-full border border-border bg-surface font-semibold text-text-2">
              Active: {theme.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <button
              type="button"
              onClick={() => {
                if (theme !== "dark") toggle();
              }}
              className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                theme === "dark"
                  ? "bg-coral/15 border-coral text-white font-semibold shadow-md"
                  : "bg-surface/50 border-border text-text-2 hover:bg-surface"
              }`}
            >
              <div className="flex items-center gap-3">
                <Moon className="w-5 h-5 text-coral" />
                <div>
                  <span className="text-sm font-bold block">Dark Theme</span>
                  <span className="text-xs text-text-3">
                    Deep OLED black & frosted spatial glow
                  </span>
                </div>
              </div>
              {theme === "dark" && <CheckCircle2 className="w-4 h-4 text-coral" />}
            </button>

            <button
              type="button"
              onClick={() => {
                if (theme !== "light") toggle();
              }}
              className={`p-4 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                theme === "light"
                  ? "bg-blue/15 border-blue text-foreground font-semibold shadow-md"
                  : "bg-surface/50 border-border text-text-2 hover:bg-surface"
              }`}
            >
              <div className="flex items-center gap-3">
                <Sun className="w-5 h-5 text-blue" />
                <div>
                  <span className="text-sm font-bold block">Light Theme</span>
                  <span className="text-xs text-text-3">
                    Clear daylight editorial paper contrast
                  </span>
                </div>
              </div>
              {theme === "light" && <CheckCircle2 className="w-4 h-4 text-blue" />}
            </button>
          </div>
        </GlassCard>

        {/* 2. UPGRADE ACCOUNT DATA CONTAINER */}
        <GlassCard
          borderBeam={true}
          glowHover={true}
          hoverTilt={false}
          className="p-6 sm:p-8 bg-gradient-to-br from-coral/10 via-surface/80 to-blue/10 border-coral/30 space-y-6"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-coral/20 text-coral border border-coral/30 font-mono">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>2. GUEST ACCOUNT UPGRADE DATA</span>
              </div>
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Preserve All Guest Signs, Transcripts & Vocabulary
              </h2>
              <p className="text-sm text-text-2 max-w-xl leading-relaxed">
                Upgrading transfers your session identity (
                <code className="text-xs font-mono text-coral">{guestId}</code>) into a full
                registered profile. Unlocks unlimited sign-to-text recognition, permanent avatar
                settings, and XP milestone progression without losing any progress.
              </p>
            </div>
            <Link to="/upgrade-account" className="w-full md:w-auto shrink-0">
              <GlassButton
                variant="primary"
                magnetic={true}
                className="w-full md:w-auto justify-center gap-2 bg-coral text-charcoal hover:bg-coral/90 font-bold px-7 py-3 shadow-lg"
              >
                <span>Upgrade Account</span>
                <ArrowUpRight className="w-4 h-4" />
              </GlassButton>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-border/60 text-xs font-mono">
            <div className="p-3 rounded-xl bg-surface/60 border border-border">
              <span className="text-text-3 block text-[10px] uppercase">Session ID</span>
              <span className="font-bold text-foreground truncate block">{guestId}</span>
            </div>
            <div className="p-3 rounded-xl bg-surface/60 border border-border">
              <span className="text-text-3 block text-[10px] uppercase">Storage Status</span>
              <span className="font-bold text-coral block">Volatile RAM Cache</span>
            </div>
            <div className="p-3 rounded-xl bg-surface/60 border border-border">
              <span className="text-text-3 block text-[10px] uppercase">Upgrade Benefit</span>
              <span className="font-bold text-emerald-400 block">+20 XP Immediate Bonus</span>
            </div>
          </div>
        </GlassCard>

        {/* 3. SAR SYSTEM (Software Access & Release Distribution) */}
        <GlassCard className="p-6 sm:p-8 space-y-6 border-blue/30 bg-gradient-to-br from-blue/5 via-surface/80 to-transparent">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue/20 text-blue border border-blue/30 font-mono">
                <Share2 className="w-3.5 h-3.5" />
                <span>3. SAR SYSTEM — SOFTWARE ACCESS & RELEASES</span>
              </div>
              <h2 className="font-heading text-xl font-bold text-foreground pt-1">
                Direct Asset Sharing & Native Application Downloads
              </h2>
            </div>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-blue/40 bg-blue/15 hover:bg-blue/25 text-blue text-xs font-mono font-bold transition-all cursor-pointer shadow-sm"
            >
              {copiedLink ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>{copiedLink ? "Full Share Link Copied!" : "Copy Share Link"}</span>
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-surface/80 border border-border space-y-2">
            <p className="text-xs text-text-3 font-mono uppercase tracking-wider font-semibold">
              Ready-to-Send Social Message
            </p>
            <p className="text-sm text-foreground font-serif italic border-l-2 border-blue pl-3 py-1">
              “{shareText}”
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Android APK Link */}
            <a
              href={androidDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-5 rounded-2xl border border-border/80 bg-surface/60 hover:border-emerald-400/50 hover:bg-surface transition-all flex items-start justify-between shadow-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-sm text-foreground">Android Application</span>
                </div>
                <p className="text-xs text-text-2">
                  Native Android APK with MediaPipe camera acceleration
                </p>
                <span className="text-[11px] font-mono text-emerald-400 font-semibold block pt-1">
                  Download Hastivo-v2.3.4.apk &darr;
                </span>
              </div>
              <Download className="w-4 h-4 text-text-3 group-hover:text-emerald-400 transition-colors" />
            </a>

            {/* Windows Desktop Software Link */}
            <a
              href={windowsDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-5 rounded-2xl border border-border/80 bg-surface/60 hover:border-blue/50 hover:bg-surface transition-all flex items-start justify-between shadow-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-blue" />
                  <span className="font-bold text-sm text-foreground">
                    Windows Desktop Software
                  </span>
                </div>
                <p className="text-xs text-text-2">
                  Offline Electron installer with Picture-in-Picture Companion HUD
                </p>
                <span className="text-[11px] font-mono text-blue font-semibold block pt-1">
                  Download Hastivo-Setup-2.3.4.exe &darr;
                </span>
              </div>
              <Download className="w-4 h-4 text-text-3 group-hover:text-blue transition-colors" />
            </a>
          </div>

          {/* GitHub ID & Source Release Asset Link */}
          <div className="p-4 rounded-xl border border-border/70 bg-surface/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 font-mono">
              <span className="text-text-3">GITHUB REPOSITORY ASSETS:</span>
              <span className="text-foreground font-bold">theoriongd/Hastivo @ v2.3.4</span>
            </div>
            <a
              href={githubReleaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-coral hover:underline font-mono font-semibold"
            >
              <span>View All Release Assets</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </GlassCard>
      </div>
    </GuestLayout>
  );
}
