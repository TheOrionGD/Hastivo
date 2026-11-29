import React, { ReactNode } from "react";
import { motion } from "framer-motion";
import { Layers, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { GlassButton } from "@/components/glass/GlassControls";
import { GlassCard } from "@/components/glass/GlassCard";

export interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }> | ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  className?: string;
  variant?: "card" | "clean" | "compact";
}

export function EmptyState({
  icon: IconOrElement = Layers,
  title,
  description,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  className,
  variant = "card",
}: EmptyStateProps) {
  const content = (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-6 sm:p-8 space-y-4",
        className,
      )}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="w-14 h-14 rounded-3xl bg-surface/80 border border-border/80 flex items-center justify-center text-coral shadow-inner"
      >
        {typeof IconOrElement === "function" ? (
          <IconOrElement className="w-7 h-7" />
        ) : (
          IconOrElement
        )}
      </motion.div>

      <div className="space-y-1.5 max-w-sm">
        <h3 className="font-heading text-lg sm:text-xl font-bold text-foreground">{title}</h3>
        {description && (
          <p className="text-xs sm:text-sm text-text-2 leading-relaxed">{description}</p>
        )}
      </div>

      {(actionLabel || secondaryActionLabel) && (
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          {actionLabel && (
            <GlassButton
              variant="primary"
              magnetic={true}
              onClick={onAction}
              className="bg-coral text-charcoal font-semibold text-xs sm:text-sm"
            >
              {actionLabel}
            </GlassButton>
          )}
          {secondaryActionLabel && (
            <GlassButton
              variant="secondary"
              onClick={onSecondaryAction}
              className="text-xs sm:text-sm"
            >
              {secondaryActionLabel}
            </GlassButton>
          )}
        </div>
      )}
    </div>
  );

  if (variant === "card") {
    return (
      <GlassCard className="w-full max-w-lg mx-auto" hoverTilt={false}>
        {content}
      </GlassCard>
    );
  }

  return content;
}
