import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Cookie, Shield, Check, X, Sliders, CheckCircle2 } from "lucide-react";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";
import { useLanguage } from "@/hooks/useLanguage";

export default function CookiePolicyPage() {
  const { translate, meta } = useLanguage();
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [preferencesSaved, setPreferencesSaved] = useState(false);

  const handleSave = () => {
    setPreferencesSaved(true);
    setTimeout(() => setPreferencesSaved(false), 3000);
  };

  return (
    <div className="min-h-[100svh] bg-background text-foreground flex flex-col justify-between selection:bg-coral selection:text-charcoal">
      <header className="vision-ornament mx-auto w-full max-w-6xl px-5 py-3 sm:px-8 flex items-center justify-between mb-4 sticky top-0 bg-background/85 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-3">
            <BrandMark size={28} />
            <span className="font-display text-lg font-medium tracking-tight">Hastivo</span>
          </Link>
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-mono border border-coral/40 text-coral rounded-full bg-coral/5">
            Cookie Policy
          </span>
        </div>
        <ThemeSwitch />
      </header>

      <main className="flex-1 w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16 space-y-8">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <Cookie className="w-3.5 h-3.5" />
            <span>Storage & Cookie Governance</span>
          </div>
          <AnimatedHeading
            as="h1"
            className="font-display text-4xl sm:text-5xl font-medium tracking-tight"
          >
            Cookie & Local Storage Policy
          </AnimatedHeading>
          <p className="text-text-2 text-base">
            Understand how Hastivo utilizes browser local storage, cookies, and tokens to enable
            seamless sign language communication.
          </p>
        </div>

        <GlassCard className="p-6 sm:p-8 space-y-6">
          <div className="space-y-4 text-sm sm:text-base text-text-2 leading-relaxed">
            <h2 className="font-heading text-xl font-bold text-foreground">
              1. What Are Cookies & Local Storage?
            </h2>
            <p>
              Cookies and local browser storage are small encrypted data strings stored on your
              device to remember user preferences (such as your chosen light or dark theme), manage
              active sign-in sessions, and retain your vocabulary favorites.
            </p>

            <h2 className="font-heading text-xl font-bold text-foreground pt-4">
              2. Categories of Storage We Use
            </h2>

            <div className="space-y-4 pt-2">
              <div className="p-4 rounded-2xl border border-border/80 bg-surface/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">Strictly Necessary Storage</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                    Required
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-text-2">
                  Essential for authentication, JWT session verification, theme preference
                  persistence, and spatial token management. These cannot be disabled.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-border/80 bg-surface/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">
                    Performance & AI Telemetry Cache
                  </span>
                  <button
                    type="button"
                    onClick={() => setAnalyticsEnabled(!analyticsEnabled)}
                    className={`text-xs font-mono px-3 py-1 rounded-full cursor-pointer transition-colors ${
                      analyticsEnabled
                        ? "bg-coral text-charcoal font-semibold"
                        : "bg-surface border border-border text-text-2"
                    }`}
                  >
                    {analyticsEnabled ? "Enabled" : "Disabled"}
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-text-2">
                  Anonymous performance benchmarks capturing WebGL frame rates and model inference
                  latency to diagnose low-end device stutter. No video frames are ever captured.
                </p>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              {preferencesSaved && (
                <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Preferences saved!
                </span>
              )}
              <GlassButton variant="primary" onClick={handleSave} className="ml-auto">
                Save Cookie Preferences
              </GlassButton>
            </div>
          </div>
        </GlassCard>
      </main>

      <footer className="border-t border-border/80 px-5 py-6 text-center text-xs text-text-3 font-mono">
        Hastivo Platform Data Governance &copy; 2026.
      </footer>
    </div>
  );
}
