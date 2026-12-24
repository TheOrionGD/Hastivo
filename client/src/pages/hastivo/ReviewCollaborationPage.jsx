import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import {
  SoftBlurIn,
  ReviewsCarousel,
  CoverflowCarousel,
  InlineTestimonials,
  AiDiff,
} from "@/components/ui/smoothui";
import React, { useState, useEffect } from "react";
import {
  MessageSquare,
  Bug,
  Lightbulb,
  Star,
  Send,
  AlertTriangle,
  CheckCircle,
  ShieldAlert,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassInput, GlassButton } from "@/components/glass/GlassControls";
import { useSentimentModeration } from "@/hooks/useSentimentModeration";
import { logStudioActivity } from "@/services/activity/ipActivityService";
import { useLanguage } from "@/hooks/useLanguage";

export default function ReviewCollaborationPage() {
  const { translate } = useLanguage();
  const [reviews, setReviews] = useState([]);
  const [category, setCategory] = useState("feature"); // "bug" | "feature" | "review"
  const [title, setTitle] = useState("");

  // Real-time sentiment & harsh speech moderation hook
  const {
    text: comment,
    setText: setComment,
    score,
    sentiment,
    allowPost,
    isChecking,
    reason,
    isHarsh,
  } = useSentimentModeration("", 400);

  const [highlightId, setHighlightId] = useState(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      return urlParams.get("highlight");
    }
    return null;
  });

  useEffect(() => {
    fetch("/api/v1/guest/reviews")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.reviews) {
          setReviews(data.reviews);
          if (highlightId) {
            setTimeout(() => {
              const el = document.getElementById(highlightId);
              if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
            }, 300);
          }
        }
      })
      .catch(() => {});
  }, [highlightId]);

  const handleSubmit = async () => {
    if (!comment.trim() || !allowPost || isHarsh) return;
    const newReview = {
      id: `rev_${Date.now()}`,
      title: title || "User Feedback",
      comment: comment,
      category: category,
      sentimentScore: score,
      status: "Submitted",
      createdAt: new Date().toISOString(),
    };
    try {
      await fetch("/api/v1/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReview),
      });
    } catch {}

    setReviews([newReview, ...reviews]);
    logStudioActivity("review_submission", {
      title: `Submitted Review: ${newReview.title}`,
      summary:
        newReview.comment.length > 70
          ? `${newReview.comment.substring(0, 70)}...`
          : newReview.comment,
      details: { reviewId: newReview.id, category, sentimentScore: score },
      route: `/hastivo/reviews?highlight=${newReview.id}`,
    });

    setTitle("");
    setComment("");
  };

  return (
    <HastivoUserLayout
      title="Review & Collaboration"
      subtitle="Feedback, Bug Reports & Feature Requests"
    >
      <div className="mb-6">
        <AnimatedHeading as="h1" className="font-heading text-3xl font-bold text-foreground">
          Review & Collaboration
        </AnimatedHeading>
        <p className="font-sans text-sm text-text-2 mt-1">
          Submit bug reports, propose new feature enhancements, and track team response statuses.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Panel (5 cols) */}
        <div className="lg:col-span-5">
          <GlassPanel elevation="z2" className="p-6 space-y-4">
            <h3 className="font-heading text-xl font-bold text-foreground">Submit Feedback</h3>

            <div className="flex gap-2">
              {[
                { id: "feature", label: "Feature", icon: Lightbulb },
                { id: "bug", label: "Bug Report", icon: Bug },
                { id: "review", label: "Review", icon: Star },
              ].map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    className={`flex-1 py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors ${
                      category === cat.id
                        ? "bg-coral text-charcoal border-coral font-bold"
                        : "bg-surface/50 border-border text-text-2 hover:bg-surface"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <GlassInput
              placeholder="Feedback Title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Describe your suggestion or issue in detail..."
              className={`w-full rounded-2xl bg-surface/50 border p-4 text-sm font-sans text-foreground outline-none transition-colors ${
                isHarsh
                  ? "border-red-500/80 focus:border-red-500"
                  : score === 1
                    ? "border-emerald-500/60 focus:border-emerald-500"
                    : "border-border/80 focus:border-blue"
              }`}
            />

            {/* Live Sentiment & Harsh Speech Indicator */}
            {comment.trim() && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-3 font-medium">Real-time Sentiment Filter:</span>
                  {isChecking ? (
                    <span className="text-text-3 animate-pulse">Analyzing tone...</span>
                  ) : isHarsh ? (
                    <span className="flex items-center gap-1 text-red-400 font-semibold">
                      <ShieldAlert className="w-3.5 h-3.5" /> Harsh / Toxic (-1)
                    </span>
                  ) : score === 1 ? (
                    <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                      <CheckCircle className="w-3.5 h-3.5" /> Positive (+1)
                    </span>
                  ) : (
                    <span className="text-text-2">Neutral (0)</span>
                  )}
                </div>

                {isHarsh && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">Submission Disabled</p>
                      <p className="text-text-2 mt-0.5">
                        {reason ||
                          "Harsh or toxic words violate community guidelines. Please rephrase."}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <GlassButton
              magnetic={true}
              variant={isHarsh ? "danger" : "primary"}
              className="w-full"
              icon={Send}
              disabled={!allowPost || isHarsh || isChecking || !comment.trim()}
              onClick={handleSubmit}
            >
              {isChecking
                ? "Checking tone..."
                : isHarsh
                  ? "Post Blocked (Harsh Words)"
                  : "Submit Feedback"}
            </GlassButton>
          </GlassPanel>
        </div>

        {/* Existing Feedback Stream (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-heading text-xl font-bold text-foreground">
            Community Feedback & Status
          </h3>

          {reviews.map((rev) => {
            const isTarget = highlightId && rev.id === highlightId;
            return (
              <div
                id={rev.id}
                key={rev.id}
                className={isTarget ? "ring-2 ring-coral rounded-2xl transition-all" : ""}
              >
                <GlassCard borderBeam={isTarget} className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-foreground">
                      {rev.title || "Feedback Submission"}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue/15 text-blue text-xs font-medium border border-blue/30">
                      {rev.status || "Under Review"}
                    </span>
                  </div>
                  <p className="font-sans text-sm text-text-2 mb-3">{rev.comment}</p>
                  {rev.officialResponse && (
                    <div className="mb-3 p-3 rounded-xl bg-coral/10 border border-coral/30">
                      <span className="text-[11px] font-bold text-coral block mb-1">
                        Official Response:
                      </span>
                      <p className="text-xs text-foreground font-sans">{rev.officialResponse}</p>
                    </div>
                  )}
                  <span className="text-[10px] text-text-3 font-mono">
                    {new Date(rev.createdAt || Date.now()).toLocaleDateString()}
                  </span>
                </GlassCard>
              </div>
            );
          })}
        </div>
      </div>
    </HastivoUserLayout>
  );
}
