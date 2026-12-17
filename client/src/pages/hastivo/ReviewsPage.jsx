import React, { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Badge, CountBadge } from "@/components/ui/smoothui";
import {
  MessageSquare,
  Bug,
  Lightbulb,
  Star,
  Send,
  AlertTriangle,
  CheckCircle,
  ShieldAlert,
  ThumbsUp,
  Heart,
  Sparkles,
  HelpCircle,
  Layers,
  Camera,
  Users,
  Video,
  Bot,
  BookOpen,
  EyeOff,
  User,
  Share2,
  Bookmark,
  ChevronRight,
  TrendingUp,
  Clock,
  Filter,
  Check,
  RotateCcw,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassInput, GlassButton } from "@/components/glass/GlassControls";
import { useSentimentModeration } from "@/hooks/useSentimentModeration";
import { useLanguage } from "@/hooks/useLanguage";
import { logStudioActivity } from "@/services/activity/ipActivityService";

const MODULES_LIST = [
  { id: "general", name: "General Platform", icon: Layers },
  { id: "text-to-sign", name: "Text-to-Sign Studio", icon: Layers },
  { id: "sign-to-text", name: "Sign-to-Text Studio", icon: Camera },
  { id: "real-time-conversation", name: "Real-Time Conversation", icon: Users },
  { id: "video-studio", name: "Video Processing Studio", icon: Video },
  { id: "ai-chat", name: "Hastivo AI Companion", icon: Bot },
  { id: "isl-learning", name: "ISL Learning Studio", icon: BookOpen },
];

