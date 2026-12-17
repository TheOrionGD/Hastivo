import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge, ContributionGraph } from "@/components/ui/smoothui";
import {
  User,
  Shield,
  Mail,
  Calendar,
  CheckCircle2,
  Phone,
  Globe,
  Award,
  Sparkles,
  BookOpen,
  Target,
  Users,
  MessageCircle,
  Bot,
  Sliders,
  Eye,
  Lock,
  Trash2,
  LogOut,
  Camera,
  ExternalLink,
  ChevronRight,
  Heart,
  Zap,
  Activity,
  Layers,
  Check,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassInput, GlassButton } from "@/components/glass/GlassControls";
import { sessionManager } from "@/services/auth/sessionManager";
import { useLanguage } from "@/hooks/useLanguage";
import AvatarScene from "@/components/three/AvatarScene";

// 10 Dedicated Architectural Profile Navigation Tabs
const PROFILE_SECTIONS = [
  {
    id: "personal_identity",
    num: "01",
    title: "Personal Identity",
    subtitle: "Who you are",
    icon: User,
  },
  {
    id: "communication_identity",
    num: "02",
    title: "Communication Identity",
    subtitle: "How you communicate",
    icon: Globe,
  },
  {
    id: "language_journey",
    num: "03",
    title: "Language Journey",
    subtitle: "What you are learning",
    icon: BookOpen,
  },
  {
    id: "impact_contributions",
    num: "04",
    title: "Impact & Contributions",
    subtitle: "What you contribute",
    icon: Award,
  },
  {
    id: "personal_goals",
    num: "05",
    title: "Personal Goals",
    subtitle: "What you aspire to",
    icon: Target,
  },
  {
    id: "community_connections",
    num: "06",
    title: "Community",
    subtitle: "Who you connect with",
    icon: Users,
  },
  {
    id: "conversation_portfolio",
    num: "07",
    title: "Conversation Portfolio",
    subtitle: "Your interactions",
    icon: MessageCircle,
  },
  {
    id: "avatar_persona",
    num: "08",
    title: "Avatar & Persona",
    subtitle: "Your digital identity",
    icon: Bot,
  },
  {
    id: "accessibility_preferences",
    num: "09",
    title: "Accessibility",
    subtitle: "Your experience",
    icon: Sliders,
  },
  {
    id: "account_security",
    num: "10",
    title: "Account & Security",
    subtitle: "Your account controls",
    icon: Shield,
  },
];

