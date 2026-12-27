import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { MessageSquareHeart, Star, ThumbsUp, Send, CheckCircle2, Sparkles } from "lucide-react";
import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import { Alert, Badge, SmoothButton, SoftBlurIn } from "@/components/ui/smoothui";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton, GlassInput } from "@/components/glass/GlassControls";
import { BrandMark } from "@/components/common/BrandMark";
import { ThemeSwitch } from "@/components/navigation/Nav";
import { useLanguage } from "@/hooks/useLanguage";

export default function FeedbackPage() {
  const { translate, meta } = useLanguage();
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState("avatar");
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!feedback) return;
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
            Feedback
          </span>
        </div>
        <ThemeSwitch />
      </header>

      <main className="flex-1 w-full px-5 py-12 sm:px-8 lg:px-12 xl:px-16 space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-coral/10 text-coral border border-coral/20">
            <MessageSquareHeart className="w-3.5 h-3.5" />
            <span>Community Voice & Product Suggestions</span>
          </div>
          <AnimatedHeading as="h1" className="font-display text-4xl font-medium tracking-tight">
            Feedback & Feature Suggestions
          </AnimatedHeading>
          <p className="text-text-2 text-base">
            Your feedback directly guides our research roadmap and accessibility upgrades.
          </p>
        </div>

        <GlassCard className="p-6 sm:p-8 space-y-6">
          {submitted ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h2 className="font-heading text-2xl font-bold text-foreground">
                Thank you for your feedback!
              </h2>
              <p className="text-sm text-text-2 max-w-md mx-auto">
                Every suggestion helps make sign language communication more accessible, inclusive,
                and accurate.
              </p>
              <div className="pt-4 flex justify-center gap-4">
                <GlassButton variant="secondary" onClick={() => setSubmitted(false)}>
                  Submit More Thoughts
                </GlassButton>
                <Link to="/">
                  <GlassButton variant="primary">Return Home</GlassButton>
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-2 font-mono">
                  Overall Experience Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 focus:outline-none transition-transform hover:scale-110 cursor-pointer"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= rating ? "text-amber-400 fill-amber-400" : "text-border"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-3 text-xs font-mono text-text-2">
                    {rating === 5
                      ? "Exceptional"
                      : rating >= 4
                        ? "Very Good"
                        : rating === 3
                          ? "Adequate"
                          : "Needs Work"}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-2 font-mono">
                  Topic Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-2xl border border-border/80 bg-surface/60 p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-coral/40"
                >
                  <option value="avatar">3D Avatar Realism & Expression</option>
                  <option value="translation">Translation Accuracy & Vocabulary</option>
                  <option value="camera">Camera Tracking & Low-Light Performance</option>
                  <option value="ui">Interface & Keyboard Accessibility</option>
                  <option value="new_idea">New Feature or Suggestion</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-2 font-mono">
                  Your Suggestions & Thoughts
                </label>
                <textarea
                  rows={5}
                  required
                  placeholder="Tell us what you loved or how we can make your experience smoother…"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="w-full rounded-2xl border border-border/80 bg-surface/60 p-4 text-sm text-foreground placeholder:text-text-3 focus:outline-none focus:ring-2 focus:ring-coral/40"
                />
              </div>

              <GlassButton
                type="submit"
                variant="primary"
                magnetic={true}
                disabled={submitting}
                className="w-full justify-center bg-coral text-charcoal font-semibold py-3"
              >
                <Send className="w-4 h-4 mr-2" />
                <span>{submitting ? "Sending Feedback…" : "Submit Feedback"}</span>
              </GlassButton>
            </form>
          )}
        </GlassCard>
      </main>

      <footer className="border-t border-border/80 px-5 py-6 text-center text-xs text-text-3 font-mono">
        Hastivo Assistive ISL Platform &copy; 2026.
      </footer>
    </div>
  );
}
