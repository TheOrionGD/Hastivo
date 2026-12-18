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

    // Fetch user profile and history
    if (sessionManager.getToken()) {
      fetch("/api/v1/auth/me")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (active && data?.user) {
            setProfile(data.user);
            sessionManager.setSession(sessionManager.getToken() || "", data.user);
          }
        })
        .catch(() => {});
    }

    // Fetch recent translation history
    fetch("/api/v1/conversations/history")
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
        {/* Welcome Hero Banner with Staggered Fade & Depth Zoom */}
        <section className="mb-10">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-coral/15 text-coral text-xs font-semibold uppercase tracking-wider border border-coral/30">
                {meta.greeting}
              </span>
              <span className="text-xs text-text-3">
                • {meta.nativeName} ({meta.script} script)
              </span>
            </div>

            <AnimatedHeading
              as="h1"
              className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground"
            >
              <BottomUpLetters stagger={28}>{String(t.welcomeTitle || "Welcome back")}</BottomUpLetters>,{" "}
              <span className="text-coral">{displayName}</span>.
            </AnimatedHeading>
            <div className="mt-3 flex items-center gap-3">
              <AiOrbFace size={28} />
              <Badge variant="secondary">
                AI {servicesStatus.hastivoAI === "operational" ? "Ready" : "Checking"}
              </Badge>
            </div>
            <p className="font-sans text-base sm:text-lg text-text-2 mt-2 max-w-2xl">
              {meta.welcome}. Access your sign-language studio, prerecorded video processing,
              real-time conversation, and assistive AI engine.
            </p>
          </motion.div>
        </section>

        {/* Featured Studio Modules Grid with Staggered 40ms Entrances */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-heading text-2xl font-bold text-foreground">
              {t.studioModulesTitle}
            </h2>
            <span className="text-xs font-sans text-text-3">{t.studioSuiteBadge}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Video Processing Studio */}
            <TiltCard maxTilt={6} glareOpacity={0.12} className="rounded-2xl">
              <ShowcaseCard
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
            </TiltCard>

            {/* Sign-to-Text Studio */}
            <TiltCard maxTilt={6} glareOpacity={0.12} className="rounded-2xl">
              <ShowcaseCard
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
            </TiltCard>

            {/* Text-to-Sign Studio */}
            <TiltCard maxTilt={6} glareOpacity={0.12} className="rounded-2xl">
              <ShowcaseCard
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
            </TiltCard>

            {/* Real-Time Conversation */}
            <ShowcaseCard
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
              title="Hastivo AI Assistant"
              subtitle="Multimodal Neural Engine"
              description="Multimodal AI chat supporting Text, Live Sign, and Voice inputs through a unified conversation engine."
              asset="prosody"
              badge="LLM Support"
              glow="purple"
              to="/hastivo/ai"
              actionLabel="Chat with AI"
            />

            {/* Speech Studio */}
            <ShowcaseCard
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
