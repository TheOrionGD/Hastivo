import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Bug,
  AlertCircle,
  CheckCircle2,
  Send,
  Video,
  Languages,
  Layout,
  Cpu,
  Upload,
} from "lucide-react";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton, GlassInput } from "@/components/glass/GlassControls";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";
import { useLanguage } from "@/hooks/useLanguage";

const ISSUE_AREAS = [
  { id: "vision", label: "Webcam & Hand Landmarks", icon: Video },
  { id: "translation", label: "Translation & Gloss Accuracy", icon: Languages },
  { id: "avatar", label: "3D Avatar Render Glitch", icon: Cpu },
  { id: "ui", label: "Interface & Accessibility", icon: Layout },
];

export default function ReportBugPage() {
  const [selectedArea, setSelectedArea] = useState("vision");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [reproduceSteps, setReproduceSteps] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !description) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
    }, 1200);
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
            Bug Reporting
          </span>
        </div>
        <ThemeSwitch />
      </header>

      <main className="flex-1 w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16 space-y-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-rose-500/10 text-rose-500 border border-rose-500/20 mb-3">
            <Bug className="w-3.5 h-3.5" />
            <span>Engineering Feedback & Defect Triage</span>
          </div>
          <AnimatedHeading
            as="h1"
            className="font-display text-4xl sm:text-5xl font-medium tracking-tight"
          >
            Report an Issue or Bug
          </AnimatedHeading>
          <p className="mt-2 text-text-2 text-base">
            Help us improve Hastivo. Every report is audited by our computer vision and linguistic
            teams.
          </p>
        </div>

        {submitted ? (
          <GlassCard className="p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-foreground">
              Defect Report Dispatched
            </h2>
            <p className="text-text-2 text-sm sm:text-base max-w-md mx-auto">
              Thank you for helping keep Hastivo robust. Reference ID:{" "}
              <span className="font-mono text-foreground font-semibold">
                BUG-2026-X{((Math.random() * 9000) | 0) + 1000}
              </span>
            </p>
            <div className="pt-4 flex justify-center gap-4">
              <GlassButton variant="secondary" onClick={() => setSubmitted(false)}>
                Submit Another Report
              </GlassButton>
              <Link to="/">
                <GlassButton variant="primary">Return Home</GlassButton>
              </Link>
            </div>
          </GlassCard>
        ) : (
          <GlassCard className="p-6 sm:p-8 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-2 font-mono">
                  1. Component Area
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {ISSUE_AREAS.map((area) => {
                    const Icon = area.icon;
                    const isSelected = selectedArea === area.id;
                    return (
                      <button
                        key={area.id}
                        type="button"
                        onClick={() => setSelectedArea(area.id)}
                        className={`p-3 rounded-xl border text-left flex flex-col gap-2 transition-all cursor-pointer ${
                          isSelected
                            ? "bg-coral/15 border-coral/50 text-foreground"
                            : "bg-surface/40 border-border hover:bg-surface/80 text-text-2"
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${isSelected ? "text-coral" : "text-text-3"}`} />
                        <span className="text-xs font-medium leading-tight">{area.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5 font-mono">
                  2. Summary Title
                </label>
                <GlassInput
                  placeholder="e.g. Left thumb landmarks not tracking in low-light camera"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5 font-mono">
                  3. Description & Expected Behavior
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide details on what you observed and what should have happened instead…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-2xl border border-border/80 bg-surface/60 p-4 text-sm text-foreground placeholder:text-text-3 focus:outline-none focus:ring-2 focus:ring-coral/40"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5 font-mono">
                  4. Your Email (Optional for followup)
                </label>
                <GlassInput
                  type="email"
                  placeholder="developer@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="pt-2">
                <GlassButton
                  type="submit"
                  variant="primary"
                  magnetic={true}
                  disabled={submitting}
                  className="w-full justify-center bg-coral text-charcoal font-semibold py-3"
                >
                  <Send className="w-4 h-4 mr-2" />
                  <span>{submitting ? "Submitting Defect…" : "Submit Bug Report"}</span>
                </GlassButton>
              </div>
            </form>
          </GlassCard>
        )}
      </main>

      <footer className="border-t border-border/80 px-5 py-6 text-center text-xs text-text-3 font-mono">
        Telemetry logs captured strictly in accordance with the{" "}
        <Link to="/privacy" className="text-coral">
          Privacy Policy
        </Link>
        .
      </footer>
    </div>
  );
}
