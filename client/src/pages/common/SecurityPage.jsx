import React from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  EyeOff,
  KeyRound,
  FileText,
  Server,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { GlassCard } from "@/components/glass/GlassCard";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";
import { useLanguage } from "@/hooks/useLanguage";

const SECURITY_PILLARS = [
  {
    title: "Zero-Storage Camera Telemetry",
    desc: "Hastivo executes computer vision skeletal models strictly within your browser's local sandbox memory. No raw video streams, recorded frames, or webcam clips ever leave your device or reach cloud disks.",
    icon: EyeOff,
  },
  {
    title: "2-Way Verification Architecture",
    desc: "Accounts support dual-path authentication via time-bound 6-digit email OTPs and 6-character user-registered Security Keys with salted bcrypt hashing.",
    icon: KeyRound,
  },
  {
    title: "End-to-End Encrypted Sessions",
    desc: "All spatial gloss transfers, translation queries, and profile synchronizations are secured via TLS 1.3 transport encryption and strict cryptographic session signatures.",
    icon: Lock,
  },
  {
    title: "Tamper-Evident Security Audit Logs",
    desc: "Critical authentication and access events generate append-only audit log records for monitoring anomalous authorization attempts.",
    icon: Server,
  },
];

export default function SecurityPage() {
  return (
    <div className="min-h-[100svh] bg-background text-foreground flex flex-col justify-between selection:bg-coral selection:text-charcoal">
      <header className="vision-ornament mx-auto w-full max-w-6xl px-5 py-3 sm:px-8 flex items-center justify-between mb-4 sticky top-0 bg-background/85 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-3">
            <BrandMark size={28} />
            <span className="font-display text-lg font-medium tracking-tight">Hastivo</span>
          </Link>
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-mono border border-coral/40 text-coral rounded-full bg-coral/5">
            Security & Trust
          </span>
        </div>
        <ThemeSwitch />
      </header>

      <main className="flex-1 w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16 space-y-10">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Platform Trust & Security Architecture</span>
          </div>
          <AnimatedHeading
            as="h1"
            className="font-display text-4xl sm:text-5xl font-medium tracking-tight"
          >
            Security, Privacy & Spatial Safety
          </AnimatedHeading>
          <p className="text-text-2 text-base">
            How Hastivo safeguards your biometric gesture data, camera streams, and personal
            accounts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SECURITY_PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <GlassCard key={idx} hoverTilt={true} glowHover={true} className="p-6 space-y-3">
                <div className="p-3 w-fit rounded-2xl bg-coral/10 text-coral">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-lg font-bold text-foreground">{pillar.title}</h3>
                <p className="text-sm text-text-2 leading-relaxed">{pillar.desc}</p>
              </GlassCard>
            );
          })}
        </div>

        {/* Responsible Disclosure */}
        <GlassCard borderBeam={true} className="p-8 space-y-3 bg-surface/50">
          <h2 className="font-heading text-xl font-bold text-foreground">
            Vulnerability Disclosure & Bug Bounty
          </h2>
          <p className="text-sm text-text-2 leading-relaxed">
            Hastivo welcomes security researchers to responsibly report vulnerabilities in our web
            clients, AI APIs, or authentication infrastructure. If you discover a potential
            vulnerability, please email us directly at{" "}
            <span className="font-mono text-coral font-semibold">security@hastivo.org</span> with
            reproducible steps.
          </p>
        </GlassCard>
      </main>

      <footer className="border-t border-border/80 px-5 py-6 text-center text-xs text-text-3 font-mono">
        Hastivo Assistive Information Security &copy; 2026.
      </footer>
    </div>
  );
}
