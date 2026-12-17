import React from "react";
import { BookOpen, Sparkles } from "lucide-react";
import { GlassButton } from "@/components/glass/GlassControls";
import { useTutorial } from "@/context/TutorialContext";

/**
 * PersistentTutorialTag
 *
 * An Apple Vision Pro-inspired spatial pill button embedded in headers or floating corners.
 * Allows users to voluntarily revisit any feature tutorial without receiving duplicate XP.
 */
export function PersistentTutorialTag({ featureId, label = "Tutorial", className = "" }) {
  const { openTutorial, isTutorialCompleted } = useTutorial();

  if (!featureId) return null;

  const completed = isTutorialCompleted(featureId);

  return (
    <GlassButton
      variant="secondary"
      magnetic={true}
      onClick={() => openTutorial(featureId)}
      className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 bg-white/[0.06] backdrop-blur-xl border border-white/20 hover:border-coral/60 transition-all ${className}`}
      title="Open interactive feature tutorial and documentation"
    >
      <BookOpen className="w-3.5 h-3.5 text-coral" />
      <span className="font-sans text-foreground">{label}</span>
      {!completed && <span className="w-2 h-2 rounded-full bg-coral animate-pulse" />}
    </GlassButton>
  );
}
