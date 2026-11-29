import React from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CheckCircle2, ArrowRight, Home, Sparkles } from "lucide-react";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";

interface SuccessSearchParams {
  title?: string;
  message?: string;
  actionText?: string;
  actionHref?: string;
}

export const Route = createFileRoute("/success")({
  validateSearch: (search: Record<string, unknown>): SuccessSearchParams => {
    return {
      title: typeof search["title"] === "string" ? search["title"] : "",
      message: typeof search["message"] === "string" ? search["message"] : "",
      actionText: typeof search["actionText"] === "string" ? search["actionText"] : "",
      actionHref: typeof search["actionHref"] === "string" ? search["actionHref"] : "",
    };
  },
  head: () => ({
    meta: [
      { title: "Success — Hastivo" },
      { name: "description", content: "Action completed successfully on Hastivo." },
    ],
  }),
  component: SuccessPageRoute,
});

function SuccessPageRoute() {
  const search = Route.useSearch();
  const title = search.title || "Operation Successful";
  const message = search.message || "Your request has been processed and saved securely.";
  const actionText = search.actionText || "Return to Workspace";
  const actionHref = search.actionHref || "/";

  return (
    <div className="min-h-[100svh] bg-background text-foreground flex flex-col justify-between selection:bg-coral selection:text-charcoal">
      <header className="border-b border-border/80 px-5 py-4 sm:px-10 flex items-center justify-between sticky top-0 bg-background/85 backdrop-blur-md z-30">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-3">
            <BrandMark size={28} />
            <span className="font-display text-lg font-medium tracking-tight">Hastivo</span>
          </Link>
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] font-mono border border-emerald-500/40 text-emerald-400 rounded-full bg-emerald-500/5">
            Confirmed
          </span>
        </div>
        <ThemeSwitch />
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-5 py-16 sm:px-8 flex items-center justify-center">
        <GlassCard
          borderBeam={true}
          glowHover={true}
          className="w-full p-8 sm:p-10 text-center space-y-6"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto"
          >
            <CheckCircle2 className="w-10 h-10" />
          </motion.div>

          <div className="space-y-2">
            <AnimatedHeading
              as="h1"
              className="font-heading text-2xl sm:text-3xl font-bold text-foreground"
            >
              {title}
            </AnimatedHeading>
            <p className="text-sm sm:text-base text-text-2 leading-relaxed">{message}</p>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to={actionHref} className="w-full sm:w-auto">
              <GlassButton
                variant="primary"
                magnetic={true}
                className="w-full sm:w-auto justify-center bg-coral text-charcoal font-semibold gap-2"
              >
                <span>{actionText}</span>
                <ArrowRight className="w-4 h-4" />
              </GlassButton>
            </Link>
            <Link to="/" className="w-full sm:w-auto">
              <GlassButton variant="secondary" className="w-full sm:w-auto justify-center gap-2">
                <Home className="w-4 h-4" />
                <span>Home</span>
              </GlassButton>
            </Link>
          </div>
        </GlassCard>
      </main>

      <footer className="border-t border-border/80 px-5 py-6 text-center text-xs text-text-3 font-mono">
        Hastivo Assistive ISL Platform &copy; 2026.
      </footer>
    </div>
  );
}
