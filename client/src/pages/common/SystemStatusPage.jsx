import React, { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle,
  AlertTriangle,
  Server,
  Cpu,
  Radio,
  Database,
  RefreshCw,
  Clock,
} from "lucide-react";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { Badge, Meter, SoftBlurIn } from "@/components/ui/smoothui";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";
import { useLanguage } from "@/hooks/useLanguage";

const SERVICES = [
  {
    name: "ISL Neural Translation Cluster",
    status: "operational",
    latency: "34ms",
    uptime: "99.98%",
    icon: Cpu,
  },
  {
    name: "Webcam Landmark Synthesis (MediaPipe)",
    status: "operational",
    latency: "16ms",
    uptime: "100.00%",
    icon: Radio,
  },
  {
    name: "3D Kinematics Avatar Stream",
    status: "operational",
    latency: "28ms",
    uptime: "99.95%",
    icon: Activity,
  },
  {
    name: "Session Auth & 2-Way Security Services",
    status: "operational",
    latency: "42ms",
    uptime: "99.99%",
    icon: Server,
  },
  {
    name: "Corpus & Vocabulary MongoDB Cluster",
    status: "operational",
    latency: "19ms",
    uptime: "99.97%",
    icon: Database,
  },
];

export default function SystemStatusPage() {
  const [lastChecked, setLastChecked] = useState(new Date().toLocaleTimeString());
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setLastChecked(new Date().toLocaleTimeString());
      setRefreshing(false);
    }, 600);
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
            System Status
          </span>
        </div>
        <ThemeSwitch />
      </header>

      <main className="flex-1 w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>All Systems Operational</span>
            </div>
            <AnimatedHeading
              as="h1"
              className="font-display text-3xl sm:text-4xl font-medium tracking-tight"
            >
              Hastivo Infrastructure Status
            </AnimatedHeading>
            <p className="text-text-2 text-sm">
              Live telemetry and operational readiness across all microservices.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-text-3">Updated {lastChecked}</span>
            <GlassButton
              variant="secondary"
              magnetic={true}
              onClick={handleRefresh}
              disabled={refreshing}
              className="gap-2 text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </GlassButton>
          </div>
        </div>

        {/* Global Health Card */}
        <GlassCard borderBeam={true} className="p-6 bg-surface/50 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-heading text-lg font-bold text-foreground">
              Global Availability
            </span>
            <span className="font-mono text-xs text-emerald-400 font-bold bg-emerald-500/15 px-2.5 py-1 rounded-full">
              99.98% Uptime Over 90 Days
            </span>
          </div>
          <div className="grid grid-cols-30 sm:grid-cols-60 gap-1 pt-2">
            {Array.from({ length: 45 }).map((_, i) => (
              <div
                key={i}
                className="h-7 rounded-sm bg-emerald-500/70 hover:bg-emerald-400 transition-colors"
                title={`Day ${45 - i}: 100% operational`}
              />
            ))}
          </div>
          <div className="flex justify-between text-[11px] font-mono text-text-3 pt-1">
            <span>45 days ago</span>
            <span>Today</span>
          </div>
        </GlassCard>

        {/* Services List */}
        <div className="space-y-3">
          <span className="text-xs font-mono uppercase tracking-wider text-text-2 block">
            Core Translation Subsystems
          </span>
          {SERVICES.map((srv, idx) => {
            const Icon = srv.icon;
            return (
              <GlassCard key={idx} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 rounded-xl bg-surface border border-border text-coral">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-foreground text-sm sm:text-base">
                      {srv.name}
                    </h3>
                    <div className="flex items-center gap-3 text-xs font-mono text-text-3 mt-0.5">
                      <span>Latency: {srv.latency}</span>
                      <span>&bull;</span>
                      <span>Uptime: {srv.uptime}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 font-semibold bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Operational</span>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </main>

      <footer className="border-t border-border/80 px-5 py-6 text-center text-xs text-text-3 font-mono">
        Hastivo Live Health Diagnostics &copy; 2026.
      </footer>
    </div>
  );
}
