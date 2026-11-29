import React, { useState, useEffect } from "react";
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
} from "lucide-react";
import { GuestLayout } from "@/components/guest/GuestLayout";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { sessionManager } from "@/services/auth/sessionManager";

export default function GuestProfilePage() {
  const [session, setSession] = useState(() => sessionManager.getUser());
  const [telemetryUsage, setTelemetryUsage] = useState({
    translationsUsed: 7,
    translationsMax: 25,
    cameraMinutesUsed: 4,
    cameraMinutesMax: 15,
  });

  useEffect(() => {
    return sessionManager.subscribe((user) => setSession(user));
  }, []);

  const guestId = session?.id || session?.uid || "guest_sess_anon";

  return (
    <GuestLayout
      activeId="profile"
      title="Guest Profile & Session"
      subtitle="Anonymous Citizen Session & Account Persistence Gateway"
    >
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        {/* Header Intro */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-6">
          <div>
            <AnimatedHeading as="h1" className="font-heading text-3xl sm:text-4xl font-bold text-foreground">
              Guest Identity & Profile
            </AnimatedHeading>
            <p className="mt-2 text-sm sm:text-base text-text-2">
              You are currently navigating with an anonymous guest session token.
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

        {/* Upgrade Banner Card */}
        <GlassCard
          borderBeam={true}
          glowHover={true}
          hoverTilt={false}
          className="p-6 sm:p-8 bg-gradient-to-br from-coral/10 via-surface/80 to-blue/10 border-coral/30"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-coral/20 text-coral border border-coral/30 font-mono">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>EPHEMERAL GUEST SESSION ACTIVE</span>
              </div>
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Preserve Your Signs, Transcripts & Vocabulary
              </h2>
              <p className="text-sm text-text-2 max-w-xl leading-relaxed">
                Upgrading to a verified Citizen account permanently preserves your custom gestures, saved translations, and unlocks unlimited camera translation sessions without losing any existing session activity.
              </p>
            </div>
            <Link to="/upgrade-account" className="w-full md:w-auto">
              <GlassButton
                variant="primary"
                magnetic={true}
                className="w-full md:w-auto justify-center gap-2 bg-foreground text-background hover:bg-foreground/90 font-semibold px-6 py-3"
              >
                <span>Upgrade Account</span>
                <ArrowUpRight className="w-4 h-4" />
              </GlassButton>
            </Link>
          </div>
        </GlassCard>

        {/* Session Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Identity & Security */}
          <GlassCard className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-primary/10 text-primary">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-foreground">Session Credential</h3>
                <p className="text-xs text-text-3 font-mono">Anonymous Token ID</p>
              </div>
            </div>

            <div className="rounded-xl border border-border/80 bg-surface/50 p-3 space-y-2 font-mono text-xs">
              <div className="flex justify-between items-center text-text-2">
                <span>IDENTITY:</span>
                <span className="text-foreground font-semibold">{guestId}</span>
              </div>
              <div className="flex justify-between items-center text-text-2">
                <span>ROLE:</span>
                <span className="text-coral font-semibold">Guest Citizen</span>
              </div>
              <div className="flex justify-between items-center text-text-2">
                <span>STORAGE SCOPE:</span>
                <span className="text-foreground">Volatile Session Cache</span>
              </div>
            </div>

            <div className="pt-2 text-xs text-text-2 space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Zero telemetry stored on remote cloud disks</span>
              </div>
              <div className="flex items-center gap-2 text-text-3">
                <KeyRound className="w-4 h-4 shrink-0" />
                <span>2-way Security Key verification available upon upgrade</span>
              </div>
            </div>
          </GlassCard>

          {/* Usage Limits */}
          <GlassCard className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-coral/10 text-coral">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-foreground">Guest Tier Quota</h3>
                <p className="text-xs text-text-3">Daily trial allowances</p>
              </div>
            </div>

            <div className="space-y-4 pt-1">
              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-text-2">Sign Translations:</span>
                  <span className="font-semibold text-foreground">
                    {telemetryUsage.translationsUsed} / {telemetryUsage.translationsMax} calls
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface/90 overflow-hidden border border-border">
                  <div
                    className="h-full bg-coral transition-all rounded-full"
                    style={{
                      width: `${(telemetryUsage.translationsUsed / telemetryUsage.translationsMax) * 100}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-text-2">Live Camera Landmarks:</span>
                  <span className="font-semibold text-foreground">
                    {telemetryUsage.cameraMinutesUsed} / {telemetryUsage.cameraMinutesMax} mins
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface/90 overflow-hidden border border-border">
                  <div
                    className="h-full bg-blue transition-all rounded-full"
                    style={{
                      width: `${(telemetryUsage.cameraMinutesUsed / telemetryUsage.cameraMinutesMax) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <p className="text-xs text-text-3 pt-2">
              Need unrestricted bandwidth? Upgrade now to lift all daily rate limits.
            </p>
          </GlassCard>
        </div>
      </div>
    </GuestLayout>
  );
}