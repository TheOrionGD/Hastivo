import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  Sparkles,
  Award,
  Calendar,
  Clock,
  ArrowRight,
  TrendingUp,
  Target,
  Plus,
  Play,
  RotateCcw,
  CheckCircle,
  BarChart3,
  Layers,
  ChevronRight,
  Eye,
  Check,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassControls";
import { Badge, ContributionGraph } from "@/components/ui/smoothui";
import { useLanguage } from "@/hooks/useLanguage";

export default function LanguageJourneyPage() {
  const navigate = useNavigate();
  const { translate } = useLanguage();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState("all"); // '7days' | '30days' | '90days' | 'all'

  // Replay Modal State
  const [replayToken, setReplayToken] = useState(null);

  // Fetch actual learning profile from backend
  const loadLearningProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/learn/profile");
      const data = await res.json();
      if (res.ok && data?.profile) {
        setProfile(data.profile);
      }
    } catch (err) {
      console.warn("Failed to load learning journey profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLearningProfile();
  }, []);

  const totalMastered = profile?.totalSignsMastered || 0;
  const overallProgress = profile?.overallProgress || 0;
  const completedSessions = profile?.completedSessions || 0;
  const goals = profile?.learningGoals || [];
  const vocabulary = profile?.practicedVocabulary || [];
  const completedLessons = profile?.completedLessons || [];

  const contributionData = React.useMemo(() => {
    const countsByDate = new Map();
    const addActivity = (rawDate, amount = 1) => {
      if (!rawDate) return;
      const d = new Date(rawDate);
      if (Number.isNaN(d.getTime())) return;
      const key = d.toISOString().slice(0, 10);
      countsByDate.set(key, (countsByDate.get(key) || 0) + amount);
    };

    vocabulary.forEach((v) => {
      addActivity(v.lastPracticedAt || v.updatedAt || v.createdAt, v.attempts || v.count || 1);
    });
    completedLessons.forEach((l) => {
      addActivity(l.completedAt || l.date || l.updatedAt, 1);
    });
    (profile?.dailyActivity || profile?.practiceHistory || []).forEach((entry) => {
      addActivity(entry.date || entry.createdAt, entry.count || 1);
    });

    return Array.from(countsByDate.entries()).map(([date, count]) => ({
      date,
      count,
      level: count >= 8 ? 4 : count >= 5 ? 3 : count >= 3 ? 2 : count >= 1 ? 1 : 0,
    }));
  }, [vocabulary, completedLessons, profile]);

  return (
    <HastivoUserLayout
      title="Language Journey"
      subtitle="Track, visualize, and advance your Indian Sign Language proficiency"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-surface/60 p-4 backdrop-blur-xl">
        <Badge variant="secondary">Daily Practice</Badge>
        <ContributionGraph data={contributionData} year={new Date().getFullYear()} />
      </div>
      <div className="w-full space-y-8">
        {/* ══════════════════════════════════════════════════════════════ */}
        {/* 1. LEARNING JOURNEY OVERVIEW                                   */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <GlassPanel
          elevation="z2"
          className="rounded-[32px] p-6 sm:p-8 bg-white/[0.08] dark:bg-black/40 border border-white/15 backdrop-blur-3xl shadow-2xl relative overflow-hidden"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-mono font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Personal Learning Dashboard</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                Your ISL Language Journey
              </h1>
              <p className="text-xs sm:text-sm text-text-2 leading-relaxed">
                Empowering vibrant communication between Deaf and hearing communities. Track your
                vocabulary mastery, daily practice consistency, and course progression in real time.
              </p>
            </div>

            {/* Quick Metrics & Continue CTA */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <div className="p-4 rounded-2xl bg-white/[0.05] border border-white/10 text-center">
                <span className="text-[10px] uppercase font-mono text-text-3 block">
                  Proficiency Level
                </span>
                <span className="font-heading text-lg font-bold text-coral">
                  {profile?.proficiencyLevel || "Beginner"}
                </span>
              </div>

              <GlassButton
                variant="primary"
                size="lg"
                icon={Play}
                onClick={() => navigate({ to: "/learn/isl" })}
                className="bg-coral text-charcoal font-bold text-sm px-6 py-3.5 shadow-xl shadow-coral/25"
              >
                Continue Learning Studio
              </GlassButton>
            </div>
          </div>
        </GlassPanel>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* 2. LEARNING STATISTICS CARDS                                   */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard elevation="z2" className="p-5 rounded-3xl border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-text-3">
              <span className="text-xs font-mono uppercase tracking-wider">Signs Mastered</span>
              <BookOpen className="w-4 h-4 text-teal-400" />
            </div>
            <h3 className="font-heading text-3xl font-extrabold text-foreground">
              {totalMastered}
            </h3>
            <span className="text-[11px] text-text-3 block">Verified ISL gestures</span>
          </GlassCard>

          <GlassCard elevation="z2" className="p-5 rounded-3xl border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-text-3">
              <span className="text-xs font-mono uppercase tracking-wider">Overall Progress</span>
              <TrendingUp className="w-4 h-4 text-coral" />
            </div>
            <h3 className="font-heading text-3xl font-extrabold text-foreground">
              {overallProgress}%
            </h3>
            <div className="h-1.5 w-full bg-surface rounded-full overflow-hidden">
              <div
                className="h-full bg-coral rounded-full transition-all duration-500"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </GlassCard>

          <GlassCard elevation="z2" className="p-5 rounded-3xl border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-text-3">
              <span className="text-xs font-mono uppercase tracking-wider">Practice Sessions</span>
              <Clock className="w-4 h-4 text-purple-400" />
            </div>
            <h3 className="font-heading text-3xl font-extrabold text-foreground">
              {completedSessions}
            </h3>
            <span className="text-[11px] text-text-3 block">Interactive camera & lessons</span>
          </GlassCard>

          <GlassCard elevation="z2" className="p-5 rounded-3xl border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-text-3">
              <span className="text-xs font-mono uppercase tracking-wider">Active Goals</span>
              <Target className="w-4 h-4 text-amber-400" />
            </div>
            <h3 className="font-heading text-3xl font-extrabold text-foreground">{goals.length}</h3>
            <span className="text-[11px] text-text-3 block">Daily & weekly milestones</span>
          </GlassCard>
        </div>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* 3. LEARNING GOALS & RECENT PRACTICE (SIDE BY SIDE)            */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Learning Goals (5 cols) */}
          <GlassPanel
            elevation="z2"
            className="lg:col-span-5 rounded-[32px] p-6 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Target className="w-4 h-4 text-coral" />
                <h3 className="font-heading text-base font-bold text-foreground">
                  Active Learning Goals
                </h3>
              </div>
              <span className="text-xs font-mono text-text-3">{goals.length} Defined</span>
            </div>

            {goals.length === 0 ? (
              <div className="p-6 text-center text-text-3 text-xs italic bg-surface/30 rounded-2xl border border-white/5">
                No active learning goals created yet. Set your daily signing target!
              </div>
            ) : (
              <div className="space-y-3">
                {goals.map((g) => (
                  <div
                    key={g.id}
                    className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">{g.title}</span>
                      <span className="font-mono text-coral font-bold">
                        {g.currentCount}/{g.targetCount}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-surface rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-400 rounded-full"
                        style={{
                          width: `${Math.min(100, Math.round((g.currentCount / Math.max(g.targetCount, 1)) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassPanel>

          {/* Recently Practiced ISL Vocabulary (7 cols) */}
          <GlassPanel
            elevation="z2"
            className="lg:col-span-7 rounded-[32px] p-6 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-teal-400" />
                <h3 className="font-heading text-base font-bold text-foreground">
                  Practiced ISL Vocabulary
                </h3>
              </div>
              <Link
                to="/learn/isl"
                className="text-xs text-coral hover:underline font-medium inline-flex items-center gap-1"
              >
                <span>Vocabulary Library</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {vocabulary.length === 0 ? (
              <div className="p-10 text-center text-text-3 text-xs italic bg-surface/30 rounded-2xl border border-white/5 space-y-3">
                <p>No practiced sign gestures logged yet.</p>
                <GlassButton
                  variant="primary"
                  size="sm"
                  onClick={() => navigate({ to: "/learn/isl" })}
                  className="bg-coral text-charcoal font-semibold text-xs"
                >
                  Start Practicing Signs
                </GlassButton>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                {vocabulary.map((v, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-surface/50 border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-sm text-foreground">
                          {v.word}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-300 font-mono text-[10px] font-semibold border border-teal-500/20">
                          {v.category}
                        </span>
                      </div>
                      <span className="text-[11px] text-text-3 block">
                        Practiced {v.practiceCount} times &bull; Conf:{" "}
                        {Math.round((v.lastConfidence || 0.9) * 100)}%
                      </span>
                    </div>

                    <button
                      onClick={() => setReplayToken(v.word)}
                      className="p-2 rounded-xl bg-surface hover:bg-surface/80 text-teal-400 border border-white/10 transition-colors"
                      title="Replay in 3D Avatar"
                    >
                      <Play className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </GlassPanel>
        </div>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* REPLAY MODAL FOR VOCABULARY SIGNS                             */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <AnimatePresence>
          {replayToken && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-lg bg-charcoal border border-white/20 rounded-3xl p-6 shadow-2xl space-y-4"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="font-heading text-lg font-bold text-foreground">
                    ISL Sign Demonstration: <span className="text-teal-400">{replayToken}</span>
                  </h3>
                  <button
                    onClick={() => setReplayToken(null)}
                    className="p-1 rounded-full text-text-3 hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>

                <div className="h-64 w-full rounded-2xl overflow-hidden border border-white/10 bg-black/40 flex items-center justify-center">
                  <span className="text-2xl font-mono font-bold text-foreground/80">{replayToken}</span>
                </div>

                <div className="flex items-center justify-end pt-2">
                  <GlassButton variant="secondary" size="sm" onClick={() => setReplayToken(null)}>
                    Close Replay
                  </GlassButton>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </HastivoUserLayout>
  );
}