export default function ReviewsPage() {
  const { currentLang, meta } = useLanguage();

  const [reviews, setReviews] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedModule, setSelectedModule] = useState("all");

  // Post Composer State
  const [category, setCategory] = useState("review"); // 'review' | 'feature' | 'bug' | 'question' | 'experience'
  const [targetModule, setTargetModule] = useState("general");
  const [title, setTitle] = useState("");
  const [rating, setRating] = useState(5);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live Sentiment Hook (-1 blocked, 0 neutral, +1 positive)
  const {
    text: comment,
    setText: setComment,
    score,
    allowPost,
    isChecking,
    reason,
    isHarsh,
  } = useSentimentModeration("", 350);

  // Load Reviews
  const fetchReviews = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedFilter !== "all") params.append("filter", selectedFilter);
      if (selectedModule !== "all") params.append("module", selectedModule);

      const res = await fetch(`/api/v1/reviews?${params.toString()}`);
      const data = await res.json();
      if (data?.success && data?.reviews) {
        setReviews(data.reviews);
      }
    } catch (e) {
      console.warn("Reviews load error:", e);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [selectedFilter, selectedModule]);

  // Submit Review
  const handleSubmit = async () => {
    if (!comment.trim() || !allowPost || isHarsh || isSubmitting) return;
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/v1/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim() || undefined,
          content: comment.trim(),
          category,
          relatedModule: targetModule,
          rating,
          isAnonymous,
        }),
      });

      const data = await res.json();
      if (res.ok && data?.success) {
        setReviews([data.review, ...reviews]);
        setTitle("");
        setComment("");
        logStudioActivity("review_submission", {
          title: `Submitted Review: ${data.review.title}`,
          summary: data.review.content.substring(0, 60),
          details: { category, module: targetModule, anonymous: isAnonymous },
          route: "/reviews",
        });
      } else {
        alert(data?.message || "Failed to submit review.");
      }
    } catch (err) {
      console.warn("Submission error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle Reaction
  const handleReact = async (reviewId, reactionType) => {
    try {
      const res = await fetch(`/api/v1/reviews/${reviewId}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reactionType }),
      });
      const data = await res.json();
      if (data?.success && data?.reactions) {
        setReviews((prev) =>
          prev.map((r) => (r.reviewId === reviewId ? { ...r, reactions: data.reactions } : r)),
        );
      }
    } catch {}
  };

  return (
    <HastivoUserLayout
      title="Hastivo Reviews"
      subtitle="Experience Sharing & Product Feedback Network"
    >
      <div className="mb-4 flex items-center gap-2">
        <Badge variant="secondary">Verified Reviews</Badge>
        <CountBadge count={0} />
      </div>
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold text-foreground">
          Hastivo Reviews & Feedback Network
        </h1>
        <p className="font-sans text-sm text-text-2 mt-1">
          Share experiences, review individual studio modules, discuss ideas, and follow verified
          admin resolution updates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Social Feed & Composer (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Post Composer Card */}
          <GlassPanel elevation="z2" className="p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-xs font-heading font-bold text-foreground uppercase tracking-wider">
                Write a Review or Share Experience
              </span>

              {/* Individual Post Anonymity Toggle */}
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-text-2 bg-surface/60 border border-white/10 rounded-2xl px-3 py-1 hover:border-coral/40 transition-colors">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded border-border accent-coral"
                />
                <EyeOff className={`w-3.5 h-3.5 ${isAnonymous ? "text-coral" : "text-text-3"}`} />
                <span className={isAnonymous ? "font-bold text-coral" : ""}>
                  {isAnonymous ? "Posting as Anonymous Member" : "Display My Public Identity"}
                </span>
              </label>
            </div>

            {/* Category Switcher */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "review", label: "Product Review", icon: Star },
                { id: "experience", label: "Experience", icon: Sparkles },
                { id: "suggestion", label: "Suggestion", icon: Lightbulb },
                { id: "question", label: "Question", icon: HelpCircle },
                { id: "bug", label: "Issue / Bug", icon: Bug },
              ].map((c) => {
                const Icon = c.icon;
                return (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    className={`py-1.5 px-3 rounded-xl border flex items-center gap-1.5 text-xs font-semibold transition-all ${
                      category === c.id
                        ? "bg-coral text-charcoal border-coral font-bold shadow-md shadow-coral/20"
                        : "bg-surface/50 border-white/10 text-text-2 hover:bg-surface"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {c.label}
                  </button>
                );
              })}
            </div>

            {/* Module Association Selector & Rating Stars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={targetModule}
                onChange={(e) => setTargetModule(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground outline-none cursor-pointer"
              >
                {MODULES_LIST.map((m) => (
                  <option key={m.id} value={m.id} className="bg-surface text-foreground">
                    Module: {m.name}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2 p-2 rounded-xl bg-surface/60 border border-white/10 justify-between">
                <span className="text-xs text-text-3 font-medium">Experience Rating:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRating(num)}
                      className={`p-1 transition-transform ${num <= rating ? "text-yellow scale-110" : "text-text-3"}`}
                    >
                      <Star className="w-4 h-4 fill-current" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <GlassInput
              placeholder="Headline / Title (e.g. Real-Time Conversation spatial sync was remarkable)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Detail your experience, what worked well, and any difficulties you encountered..."
              className={`w-full rounded-2xl bg-surface/50 border p-4 text-sm font-sans text-foreground outline-none transition-colors ${
                isHarsh
                  ? "border-red-500/80 focus:border-red-500"
                  : score === 1
                    ? "border-emerald-500/60 focus:border-emerald-500"
                    : "border-white/10 focus:border-coral"
              }`}
            />

            {/* Real-Time Sentiment & Harsh Speech Indicator */}
            {comment.trim() && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-3 font-medium">Tone & Safety Moderation:</span>
                  {isChecking ? (
                    <span className="text-text-3 animate-pulse">Evaluating tone...</span>
                  ) : isHarsh ? (
                    <span className="flex items-center gap-1 text-red-400 font-semibold">
                      <ShieldAlert className="w-3.5 h-3.5" /> Harsh / Toxic Speech (-1)
                    </span>
                  ) : score === 1 ? (
                    <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                      <CheckCircle className="w-3.5 h-3.5" /> Positive Community Tone (+1)
                    </span>
                  ) : (
                    <span className="text-text-2">Neutral Tone (0)</span>
                  )}
                </div>

                {isHarsh && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold">Submission Disabled</p>
                      <p className="text-text-2 mt-0.5">
                        {reason ||
                          "Hostile words violate guidelines. Please rephrase constructively."}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-text-3">
                {isAnonymous
                  ? "🔒 Your profile name & ID will be hidden"
                  : "👤 Will publish under your verified profile"}
              </span>

              <GlassButton
                variant={isHarsh ? "danger" : "primary"}
                icon={Send}
                disabled={!allowPost || isHarsh || isChecking || !comment.trim() || isSubmitting}
                onClick={handleSubmit}
              >
                {isSubmitting ? "Publishing..." : isHarsh ? "Blocked" : "Publish Review"}
              </GlassButton>
            </div>
          </GlassPanel>

          {/* Feed Filter Strip */}
          <div className="flex items-center justify-between pb-1 overflow-x-auto gap-2 no-scrollbar">
            <div className="flex items-center gap-1.5">
              {[
                { id: "all", label: "All Reviews" },
                { id: "trending", label: "Trending" },
                { id: "most_discussed", label: "Most Discussed" },
                { id: "recent", label: "Recent" },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedFilter === f.id
                      ? "bg-coral text-charcoal font-bold shadow-md"
                      : "bg-surface/50 border border-white/10 text-text-2 hover:text-foreground"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <span className="text-xs text-text-3 font-mono shrink-0">{reviews.length} reviews</span>
          </div>

          {/* Reviews Stream */}
          <div className="space-y-4">
            {reviews.map((r) => (
              <GlassCard key={r.reviewId || r.id} className="p-5 space-y-3">
                {/* Header: Author & Module */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-2xl flex items-center justify-center font-bold text-xs ${
                        r.isAnonymous
                          ? "bg-surface/80 border border-white/20 text-text-3"
                          : "bg-gradient-to-tr from-coral to-yellow text-charcoal shadow-md"
                      }`}
                    >
                      {r.isAnonymous ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        r.authorName?.charAt(0) || "U"
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-foreground">
                          {r.authorName || "Community Member"}
                        </span>
                        {r.isAnonymous && (
                          <span className="px-2 py-0.2 rounded-full bg-white/10 text-text-3 text-[10px] font-mono">
                            Anonymous
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-text-3">
                        {new Date(r.createdAt || Date.now()).toLocaleDateString([], {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {r.relatedModule && r.relatedModule !== "general" && (
                      <span className="px-2.5 py-0.5 rounded-full bg-surface/70 border border-white/10 text-[11px] font-mono text-teal-300">
                        {r.relatedModule}
                      </span>
                    )}
                    <span className="px-2.5 py-0.5 rounded-full bg-blue/15 text-blue text-xs font-semibold border border-blue/30">
                      {r.status || "Received"}
                    </span>
                  </div>
                </div>

                {/* Title & Star Rating */}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex items-center text-yellow">
                      {[...Array(r.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <h4 className="font-heading text-base font-bold text-foreground">{r.title}</h4>
                  </div>
                  <p className="font-sans text-sm text-text-2 leading-relaxed whitespace-pre-wrap">
                    {r.content}
                  </p>
                </div>

                {/* Official Response Banner if present */}
                {r.officialResponse && (
                  <div className="p-3.5 rounded-2xl bg-coral/10 border border-coral/30 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-coral uppercase tracking-wider">
                        Official Resolution from Hastivo Team
                      </span>
                      {r.releaseVersion && (
                        <span className="text-[10px] font-mono text-text-3">
                          v{r.releaseVersion}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-foreground font-sans">{r.officialResponse}</p>
                  </div>
                )}

                {/* Reactions & Interaction Controls */}
                <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-text-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleReact(r.reviewId || r.id, "appreciate")}
                      className="flex items-center gap-1.5 hover:text-coral transition-colors"
                      title="Appreciate this review"
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span>{r.reactions?.appreciate?.length || 0}</span>
                    </button>
                    <button
                      onClick={() => handleReact(r.reviewId || r.id, "insightful")}
                      className="flex items-center gap-1.5 hover:text-yellow transition-colors"
                      title="Mark as Insightful"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{r.reactions?.insightful?.length || 0}</span>
                    </button>
                    <button
                      onClick={() => handleReact(r.reviewId || r.id, "like")}
                      className="flex items-center gap-1.5 hover:text-blue transition-colors"
                      title="Like"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{r.reactions?.like?.length || 0}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono">{r.commentsCount || 0} comments</span>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Right Sidebar: Module Ratings & Feedback Lifecycle (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Module Ratings Summary */}
          <GlassPanel elevation="z2" className="p-5 space-y-3">
            <h3 className="font-heading text-lg font-bold text-foreground">Module Ratings</h3>
            <p className="text-xs text-text-3">
              Aggregated community feedback across core Hastivo studios.
            </p>

            <div className="space-y-2.5 pt-1">
              {[
                { name: "Text-to-Sign", rating: "4.9", reviews: 48, icon: Layers },
                { name: "Sign-to-Text", rating: "4.8", reviews: 52, icon: Camera },
                { name: "Real-Time Conversation", rating: "5.0", reviews: 31, icon: Users },
                { name: "Hastivo AI Companion", rating: "4.9", reviews: 40, icon: Bot },
                { name: "ISL Learning Studio", rating: "4.9", reviews: 29, icon: BookOpen },
              ].map((m, idx) => {
                const Icon = m.icon;
                return (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-surface/50 border border-white/5 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-coral" />
                      <span className="text-xs font-semibold text-foreground">{m.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5 text-yellow fill-current" />
                      <span className="text-xs font-bold font-mono text-foreground">
                        {m.rating}
                      </span>
                      <span className="text-[10px] text-text-3 font-mono">({m.reviews})</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassPanel>

          {/* Feedback Lifecycle Guide */}
          <GlassPanel elevation="z2" className="p-5 space-y-3">
            <h3 className="font-heading text-base font-bold text-foreground">Feedback Lifecycle</h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue" />
                <span className="font-semibold text-foreground">Received / Under Review:</span>
                <span className="text-text-3">Triaged by engineering</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-yellow" />
                <span className="font-semibold text-foreground">Planned / In Progress:</span>
                <span className="text-text-3">Scheduled in active sprint</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span className="font-semibold text-foreground">Resolved:</span>
                <span className="text-text-3">Deployed in release update</span>
              </div>
            </div>
          </GlassPanel>
        </div>
      </div>
    </HastivoUserLayout>
  );
}
