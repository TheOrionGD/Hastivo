import { AnimatedHeading } from "@/components/common/AnimatedHeading";
import {
  AiOrbFace,
  AnimatedList,
  Badge,
  BottomUpLetters,
  ContentSkeleton,
  ContributionGraph,
  CountBadge,
  DigitRoll,
  DitherChart,
  NumberFlow,
  ScrollableCardStack,
  ShineText,
  TiltCard,
} from "@/components/ui/smoothui";
import React, { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Video,
  Camera,
  Layers,
  Languages,
  Mic,
  BookOpen,
  Bot,
  Users,
  MessageSquare,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Activity,
  History,
  AlertCircle,
  Globe,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { UniversalTutorialGate } from "@/components/tutorial/UniversalTutorialGate";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";
import { ShowcaseCard } from "@/components/visual/ShowcaseCard";
import { sessionManager } from "@/services/auth/sessionManager";
import { useLanguage } from "@/hooks/useLanguage";

export default function HastivoDashboardPage() {
  const { currentLang, changeLanguage, t, meta, supportedLanguages } = useLanguage();
  const [profile, setProfile] = useState(() => sessionManager.getUser());
  const [recentHistory, setRecentHistory] = useState([]);
  const [servicesStatus, setServicesStatus] = useState({
    signRecognition: "checking",
    textToSign: "checking",
    hastivoAI: "checking",
    videoProcessor: "checking",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const token = sessionManager.getToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    // Fetch user profile and history
    if (token) {
      fetch("/api/v1/auth/me", { headers })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (active && data?.user) {
            setProfile(data.user);
            sessionManager.setSession(token, data.user);
          }
        })
        .catch(() => {});
    }

    // Fetch recent translation history
    fetch("/api/v1/conversations/history", { headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.history) {
          setRecentHistory(data.history.slice(0, 5));
        }
      })
      .catch(() => {});

    // Live health check
    fetch("/api/v1/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (active) {
          setServicesStatus({
            signRecognition: res?.services?.computerVision || "operational",
            textToSign: res?.services?.aiService || "operational",
            hastivoAI: res?.services?.aiService || "operational",
            videoProcessor: "operational",
          });
        }
      })
      .catch(() => {
        if (active) {
          setServicesStatus({
            signRecognition: "offline",
            textToSign: "offline",
            hastivoAI: "offline",
            videoProcessor: "offline",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const displayName = profile?.displayName || profile?.username || "Hastivo User";

  return (
    <UniversalTutorialGate featureId="dashboard">
      <HastivoUserLayout
        title="Workspace"
        subtitle={t.workspaceSubtitle}
        featureId="dashboard"
        actions={
          <div className="flex items-center gap-1.5 bg-surface/60 border border-border/70 rounded-2xl p-1 px-2.5">
            <Globe className="w-3.5 h-3.5 text-coral" />
            <select
              value={currentLang}
              onChange={(e) => changeLanguage(e.target.value)}
              className="bg-transparent text-xs text-foreground font-medium outline-none cursor-pointer"
            >
              {supportedLanguages.map((l) => (
                <option key={l.code} value={l.code} className="bg-surface text-foreground">
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>
        }
      >
        {/* Editorial Hero Header */}
        <section className="mb-12 border-b border-border/40 pb-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col md:flex-row md:items-end md:justify-between gap-6"
          >
            <div>
              <div className="flex items-center gap-2.5 mb-3 text-xs uppercase tracking-[0.18em] text-text-3">
                <span className="text-coral font-semibold">{meta.greeting}</span>
                <span>/</span>
                <span>{meta.nativeName} · {meta.script}</span>
              </div>

              <AnimatedHeading
                as="h1"
                className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.05]"
              >
                <BottomUpLetters stagger={24}>{String(t.welcomeTitle || "Welcome back")}</BottomUpLetters>,{" "}
                <span className="text-coral">{displayName}</span>.
              </AnimatedHeading>

              <p className="font-sans text-sm sm:text-base text-text-2 mt-3 max-w-xl leading-relaxed">
                {meta.welcome}. Sign-language studio, video processing, real-time conversation, and assistive AI.
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-start md:self-end shrink-0 rounded-full border border-border/50 px-3.5 py-1.5 backdrop-blur-md">
              <AiOrbFace size={22} />
              <span className="text-xs font-medium text-text-2">
                AI {servicesStatus.hastivoAI === "operational" ? "Ready" : "Checking"}
              </span>
            </div>
          </motion.div>
        </section>

        {/* Minimalistic Editorial Bento Grid */}
        <section className="mb-14">
          <div className="flex items-baseline justify-between mb-6">
            <h2 className="font-heading text-lg uppercase tracking-[0.14em] font-semibold text-text-2">
              {t.studioModulesTitle}
            </h2>
            <span className="text-xs font-sans text-text-3 tracking-wide">{t.studioSuiteBadge}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5">
            {/* Video Processing Studio (Featured Wide Bento Tile) */}
            <ShowcaseCard
              className="md:col-span-6 lg:col-span-7"
              title={t.videoStudioTitle || "Video Processing Studio"}
              subtitle="Cloudinary & Temporal Pipeline"
              description={
                t.videoStudioDesc ||
                "Bi-directional video parsing, speech extraction, and real-time gloss sequencing."
              }
              asset="spatial"
              badge="Bi-Directional Video"
              glow="coral"
              to="/hastivo/video-studio"
              actionLabel={t.startVideoPipeline || "Open Studio"}
            />

            {/* Sign-to-Text Studio */}
            <ShowcaseCard
              className="md:col-span-6 lg:col-span-5"
              title={t.signToTextTitle || "Sign-to-Text Studio"}
              subtitle="MediaPipe 21-Point Edge Tracking"
              description={
                t.signToTextDesc ||
                "Real-time webcam geometric hand vector recognition and continuous sentence synthesis."
              }
              asset="vision"
              badge="Computer Vision"
              glow="blue"
              to="/hastivo/sign-to-text"
              actionLabel={t.startCamera || "Launch Camera"}
            />

            {/* Text-to-Sign Studio */}
            <ShowcaseCard
              className="md:col-span-3 lg:col-span-4"
              title={t.textToSignTitle || "Text-to-Sign 3D Studio"}
              subtitle="Three.js Rigged Avatar Bones"
              description={
                t.textToSignDesc ||
                "Natural language translation into grammatically ordered ISL gloss sequences and 3D kinematics."
              }
              asset="avatar"
              badge="3D Kinematics"
              glow="yellow"
              to="/hastivo/text-to-sign"
              actionLabel={t.synthesizeSequence || "Animate Avatar"}
            />

            {/* Real-Time Conversation */}
            <ShowcaseCard
              className="md:col-span-3 lg:col-span-4"
              title={t.conversationTitle || "Real-Time Conversation"}
              subtitle="Duplex WebSocket Room Relay"
              description={
                t.conversationSubtitle ||
                "Two-way live synchronized rooms bridging Deaf signing participants and hearing speech participants."
              }
              asset="duplex"
              badge="Duplex Hub"
              glow="coral"
              to="/hastivo/conversation"
              actionLabel={t.conversation || "Join Room"}
            />

            {/* Hastivo AI Chat */}
            <ShowcaseCard
              className="md:col-span-3 lg:col-span-4"
              title="Hastivo AI Assistant"
              subtitle="Multimodal Neural Engine"
              description="Multimodal AI chat supporting Text, Live Sign, and Voice inputs through a unified conversation engine."
              asset="prosody"
              badge="LLM Support"
              glow="purple"
              to="/hastivo/ai"
              actionLabel="Chat with AI"
            />

            {/* Speech Studio (Full-Width Editorial Bento Strip) */}
            <ShowcaseCard
              className="md:col-span-3 lg:col-span-12"
              title={t.speechTitle || "Speech Studio"}
              subtitle="Waveform Voice Synthesis"
              description={
                t.speechSubtitle ||
                "Audio waveform visualization, speech-to-text recognition, and expressive text-to-speech voice playback."
              }
              asset="dialect"
              badge="Voice Synthesis"
              glow="blue"
              to="/hastivo/speech"
              actionLabel={t.speech || "Open Studio"}
            />
          </div>
        </section>

        {/* Activity & Service Health Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent History Panel */}
          <div className="lg:col-span-2">
            <GlassPanel elevation="z2" className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
                  <Clock className="w-5 h-5 text-coral" /> Recent Activity
                </h3>
                <Link
                  to="/hastivo/history"
                  className="text-xs text-blue hover:underline font-medium"
                >
                  View All History
                </Link>
              </div>

              {recentHistory.length === 0 ? (
                <div className="py-8 text-center text-text-3 font-sans text-sm">
                  No recent translations or video sessions found. Start a new session from the
                  studios above.
                </div>
              ) : (
                <div className="space-y-3">
                  {recentHistory.map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="p-3 rounded-xl bg-surface/50 border border-border/60 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-medium text-sm text-foreground">
                          {item.title || item.originalText || "Translation Session"}
                        </p>
                        <span className="text-xs text-text-3">
                          {item.timestamp ? new Date(item.timestamp).toLocaleString() : "Recent"}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-surface text-text-2 text-xs border border-border">
                        {item.type || "ISL"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </GlassPanel>
          </div>

          {/* Live Service Availability Panel */}
          <div>
            <GlassPanel elevation="z2" className="p-6">
              <h3 className="font-heading text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue" /> System Status
              </h3>

              <div className="space-y-3 font-sans text-sm">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface/40 border border-border/50">
                  <span className="text-text-2">CV Sign Recognition</span>
                  <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {servicesStatus.signRecognition}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface/40 border border-border/50">
                  <span className="text-text-2">3D Avatar Engine</span>
                  <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {servicesStatus.textToSign}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface/40 border border-border/50">
                  <span className="text-text-2">Hastivo AI Core</span>
                  <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {servicesStatus.hastivoAI}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface/40 border border-border/50">
                  <span className="text-text-2">Video BiLSTM Pipeline</span>
                  <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    {servicesStatus.videoProcessor}
                  </span>
                </div>
              </div>
            </GlassPanel>
          </div>
        </div>
      </HastivoUserLayout>
    </UniversalTutorialGate>
  );
}
