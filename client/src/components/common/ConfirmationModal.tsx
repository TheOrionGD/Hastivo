import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, AlertCircle, Info, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { GlassButton } from "@/components/glass/GlassControls";
import { smoothBackdropVariants, smoothModalVariants } from "@/lib/smoothui-transitions";
import { useLanguage } from "@/hooks/useLanguage";

export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "destructive" | "warning" | "info" | "success";
  loading?: boolean;
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = "warning",
  loading = false,
}: ConfirmationModalProps) {
  const { translate } = useLanguage();
  const resolvedConfirmLabel = confirmLabel ?? translate("common.confirm");
  const resolvedCancelLabel = cancelLabel ?? translate("common.cancel");
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      if (e.key === "Enter" && !loading) onConfirm();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, onConfirm, loading]);

  const variantIcons = {
    destructive: {
      icon: AlertTriangle,
      color: "text-coral bg-coral/15 border-coral/30",
      btn: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    },
    warning: {
      icon: AlertCircle,
      color: "text-yellow bg-yellow/15 border-yellow/30",
      btn: "bg-yellow text-charcoal hover:bg-yellow/90",
    },
    info: {
      icon: Info,
      color: "text-blue bg-blue/15 border-blue/30",
      btn: "bg-blue text-charcoal hover:bg-blue/90",
    },
    success: {
      icon: CheckCircle2,
      color: "text-blue bg-blue/15 border-blue/30",
      btn: "bg-blue text-charcoal hover:bg-blue/90",
    },
  };

  const current = variantIcons[variant] || variantIcons.warning;
  const Icon = current.icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            variants={smoothBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={onClose}
            className="fixed inset-0 bg-charcoal/60 backdrop-blur-md"
          />

          {/* Dialog Container */}
          <motion.div
            variants={smoothModalVariants}
            animate="visible"
            exit="exit"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-md rounded-3xl bg-surface/95 backdrop-blur-2xl border border-border shadow-2xl p-6 sm:p-7 z-10 space-y-5 text-foreground"
            role="alertdialog"
            aria-modal="true"
          >
            <div className="flex items-start gap-4">
              <div className={cn("p-3 rounded-2xl border shrink-0", current.color)}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 flex-1 pr-6">
                <h3 className="font-heading text-xl font-bold tracking-tight text-foreground">
                  {title}
                </h3>
                <p className="text-sm text-text-2 leading-relaxed">{description}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="absolute top-5 right-5 p-1 rounded-xl text-text-3 hover:text-foreground transition-colors"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-border/40">
              <GlassButton
                variant="secondary"
                onClick={onClose}
                disabled={loading}
                className="text-xs sm:text-sm"
              >
                {cancelLabel}
              </GlassButton>
              <GlassButton
                variant="primary"
                magnetic={true}
                onClick={onConfirm}
                disabled={loading}
                className={cn("text-xs sm:text-sm font-semibold", current.btn)}
              >
                {loading ? "Processing…" : confirmLabel}
              </GlassButton>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