export default function ProfilePage() {
  const { currentLang, meta } = useLanguage();
  const [activeTab, setActiveTab] = useState("personal_identity");

  // Profile Data State
  const [profile, setProfile] = useState(() => sessionManager.getUser() || {});
  const [displayName, setDisplayName] = useState(profile?.displayName || "");
  const [username, setUsername] = useState(profile?.username || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [tagline, setTagline] = useState(
    profile?.tagline || "Connecting through signs, expressions, and understanding.",
  );
  const [location, setLocation] = useState(profile?.location || "India");

  // Communication Identity State
  const [communicationRole, setCommunicationRole] = useState(
    profile?.communicationRole || "Deaf / Hard of Hearing",
  );
  const [primaryLanguage, setPrimaryLanguage] = useState(
    profile?.primaryLanguage || "Indian Sign Language (ISL)",
  );
  const [preferredSpoken, setPreferredSpoken] = useState(profile?.preferredSpoken || "English");
  const [communicationModality, setCommunicationModality] = useState(
    profile?.communicationModality || "Text + Speech + Sign",
  );
  const [signingProficiency, setSigningProficiency] = useState(
    profile?.signingProficiency || "Native / Fluent",
  );
  const [signingDialect, setSigningDialect] = useState(profile?.signingDialect || "Standard ISL");

  // Avatar Persona State
  const [selectedAvatar, setSelectedAvatar] = useState(profile?.avatarPersona?.rig || "x-bot");
  const [signingSpeed, setSigningSpeed] = useState(profile?.avatarPersona?.speed || 1.0);

  // Accessibility State
  const [highContrast, setHighContrast] = useState(profile?.accessibility?.highContrast || false);
  const [captionSize, setCaptionSize] = useState(profile?.accessibility?.captionSize || "medium");
  const [reducedMotion, setReducedMotion] = useState(
    profile?.accessibility?.reducedMotion || false,
  );
  const [visualNotifications, setVisualNotifications] = useState(
    profile?.accessibility?.visualNotifications || true,
  );

  // UI status
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // Fetch full verified profile on mount
  useEffect(() => {
    fetch("/api/v1/user/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) {
          const u = data.user;
          setProfile(u);
          setDisplayName(u.displayName || "");
          setUsername(u.username || "");
          setPhone(u.phone || "");
          if (u.bio) setBio(u.bio);
          if (u.tagline) setTagline(u.tagline);
          if (u.location) setLocation(u.location);
          if (u.communicationIdentity) {
            setCommunicationRole(u.communicationIdentity.role || "Deaf / Hard of Hearing");
            setPrimaryLanguage(u.communicationIdentity.primarySign || "Indian Sign Language (ISL)");
            setPreferredSpoken(u.communicationIdentity.spoken || "English");
            setCommunicationModality(u.communicationIdentity.modality || "Text + Speech + Sign");
            setSigningProficiency(u.communicationIdentity.proficiency || "Native / Fluent");
            setSigningDialect(u.communicationIdentity.dialect || "Standard ISL");
          }
        }
      })
      .catch(() => {});
  }, []);

  // Save changes handler
  const handleSaveProfile = async (updates = {}) => {
    setSaving(true);
    setSaveMessage("");

    const payload = {
      displayName,
      username,
      phone,
      bio,
      tagline,
      location,
      communicationIdentity: {
        role: communicationRole,
        primarySign: primaryLanguage,
        spoken: preferredSpoken,
        modality: communicationModality,
        proficiency: signingProficiency,
        dialect: signingDialect,
      },
      avatarPersona: {
        rig: selectedAvatar,
        speed: signingSpeed,
      },
      accessibilityPreferences: {
        highContrast,
        captionSize,
        reducedMotion,
        visualNotifications,
      },
      ...updates,
    };

    try {
      const res = await fetch("/api/v1/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        setSaveMessage("Saved changes successfully!");
        setTimeout(() => setSaveMessage(""), 3000);
      }
    } catch {
      setSaveMessage("Failed to save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <HastivoUserLayout
      title="Profile & Personal Space"
      subtitle="Your identity, communication journey, and accessibility contributions"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-surface/60 p-4 backdrop-blur-xl">
        <Badge variant="secondary">Activity</Badge>
        <ContributionGraph />
      </div>
      <div className="w-full space-y-6">
        {/* Top Header Card: Summary & Identity Tagline */}
        <GlassPanel
          elevation="z2"
          className="rounded-[32px] p-6 sm:p-8 bg-white/[0.08] dark:bg-black/40 border border-white/15 backdrop-blur-3xl shadow-2xl relative overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="relative group">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-coral via-purple-600 to-indigo-600 flex items-center justify-center text-3xl font-extrabold text-white uppercase shadow-xl ring-4 ring-white/10">
                  {displayName?.[0] || username?.[0] || profile?.email?.[0] || "H"}
                </div>
                <button
                  className="absolute bottom-0 right-0 p-1.5 rounded-xl bg-charcoal/90 text-white border border-white/20 shadow-md hover:scale-105 transition-transform"
                  title="Upload profile picture"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">
                    {displayName || username || "Hastivo Citizen"}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                  </span>
                </div>
                <p className="text-xs font-mono text-text-3">
                  @{username || "signer"} &bull; Member since{" "}
                  {new Date(profile?.createdAt || Date.now()).toLocaleDateString([], {
                    month: "short",
                    year: "numeric",
                  })}
                </p>
                <p className="text-sm text-coral font-medium italic pt-1">"{tagline}"</p>
              </div>
            </div>

            {/* Quick Completion & Role Pill */}
            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-4 sm:pt-0 border-t sm:border-t-0 border-white/10">
              <span className="px-3.5 py-1.5 rounded-2xl bg-white/[0.06] border border-white/15 text-xs font-mono font-semibold text-text-2">
                {communicationRole}
              </span>
              <div className="flex items-center gap-2 text-xs text-text-3">
                <span>Profile Completion:</span>
                <span className="text-emerald-400 font-bold font-mono">92%</span>
              </div>
            </div>
          </div>
        </GlassPanel>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* MAIN LAYOUT: LEFT NAVIGATION & RIGHT CONTENT PANELS            */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Side Navigation (4 cols) */}
          <GlassPanel
            elevation="z2"
            className="lg:col-span-4 rounded-[28px] p-3 sm:p-4 bg-white/[0.06] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl space-y-1.5"
          >
            <div className="px-3 py-2 text-xs font-mono tracking-wider uppercase text-text-3 font-semibold">
              Profile Sections
            </div>
            {PROFILE_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeTab === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveTab(sec.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-2xl transition-all duration-200 text-left select-none ${
                    isActive
                      ? "bg-coral text-charcoal font-bold shadow-lg shadow-coral/25"
                      : "text-text-2 hover:bg-surface/50 hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-lg ${
                        isActive ? "bg-charcoal/20 text-charcoal" : "bg-white/5 text-text-3"
                      }`}
                    >
                      {sec.num}
                    </span>
                    <div>
                      <span className="text-xs sm:text-sm font-heading block leading-tight">
                        {sec.title}
                      </span>
                      <span
                        className={`text-[10px] block ${
                          isActive ? "text-charcoal/80" : "text-text-3"
                        }`}
                      >
                        {sec.subtitle}
                      </span>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 ${isActive ? "text-charcoal" : "text-text-3"}`}
                  />
                </button>
              );
            })}
          </GlassPanel>

          {/* Right Side Content Panel (8 cols) */}
          <GlassPanel
            elevation="z2"
            className="lg:col-span-8 rounded-[32px] p-6 sm:p-8 bg-white/[0.08] dark:bg-black/40 border border-white/15 backdrop-blur-3xl shadow-2xl space-y-6"
          >
            {/* 1. PERSONAL IDENTITY */}
            {activeTab === "personal_identity" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Personal Identity & Overview
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Configure your public representation, display name, and personal tagline.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5">
                      Full Display Name
                    </label>
                    <GlassInput
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      icon={User}
                      placeholder="Your full name"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5">
                      Username
                    </label>
                    <GlassInput
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      icon={User}
                      placeholder="Username handle"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5">
                      Personal Tagline
                    </label>
                    <GlassInput
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      icon={Sparkles}
                      placeholder="A short motto or quote"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5">
                      Personal Bio / Introduction
                    </label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      rows={3}
                      placeholder="Tell the Hastivo community about yourself, your communication journey, and your goals..."
                      className="w-full p-3.5 rounded-2xl bg-surface/50 border border-white/10 text-xs sm:text-sm text-foreground placeholder:text-text-3 focus:outline-none focus:border-coral/60 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5">
                      Location
                    </label>
                    <GlassInput
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      icon={Globe}
                      placeholder="City, State, Country"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5">
                      Phone Number
                    </label>
                    <GlassInput
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      icon={Phone}
                      placeholder="+91 XXXXX XXXXX"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 2. COMMUNICATION IDENTITY */}
            {activeTab === "communication_identity" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Communication Identity
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    How you communicate and your preferred interaction modalities across Hastivo.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-2">
                      Primary Communication Role
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        "Deaf / Hard of Hearing",
                        "Hearing Individual",
                        "Sign Language Interpreter",
                        "Sign Language Educator",
                        "Sign Language Learner",
                        "Accessibility Advocate",
                      ].map((role) => (
                        <button
                          key={role}
                          onClick={() => setCommunicationRole(role)}
                          className={`p-3 rounded-2xl border text-xs font-medium text-left transition-all ${
                            communicationRole === role
                              ? "bg-coral/20 border-coral text-coral font-bold shadow-md"
                              : "bg-surface/40 border-white/10 text-text-2 hover:bg-surface"
                          }`}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5">
                        Primary Sign Dialect
                      </label>
                      <select
                        value={signingDialect}
                        onChange={(e) => setSigningDialect(e.target.value)}
                        className="w-full p-3 rounded-2xl bg-surface/50 border border-white/10 text-xs text-foreground focus:outline-none"
                      >
                        <option value="Standard ISL">Indian Sign Language (Standard ISL)</option>
                        <option value="Northern ISL">Northern Region ISL (Delhi/NCR)</option>
                        <option value="Southern ISL">
                          Southern Region ISL (Bengaluru/Chennai)
                        </option>
                        <option value="Western ISL">Western Region ISL (Mumbai)</option>
                        <option value="ASL">American Sign Language (ASL)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5">
                        Signing Proficiency
                      </label>
                      <select
                        value={signingProficiency}
                        onChange={(e) => setSigningProficiency(e.target.value)}
                        className="w-full p-3 rounded-2xl bg-surface/50 border border-white/10 text-xs text-foreground focus:outline-none"
                      >
                        <option value="Native / Fluent">Native / Fluent Signer</option>
                        <option value="Intermediate">Intermediate Conversational</option>
                        <option value="Beginner / Learning">Beginner / Currently Learning</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5">
                        Preferred Modality Combination
                      </label>
                      <GlassInput
                        value={communicationModality}
                        onChange={(e) => setCommunicationModality(e.target.value)}
                        placeholder="e.g. Text + Speech + Sign combination"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. LANGUAGE JOURNEY */}
            {activeTab === "language_journey" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Language Learning Journey
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Your real-time progress mastering Indian Sign Language vocabulary and grammar.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 text-center space-y-1">
                    <span className="text-[10px] uppercase font-mono text-text-3">
                      Signs Mastered
                    </span>
                    <h4 className="font-heading text-2xl font-bold text-coral">124</h4>
                  </div>
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 text-center space-y-1">
                    <span className="text-[10px] uppercase font-mono text-text-3">
                      Learning Progress
                    </span>
                    <h4 className="font-heading text-2xl font-bold text-teal-400">68%</h4>
                  </div>
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 text-center space-y-1">
                    <span className="text-[10px] uppercase font-mono text-text-3">
                      Practice Sessions
                    </span>
                    <h4 className="font-heading text-2xl font-bold text-purple-400">18</h4>
                  </div>
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 text-center space-y-1">
                    <span className="text-[10px] uppercase font-mono text-text-3">
                      Active Goals
                    </span>
                    <h4 className="font-heading text-2xl font-bold text-amber-400">6</h4>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-surface/30 border border-white/5 space-y-3">
                  <span className="text-xs font-mono uppercase tracking-wider text-text-3 font-semibold block">
                    Recently Learned Signs
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "NAMASTE",
                      "WELCOME",
                      "EMERGENCY",
                      "HOSPITAL",
                      "WATER",
                      "FAMILY",
                      "FRIEND",
                    ].map((sign) => (
                      <span
                        key={sign}
                        className="px-3 py-1 rounded-xl bg-teal-500/10 border border-teal-500/30 text-teal-300 font-mono text-xs font-bold"
                      >
                        {sign}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 4. IMPACT & CONTRIBUTIONS */}
            {activeTab === "impact_contributions" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Communication Impact & Contributions
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    How you contribute to inclusive, accessible communication in the ecosystem.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-1">
                    <span className="text-[10px] uppercase font-mono text-text-3">
                      Conversations Facilitated
                    </span>
                    <h4 className="font-heading text-2xl font-bold text-foreground">34</h4>
                  </div>
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-1">
                    <span className="text-[10px] uppercase font-mono text-text-3">
                      Communication Minutes
                    </span>
                    <h4 className="font-heading text-2xl font-bold text-coral">186 mins</h4>
                  </div>
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-1">
                    <span className="text-[10px] uppercase font-mono text-text-3">
                      Signs Validated
                    </span>
                    <h4 className="font-heading text-2xl font-bold text-emerald-400">42</h4>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-text-3 font-semibold block">
                    Verified Recognition Badges
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-coral/10 border border-coral/30 flex items-center gap-3">
                      <Award className="w-6 h-6 text-coral shrink-0" />
                      <div>
                        <h5 className="font-heading text-xs font-bold text-coral">
                          Accessibility Champion
                        </h5>
                        <p className="text-[11px] text-text-3">
                          Facilitated 25+ real-time bilingual sessions
                        </p>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center gap-3">
                      <Sparkles className="w-6 h-6 text-purple-400 shrink-0" />
                      <div>
                        <h5 className="font-heading text-xs font-bold text-purple-300">
                          Sign Contributor
                        </h5>
                        <p className="text-[11px] text-text-3">
                          Validated 40+ regional ISL vocabulary signs
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 5. PERSONAL GOALS */}
            {activeTab === "personal_goals" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Personal Goals & Mission
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Why you joined Hastivo and what you aspire to achieve in inclusive
                    communication.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block">
                      Why I Joined Hastivo
                    </label>
                    <textarea
                      rows={2}
                      defaultValue="To bridge daily conversations between Deaf family members and hearing peers with dignity and ease."
                      className="w-full p-3 rounded-xl bg-surface/50 border border-white/10 text-xs text-foreground focus:outline-none"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block">
                      Inclusive Communication Milestone
                    </label>
                    <textarea
                      rows={2}
                      defaultValue="Master 300+ medical and emergency ISL phrases to support community healthcare access."
                      className="w-full p-3 rounded-xl bg-surface/50 border border-white/10 text-xs text-foreground focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 6. COMMUNITY CONNECTIONS */}
            {activeTab === "community_connections" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Hastivo Community & Connections
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Your community group memberships and collaborative learning peers.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <h5 className="font-heading text-sm font-bold text-foreground">
                        ISL Learners Guild
                      </h5>
                      <span className="text-[10px] font-mono text-teal-400">Active</span>
                    </div>
                    <p className="text-xs text-text-3">
                      Peer review group for daily sign practice.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <h5 className="font-heading text-sm font-bold text-foreground">
                        Accessibility Educators
                      </h5>
                      <span className="text-[10px] font-mono text-purple-400">Member</span>
                    </div>
                    <p className="text-xs text-text-3">
                      Working group advancing inclusive education materials.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 7. CONVERSATION PORTFOLIO */}
            {activeTab === "conversation_portfolio" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Conversation Portfolio
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Summary metrics of your real-time conversations and translation activity.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 text-center space-y-1">
                    <span className="text-[10px] uppercase font-mono text-text-3">
                      Total Sessions
                    </span>
                    <h4 className="font-heading text-2xl font-bold text-foreground">28</h4>
                  </div>
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 text-center space-y-1">
                    <span className="text-[10px] uppercase font-mono text-text-3">
                      Speech → Sign
                    </span>
                    <h4 className="font-heading text-2xl font-bold text-purple-400">19</h4>
                  </div>
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 text-center space-y-1">
                    <span className="text-[10px] uppercase font-mono text-text-3">Sign → Text</span>
                    <h4 className="font-heading text-2xl font-bold text-emerald-400">9</h4>
                  </div>
                </div>

                <div className="pt-2">
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    icon={ExternalLink}
                    onClick={() => (window.location.href = "/hastivo/history")}
                  >
                    Open Full History & Timeline
                  </GlassButton>
                </div>
              </div>
            )}

            {/* 8. AVATAR & SIGNING PERSONA */}
            {activeTab === "avatar_persona" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Digital Avatar & Signing Persona
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Choose the 3D procedural rig and pacing representing your sign synthesis.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-6 space-y-4">
                    <div>
                      <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-2">
                        Preferred 3D Avatar Model
                      </label>
                      <div className="space-y-2">
                        {[
                          { id: "x-bot", name: "X-Bot (Female Kinematic Rig)" },
                          { id: "y-bot", name: "Y-Bot (Male Kinematic Rig)" },
                          { id: "default", name: "Hastivo Procedural Minimalist" },
                        ].map((m) => (
                          <button
                            key={m.id}
                            onClick={() => setSelectedAvatar(m.id)}
                            className={`w-full p-3 rounded-2xl border text-left text-xs font-medium transition-all ${
                              selectedAvatar === m.id
                                ? "bg-coral/20 border-coral text-coral font-bold shadow-md"
                                : "bg-surface/40 border-white/10 text-text-2 hover:bg-surface"
                            }`}
                          >
                            {m.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block mb-1.5">
                        Default Signing Pacing: {signingSpeed}x
                      </label>
                      <input
                        type="range"
                        min="0.5"
                        max="1.5"
                        step="0.25"
                        value={signingSpeed}
                        onChange={(e) => setSigningSpeed(parseFloat(e.target.value))}
                        className="w-full accent-coral cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-6 h-60 rounded-2xl overflow-hidden border border-white/10 bg-black/40">
                    <AvatarScene
                      modelType={selectedAvatar}
                      activeToken="HELLO"
                      tokenProgress={0.5}
                      cameraPreset="bust"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 9. ACCESSIBILITY & PREFERENCES */}
            {activeTab === "accessibility_preferences" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Accessibility & Personal Experience
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Customize sensory accommodations, contrast, and visual cue notifications.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 flex items-center justify-between">
                    <div>
                      <h5 className="font-heading text-sm font-bold text-foreground">
                        High Contrast Mesh Mode
                      </h5>
                      <p className="text-xs text-text-3">
                        Amplifies skeletal tracking nodes and UI borders.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={highContrast}
                      onChange={(e) => setHighContrast(e.target.checked)}
                      className="w-5 h-5 accent-coral cursor-pointer"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 flex items-center justify-between">
                    <div>
                      <h5 className="font-heading text-sm font-bold text-foreground">
                        Reduced Motion
                      </h5>
                      <p className="text-xs text-text-3">
                        Softens avatar kinematic transitions and floating particles.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={reducedMotion}
                      onChange={(e) => setReducedMotion(e.target.checked)}
                      className="w-5 h-5 accent-coral cursor-pointer"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 flex items-center justify-between">
                    <div>
                      <h5 className="font-heading text-sm font-bold text-foreground">
                        Visual Notification Cues
                      </h5>
                      <p className="text-xs text-text-3">
                        Flashes ambient glow on zero-click sign/speech triggers.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={visualNotifications}
                      onChange={(e) => setVisualNotifications(e.target.checked)}
                      className="w-5 h-5 accent-coral cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 10. ACCOUNT & SECURITY */}
            {activeTab === "account_security" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Account, Privacy & Security
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Manage password reset, active device sessions, privacy consent, and
                    deactivation.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 flex items-center justify-between">
                    <div>
                      <h5 className="font-heading text-sm font-bold text-foreground">
                        Account Email
                      </h5>
                      <p className="text-xs text-text-3">{profile?.email || "user@example.com"}</p>
                    </div>
                    <GlassButton variant="secondary" size="sm">
                      Change Email
                    </GlassButton>
                  </div>

                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 flex items-center justify-between">
                    <div>
                      <h5 className="font-heading text-sm font-bold text-foreground">
                        Password & Two-Way Verification
                      </h5>
                      <p className="text-xs text-text-3">Security key or email OTP verified.</p>
                    </div>
                    <GlassButton
                      variant="secondary"
                      size="sm"
                      onClick={() => (window.location.href = "/reset-password")}
                    >
                      Update Password
                    </GlassButton>
                  </div>

                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 flex items-center justify-between">
                    <div>
                      <h5 className="font-heading text-sm font-bold text-foreground">
                        Active Sessions
                      </h5>
                      <p className="text-xs text-text-3">Currently logged in on this browser.</p>
                    </div>
                    <GlassButton
                      variant="secondary"
                      size="sm"
                      icon={LogOut}
                      onClick={() => sessionManager.clearSession()}
                    >
                      Log Out Everywhere
                    </GlassButton>
                  </div>

                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-between">
                    <div>
                      <h5 className="font-heading text-sm font-bold text-rose-400">
                        Account Deactivation / Deletion
                      </h5>
                      <p className="text-xs text-text-3">
                        Request permanent deletion of your data and transcripts.
                      </p>
                    </div>
                    <GlassButton variant="danger" size="sm" icon={Trash2}>
                      Delete Account
                    </GlassButton>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Actions: Save Button & Notification Feedback */}
            <div className="flex items-center justify-between pt-6 border-t border-white/10">
              {saveMessage ? (
                <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> {saveMessage}
                </span>
              ) : (
                <span className="text-xs text-text-3">
                  All preferences auto-sync to your account
                </span>
              )}

              <GlassButton
                variant="primary"
                onClick={() => handleSaveProfile()}
                disabled={saving}
                className="bg-coral text-charcoal font-bold text-xs px-6 py-2.5 shadow-lg shadow-coral/25"
              >
                {saving ? "Saving Changes..." : "Save Profile Changes"}
              </GlassButton>
            </div>
          </GlassPanel>
        </div>
      </div>
    </HastivoUserLayout>
  );
}
