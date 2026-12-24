import React, { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Award,
  Sparkles,
  TrendingUp,
  Lock,
  Unlock,
  CheckCircle2,
  ChevronRight,
  Info,
  Layers,
  Camera,
  Users,
  BookOpen,
  Video,
  MessageSquare,
  Bot,
  UserCheck,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { UniversalTutorialGate } from "@/components/tutorial/UniversalTutorialGate";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton, GlassBadge } from "@/components/glass/GlassControls";
import { TiltCard, NumberFlow, ShineText, BorderBeam } from "@/components/ui/smoothui";
import { useXP, FEATURE_THRESHOLDS } from "@/context/XPContext";
import { useLanguage } from "@/hooks/useLanguage";

export default function XPProgressionPage() {
  const { xp, percentile, unlockedFeatures, claimMilestone, milestonePending } = useXP();
  const { translate } = useLanguage();
  const [activeTab, setActiveTab] = useState("overview");

  const TIERS = [
    {
      id: "text-to-sign",
      title: "Text-to-Sign 3D Studio",
      threshold: FEATURE_THRESHOLDS["text-to-sign"],
      icon: Layers,
      description: "Full avatar bone kinematics, speech synthesizer, and adaptive playback speed.",
    },
    {
      id: "sign-to-text",
      title: "Sign-to-Text Studio",
      threshold: FEATURE_THRESHOLDS["sign-to-text"],
      icon: Camera,
      description: "MediaPipe hand landmark extraction with Groq AI topic-comment sentence polish.",
    },
    {
      id: "conversation",
      title: "Real-Time 2-Way Duplex",
      threshold: FEATURE_THRESHOLDS["conversation"],
      icon: Users,
      description: "Bidirectional audio-visual speech-to-sign live conference.",
    },
    {
      id: "learn-isl",
      title: "ISL Learning Studio",
      threshold: FEATURE_THRESHOLDS["learn-isl"],
      icon: BookOpen,
      description:
        "Curated Indian Sign Language lessons (100% learning converts at 20% to platform XP).",
    },
    {
      id: "video-studio",
      title: "Video Processing Studio",
      threshold: FEATURE_THRESHOLDS["video-studio"],
      icon: Video,
      description:
        "Upload MP4/WebM videos for automatic gloss timeline annotation & subtitle extraction.",
    },
    {
      id: "reviews-post",
      title: "Review & Feedback Posting",
      threshold: FEATURE_THRESHOLDS["reviews-post"],
      icon: MessageSquare,
      description: "Publish community reviews, report bugs, and vote on future capstone additions.",
    },
    {
      id: "community",
      title: "Community Hub Access",
      threshold: FEATURE_THRESHOLDS["community"],
      icon: Users,
      description:
        "Join public study circles and collaborate with peers (Unlocked by first review post).",
    },
    {
      id: "create-group",
      title: "Community Group Creation",
      threshold: FEATURE_THRESHOLDS["create-group"],
      icon: Users,
      description: "Found custom public or private ISL study groups and invite collaborators.",
    },
    {
      id: "ai-orb",
      title: "Hastivo Multimodal AI Orb",
      threshold: FEATURE_THRESHOLDS["ai-orb"],
      icon: Bot,
      description:
        "Intelligent conversational assistant with gesture recognition & speech kinematics.",
    },
  ];

  return (
    <UniversalTutorialGate featureId="xp-progression">
      <HastivoUserLayout
        title="Experience Points & Tier Progression"
        subtitle="Relative JEE-Style Percentile System — Unlocking Platform Power Without Paywalls"
        featureId="xp-progression"
      >
        <div className="w-full space-y-8">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Current XP Card */}
            <GlassCard hoverTilt={true} borderBeam={true} className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-muted-foreground tracking-wider">
                  Total Accumulated XP
                </span>
                <Award className="w-5 h-5 text-coral" />
              </div>
              <div className="text-4xl font-display font-bold text-foreground flex items-baseline gap-2">
                <NumberFlow value={xp} />
                <span className="text-sm font-sans font-normal text-muted-foreground">XP</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Earned from registration, profile completion, translations, and verified learning.
              </p>
            </GlassCard>

            {/* JEE Percentile Card */}
            <GlassCard hoverTilt={true} className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-muted-foreground tracking-wider">
                  JEE Relative Percentile
                </span>
                <TrendingUp className="w-5 h-5 text-blue" />
              </div>
              <div className="text-4xl font-display font-bold text-blue flex items-baseline gap-2">
                <NumberFlow value={percentile} />
                <span className="text-sm font-sans font-normal text-muted-foreground">%tile</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Calculated dynamically: percentage of registered Hastivo users scoring equal to or
                below you.
              </p>
            </GlassCard>

            {/* Unlocked Features Summary */}
            <GlassCard hoverTilt={true} className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-muted-foreground tracking-wider">
                  Feature Tier Status
                </span>
                <Sparkles className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-4xl font-display font-bold text-emerald-400 flex items-baseline gap-2">
                <NumberFlow value={unlockedFeatures.length} />
                <span className="text-sm font-sans font-normal text-muted-foreground">
                  / {TIERS.length} Unlocked
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Advance your XP to lift barriers and unlock the entire assistive ecosystem.
              </p>
            </GlassCard>
          </div>

          {/* Feature Unlock Progression Roadmap */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-display font-bold text-foreground">
                  Feature Unlocking Roadmap
                </h3>
                <p className="text-xs text-muted-foreground">
                  Features unlock progressively as your verified XP threshold is met.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {TIERS.map((tier) => {
                const unlocked = unlockedFeatures.includes(tier.id);
                const progress = Math.min(100, Math.round((xp / tier.threshold) * 100));

                return (
                  <GlassCard
                    key={tier.id}
                    hoverTilt={unlocked}
                    className={`p-5 flex flex-col justify-between transition-all ${
                      unlocked
                        ? "border-coral/40 bg-foreground/[0.03]"
                        : "opacity-60 border-border/60 bg-foreground/[0.01]"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center text-foreground">
                          <tier.icon className="w-5 h-5" />
                        </div>
                        <span
                          className={`text-xs font-mono px-2.5 py-1 rounded-full flex items-center gap-1 ${
                            unlocked
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-foreground/5 text-muted-foreground border border-border/60"
                          }`}
                        >
                          {unlocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                          {tier.threshold} XP Required
                        </span>
                      </div>

                      <div>
                        <h4 className="font-display font-semibold text-base text-foreground">
                          {tier.title}
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                          {tier.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-border/50 space-y-1.5">
                      <div className="flex justify-between text-[11px] font-mono text-muted-foreground">
                        <span>Progress</span>
                        <span>{unlocked ? "100%" : `${progress}%`}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-foreground/10 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-coral to-blue rounded-full transition-all duration-500"
                          style={{ width: `${unlocked ? 100 : progress}%` }}
                        />
                      </div>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </div>

          {/* How to Earn XP Plain Guide */}
          <GlassCard className="p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-coral">
              <Info className="w-5 h-5" />
              <h3 className="font-display font-bold text-lg text-foreground">
                How to Acquire Experience Points (XP)
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-foreground/[0.02] border border-border/60 space-y-1.5">
                <span className="text-xs font-mono text-coral font-bold">+20 XP</span>
                <h5 className="font-semibold text-xs text-foreground">Account Registration</h5>
                <p className="text-[11px] text-muted-foreground">
                  Create a verified Hastivo account to immediately unlock Text-to-Sign 3D Studio.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-foreground/[0.02] border border-border/60 space-y-1.5">
                <span className="text-xs font-mono text-coral font-bold">+20 XP</span>
                <h5 className="font-semibold text-xs text-foreground">100% Profile Completion</h5>
                <p className="text-[11px] text-muted-foreground">
                  Fill in communication preferences, bio, and dialect to unlock Sign-to-Text Studio.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-foreground/[0.02] border border-border/60 space-y-1.5">
                <span className="text-xs font-mono text-blue font-bold">+10 XP / Interaction</span>
                <h5 className="font-semibold text-xs text-foreground">Sign & Text Interactions</h5>
                <p className="text-[11px] text-muted-foreground">
                  Synthesize signs, recognize camera gestures, and conduct real-time duplex calls.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-foreground/[0.02] border border-border/60 space-y-1.5">
                <span className="text-xs font-mono text-emerald-400 font-bold">20% Conversion</span>
                <h5 className="font-semibold text-xs text-foreground">ISL Learning Studio</h5>
                <p className="text-[11px] text-muted-foreground">
                  Complete verified ISL lessons; 100% course mastery adds 20 platform XP.
                </p>
              </div>
            </div>
          </GlassCard>
        </div>
      </HastivoUserLayout>
    </UniversalTutorialGate>
  );
}
