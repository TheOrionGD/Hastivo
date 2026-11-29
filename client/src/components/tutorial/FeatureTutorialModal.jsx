import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Award,
  Layers,
  Info,
  X,
  HelpCircle,
} from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { BorderBeam } from "@/components/ui/smoothui";
import { useTutorial } from "@/context/TutorialContext";

/**
 * FeatureTutorialModal
 *
 * Translucent visionOS-inspired interactive tutorial modal.
 * Displays what the feature does, why it is useful, step-by-step initialization,
 * and provides primary "Get Started (+5 XP)" and secondary "Learn More (Docs)".
 */
export function FeatureTutorialModal({ feature, isReplay = false, onClose, onOpenDocs }) {
  const { completeTutorial } = useTutorial();

  if (!feature) return null;

  const Icon = feature.icon || Layers;

  const handleGetStarted = async () => {
    await completeTutorial(feature.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Frosted spatial glass backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-background/70 backdrop-blur-xl"
        onClick={isReplay ? onClose : undefined}
      />

      {/* Main Vision Pro Spatial Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -10 }}
        transition={{ type: "spring", damping: 26, stiffness: 320 }}
        className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
      >
        <GlassCard
          hoverTilt={false}
          borderBeam={true}
          className="p-6 sm:p-8 space-y-6 shadow-2xl bg-surface/90 backdrop-blur-2xl border-white/20 text-foreground"
        >
          {/* Header Bar */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-coral to-coral/80 flex items-center justify-center text-charcoal shadow-md shadow-coral/30 shrink-0">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                    {feature.category}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-coral/10 border border-coral/30 text-coral text-[10px] font-bold">
                    {feature.badge}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground">
                  {feature.title}
                </h2>
              </div>
            </div>

            {isReplay && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl border border-border/80 hover:bg-foreground/10 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Close tutorial"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Subtitle / Tagline */}
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {feature.tagline}
          </p>

          {/* Core Information Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-foreground/[0.02] border border-border/60 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-coral">
                <Info className="w-4 h-4" /> What It Does
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {feature.whatItDoes}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-foreground/[0.02] border border-border/60 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-blue">
                <Sparkles className="w-4 h-4" /> Why It Matters
              </div>
              <p className="text-muted-foreground leading-relaxed">
                {feature.whyItIsUseful}
              </p>
            </div>
          </div>

          {/* 3-Step Quick Start Instruction Cards */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
              How to Operate in 3 Quick Steps
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(feature.quickSteps || []).map((step) => (
                <div
                  key={step.step}
                  className="p-3.5 rounded-xl bg-foreground/[0.015] border border-border/70 space-y-1"
                >
                  <div className="flex items-center gap-1.5 font-bold font-mono text-xs text-foreground">
                    <span className="w-4 h-4 rounded-full bg-coral/20 text-coral flex items-center justify-center text-[10px]">
                      {step.step}
                    </span>
                    <span>{step.title}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* XP Completion Bounty Banner */}
          <div className="p-3.5 rounded-xl border border-coral/30 bg-coral/10 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-coral" />
              <span className="font-semibold text-foreground">
                {isReplay ? "Tutorial Review" : "First-Time Introduction Reward"}
              </span>
            </div>
            <span className="font-mono text-coral font-bold">
              {isReplay ? "0 XP (Completed)" : "+5 XP on Get Started"}
            </span>
          </div>

          {/* Action Trigger Buttons */}
          <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
            <GlassButton
              variant="secondary"
              magnetic={true}
              onClick={() => onOpenDocs?.(feature.id)}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              <span>Learn More (Full Docs)</span>
            </GlassButton>

            <GlassButton
              variant="primary"
              magnetic={true}
              onClick={handleGetStarted}
              className="w-full sm:w-auto px-6 py-2.5 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <span>{isReplay ? "Return to Workspace" : "Get Started"}</span>
              <ArrowRight className="w-4 h-4" />
            </GlassButton>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
