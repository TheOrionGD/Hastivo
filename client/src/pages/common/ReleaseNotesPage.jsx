import React from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Rocket,
  Tag,
  Calendar,
  Sparkles,
  CheckCircle2,
  Zap,
  Shield,
  Layers,
  ArrowLeft,
} from "lucide-react";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { AnimatedList, Badge, SoftBlurIn } from "@/components/ui/smoothui";
import { GlassCard } from "@/components/glass/GlassCard";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";
import { useLanguage } from "@/hooks/useLanguage";

const RELEASES = [
  {
    version: "v2026.3.0",
    date: "November 29, 2026",
    badge: "Current Release",
    headline: "2-Way Verification, Global Common Screens & System Resiliency",
    changes: [
      {
        type: "feature",
        text: "Introduced 2-Way Account Recovery & Verification with 6-character alphanumeric Security Key or Email OTP.",
      },
      {
        type: "feature",
        text: "Added dedicated Guest Profile with immediate one-click account upgrade pathway preserving all session data.",
      },
      {
        type: "feature",
        text: "Rolled out 12 Global Common Screens: Support Center, Help & FAQ, Report a Bug, Release Notes, System Status, Security, and Cookie Policy.",
      },
      {
        type: "enhancement",
        text: "Implemented comprehensive error architecture: dedicated 404, Unauthorized (403), Maintenance (503), Network Error, and Session Expired screens.",
      },
      {
        type: "component",
        text: "Added standardized reusable ConfirmationModal and EmptyState with SmoothUI motion physics.",
      },
    ],
  },
  {
    version: "v2026.2.1",
    date: "October 14, 2026",
    badge: "Milestone",
    headline: "Avatar Kinematics & MediaPipe Vision Upgrade",
    changes: [
      {
        type: "enhancement",
        text: "Sub-millimeter finger tracking accuracy using optimized WebAssembly MediaPipe Vision pipeline.",
      },
      {
        type: "enhancement",
        text: "Reduced 3D avatar facial blendshape latency to under 30ms during continuous conversational glossing.",
      },
      {
        type: "security",
        text: "Enforced strict zero-storage webcam telemetry policies across all guest and authenticated sessions.",
      },
    ],
  },
  {
    version: "v2026.1.0",
    date: "August 02, 2026",
    badge: "Initial Launch",
    headline: "Hastivo Assistive Indian Sign Language Platform Genesis",
    changes: [
      {
        type: "feature",
        text: "Launch of bidirectional Text-to-Sign synthesis and Camera Sign-to-Text translation for ISL.",
      },
      {
        type: "feature",
        text: "Role-based workspaces for Citizens, Administrators, and Accessibility Researchers.",
      },
    ],
  },
];

export default function ReleaseNotesPage() {
  return (
    <div className="min-h-[100svh] bg-background text-foreground flex flex-col justify-between selection:bg-coral selection:text-charcoal">
      <header className="vision-ornament mx-auto w-full max-w-6xl px-5 py-3 sm:px-8 flex items-center justify-between mb-4 sticky top-0 bg-background/85 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-3">
            <BrandMark size={28} />
            <span className="font-display text-lg font-medium tracking-tight">Hastivo</span>
          </Link>
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-mono border border-coral/40 text-coral rounded-full bg-coral/5">
            Release Notes
          </span>
        </div>
        <ThemeSwitch />
      </header>

      <main className="flex-1 w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16 space-y-10">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-blue/10 text-blue border border-blue/20">
            <Rocket className="w-3.5 h-3.5" />
            <span>Product Changelog & Updates</span>
          </div>
          <AnimatedHeading
            as="h1"
            className="font-display text-4xl sm:text-5xl font-medium tracking-tight"
          >
            Release Notes & Changelog
          </AnimatedHeading>
          <p className="text-text-2 text-base">
            Track new features, computer vision enhancements, and security fixes rolled out to
            Hastivo.
          </p>
        </div>

        <div className="space-y-8 relative before:absolute before:inset-0 before:left-4 sm:before:left-6 before:w-0.5 before:bg-border/60">
          {RELEASES.map((rel, idx) => (
            <div key={idx} className="relative pl-10 sm:pl-14 space-y-4">
              {/* Dot */}
              <div className="absolute left-2.5 sm:left-4.5 top-2 w-3.5 h-3.5 rounded-full bg-coral ring-4 ring-background" />

              <GlassCard borderBeam={idx === 0} className="p-6 sm:p-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xl font-bold text-foreground">
                      {rel.version}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-coral/15 text-coral border border-coral/30">
                      {rel.badge}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-text-3 font-mono">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{rel.date}</span>
                  </div>
                </div>

                <h2 className="font-heading text-lg sm:text-xl font-bold text-foreground">
                  {rel.headline}
                </h2>

                <ul className="space-y-2.5 text-sm text-text-2 pt-2 border-t border-border/40">
                  {rel.changes.map((ch, cIdx) => (
                    <li key={cIdx} className="flex items-start gap-3">
                      <span className="p-1 rounded-md bg-surface text-coral mt-0.5 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                      <span>{ch.text}</span>
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-border/80 px-5 py-6 text-center text-xs text-text-3 font-mono">
        Hastivo Platform Versioning &copy; 2026.
      </footer>
    </div>
  );
}
