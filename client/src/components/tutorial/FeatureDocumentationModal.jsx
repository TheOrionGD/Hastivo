import React from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  AlertTriangle,
  Award,
  Share2,
  X,
  Compass,
} from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { useTutorial } from "@/context/TutorialContext";

/**
 * FeatureDocumentationModal
 *
 * Dedicated documentation-style screen covering all 13 comprehensive sections:
 * 1. Overview & Purpose
 * 2. Internal Architecture & Mechanics
 * 3. Step-by-Step Initialization
 * 4. Complete Usage Instructions
 * 5. Available Functionalities & Modes
 * 6. Practical Examples & Workflows
 * 7. Tips & Best Practices
 * 8. Error Handling & Troubleshooting
 * 9. Frequently Asked Questions (FAQ)
 * 10. Related Features & Integrations
 * 11. Learning Journey Contribution
 * 12. XP Opportunities
 * 13. Relevant Achievements & Rewards
 */
export function FeatureDocumentationModal({ feature, onBack, onClose }) {
  const { completeTutorial } = useTutorial();

  if (!feature) return null;

  const docs = feature.documentation || {};

  const handleGetStarted = async () => {
    await completeTutorial(feature.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden">
      {/* Frosted Spatial Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-background/80 backdrop-blur-2xl"
        onClick={onClose}
      />

      {/* Main Documentation Pane */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: -10 }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        className="relative z-10 w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl overflow-hidden border border-white/20 bg-surface/95 backdrop-blur-3xl shadow-2xl text-foreground"
      >
        {/* Fixed Header Bar */}
        <div className="p-6 border-b border-border/80 flex items-center justify-between shrink-0 bg-surface/50">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="p-2 rounded-xl border border-border/80 hover:bg-foreground/5 text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 text-xs font-mono"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Tutorial</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                  Official Feature Documentation
                </span>
                <span className="px-2 py-0.2 rounded-full bg-blue/10 border border-blue/30 text-blue text-[10px] font-bold">
                  {feature.badge}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-display font-bold text-foreground">
                {feature.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl border border-border/80 hover:bg-foreground/10 text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close documentation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Documentation Content Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8 font-sans text-xs sm:text-sm leading-relaxed">
          {/* Section 1: Overview and Purpose */}
          <section className="space-y-2">
            <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-coral/20 text-coral flex items-center justify-center text-xs font-mono">
                1
              </span>
              Feature Overview & Purpose
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {docs.overview || feature.whatItDoes}
            </p>
          </section>

          {/* Section 2: Internal Architecture */}
          <section className="space-y-2">
            <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-blue/20 text-blue flex items-center justify-center text-xs font-mono">
                2
              </span>
              Internal Architecture & User-Perspective Mechanics
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {docs.internalWorkings}
            </p>
          </section>

          {/* Section 3 & 4: Initialization & Step-by-Step Usage */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="p-5 rounded-2xl bg-foreground/[0.02] border border-border/70 space-y-2.5">
              <h4 className="font-display font-bold text-sm text-foreground flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-coral/20 text-coral flex items-center justify-center text-[10px] font-mono">
                  3
                </span>
                Initialization Steps
              </h4>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {docs.initialization || feature.howToInitialize}
              </p>
            </section>

            <section className="p-5 rounded-2xl bg-foreground/[0.02] border border-border/70 space-y-2.5">
              <h4 className="font-display font-bold text-sm text-foreground flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-blue/20 text-blue flex items-center justify-center text-[10px] font-mono">
                  4
                </span>
                Step-by-Step Usage
              </h4>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                {(docs.stepByStepUsage || []).map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-coral shrink-0">•</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Section 5: Capabilities & Modes */}
          <section className="space-y-2.5">
            <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-mono">
                5
              </span>
              Available Functionalities & Modes
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(docs.capabilities || []).map((cap, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-border/60 bg-foreground/[0.015] flex items-center gap-2 text-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-foreground">{cap}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Section 6: Practical Examples */}
          {docs.examples && docs.examples.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-mono">
                  6
                </span>
                Practical Examples & Workflows
              </h3>
              <div className="space-y-2">
                {docs.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-border/70 bg-foreground/[0.02] font-mono text-xs text-muted-foreground"
                  >
                    {ex}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Section 7 & 8: Tips and Troubleshooting */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="p-5 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-2">
              <h4 className="font-display font-bold text-sm text-amber-400 flex items-center gap-2">
                <Lightbulb className="w-4 h-4" /> Tips & Best Practices
              </h4>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {docs.tips}
              </p>
            </section>

            <section className="p-5 rounded-2xl border border-red-500/30 bg-red-500/5 space-y-2">
              <h4 className="font-display font-bold text-sm text-red-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Common Errors & Troubleshooting
              </h4>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {docs.troubleshooting}
              </p>
            </section>
          </div>

          {/* Section 9: Frequently Asked Questions */}
          {docs.faqs && docs.faqs.length > 0 && (
            <section className="space-y-3">
              <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-blue" />
                Frequently Asked Questions (FAQ)
              </h3>
              <div className="space-y-2.5">
                {docs.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-border/70 bg-foreground/[0.015] space-y-1"
                  >
                    <div className="font-semibold text-xs text-foreground">
                      Q: {faq.q}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      A: {faq.a}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Section 10, 11, 12, 13: Journey, XP & Milestones */}
          <section className="p-5 rounded-2xl border border-coral/30 bg-coral/5 space-y-3">
            <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
              <Award className="w-5 h-5 text-coral" />
              Learning Journey & XP Gamification Impact
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="font-mono text-[10px] uppercase text-muted-foreground block">
                  Contribution to Journey
                </span>
                <p className="text-foreground mt-0.5">{docs.learningJourney}</p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase text-muted-foreground block">
                  XP Opportunities
                </span>
                <p className="text-coral font-medium mt-0.5">{docs.xpOpportunities}</p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase text-muted-foreground block">
                  Subsequent Milestones
                </span>
                <p className="text-blue font-medium mt-0.5">{docs.milestones}</p>
              </div>
            </div>
          </section>
        </div>

        {/* Fixed Footer Actions */}
        <div className="p-5 border-t border-border/80 flex items-center justify-between shrink-0 bg-surface/50">
          <GlassButton
            variant="secondary"
            magnetic={true}
            onClick={onBack}
            className="px-5 py-2.5 text-xs font-semibold flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Tutorial</span>
          </GlassButton>

          <GlassButton
            variant="primary"
            magnetic={true}
            onClick={handleGetStarted}
            className="px-6 py-2.5 text-xs font-semibold flex items-center gap-2"
          >
            <span>Get Started & Unlock Feature</span>
            <ArrowRight className="w-4 h-4" />
          </GlassButton>
        </div>
      </motion.div>
    </div>
  );
}
