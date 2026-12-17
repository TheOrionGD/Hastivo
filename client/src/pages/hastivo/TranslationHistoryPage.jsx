import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Badge, CountBadge } from "@/components/ui/smoothui";
import {
  History,
  Trash2,
  Calendar,
  FileText,
  Search,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Bot,
  Video,
  Mic,
  MessageSquare,
  MessageCircle,
  ExternalLink,
  Layers,
  ArrowRight,
  Filter,
  CheckCircle,
  Clock,
  RefreshCw,
  Play,
  Volume2,
  Download,
  CheckSquare,
  Square,
  X,
  AlertCircle,
  Eye,
  Share2,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassInput, GlassButton } from "@/components/glass/GlassControls";
import {
  fetchIpActivity,
  deleteUserActivity,
  bulkDeleteUserActivity,
} from "@/services/activity/ipActivityService";
import AvatarScene from "@/components/three/AvatarScene";
import { useLanguage } from "@/hooks/useLanguage";

const FILTER_CATEGORIES = [
  {
    id: "all",
    label: "All Communications",
    icon: Layers,
    desc: "Everything you've signed, typed, spoken, or watched",
  },
  {
    id: "text_to_sign",
    label: "Text to Sign",
    icon: Sparkles,
    desc: "Words converted into 3D avatar gestures",
  },
  {
    id: "sign_to_text",
    label: "Sign to Text",
    icon: Video,
    desc: "Camera gestures translated into sentences",
  },
  {
    id: "realtime_conversation",
    label: "Live Conversations",
    icon: MessageCircle,
    desc: "Two-way live interactive dialogues",
  },
  {
    id: "speech_studio",
    label: "Voice & Speech",
    icon: Mic,
    desc: "Spoken recordings and read-aloud transcripts",
  },
  {
    id: "video_processing",
    label: "Video Studio",
    icon: Video,
    desc: "Recorded ISL video translations",
  },
  { id: "ai_chat", label: "AI Assistant", icon: Bot, desc: "Inquiries answered by Orbis AI" },
];

export default function TranslationHistoryPage() {
  const navigate = useNavigate();
  const { ttsLanguageCode, meta } = useLanguage();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [dateFilter, setDateFilter] = useState("all"); // 'all' | 'today' | '7days' | '30days'

  // Multi-selection state for bulk actions
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState(null); // 'bulk' or id string

  // Detail & Replay Drawer Modal State
  const [detailItem, setDetailItem] = useState(null);
  const [replayToken, setReplayToken] = useState(null);
  const [replayProgress, setReplayProgress] = useState(0);
  const [isReplayingAvatar, setIsReplayingAvatar] = useState(false);
  const replayIntervalRef = useRef(null);

  // Load activities from API
  const loadActivities = async () => {
    setLoading(true);
    try {
      const { activities: fetched } = await fetchIpActivity({ limit: 250 });
      setActivities(fetched || []);
    } catch (err) {
      console.warn("Failed to load user communication history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, []);

  // Cleanup replay timers on unmount
  useEffect(() => {
    return () => {
      if (replayIntervalRef.current) clearInterval(replayIntervalRef.current);
    };
  }, []);

  // Contextual Match Helper: determines where a search term was matched
  const getContextualMatchReason = (item, query) => {
    if (!query) return null;
    const q = query.toLowerCase();
    const payload = item.actionPayload || {};
    const title = (payload.title || item.title || "").toLowerCase();
    const summary = (payload.summary || item.summary || payload.text || "").toLowerCase();
    const tokens = (payload.details?.tokens || payload.tokens || []).join(" ").toLowerCase();
    const sentence = (
      payload.details?.synthesizedSentence ||
      payload.synthesizedSentence ||
      ""
    ).toLowerCase();
    const lang = (payload.details?.language || payload.language || "").toLowerCase();
    const partner = (payload.details?.partner || payload.partner || "").toLowerCase();

    if (tokens.includes(q)) return "Matched in Sign Gestures";
    if (sentence.includes(q)) return "Matched in Translated Sentence";
    if (summary.includes(q)) return "Matched in Message Content";
    if (title.includes(q)) return "Matched in Title";
    if (partner.includes(q)) return "Matched in Participant Name";
    if (lang.includes(q)) return `Matched Language (${lang.toUpperCase()})`;
    return "Matched in Record Details";
  };

  // Convert technical action type into a clear, everyday action flow
  const formatActionFlow = (item) => {
    const payload = item.actionPayload || {};
    const details = payload.details || {};
    const type = item.actionType;

    switch (type) {
      case "text_to_sign": {
        const text = payload.summary || payload.title || "Words";
        const tokens = details.tokens || [];
        const tokenCount = tokens.length > 0 ? tokens.length : "gesture";
        const lang = details.language ? details.language.toUpperCase() : "ISL";
        return {
          title: "Text & Voice to 3D Sign Language",
          flowDescription: `You provided "${text}" → Hastivo synthesized ${tokenCount} avatar gestures in ${lang}.`,
          badge: {
            label: "Avatar Signing",
            color: "bg-teal-500/10 text-teal-400 border-teal-500/30",
            icon: Sparkles,
          },
          canReplayAvatar: tokens.length > 0,
          tokens: tokens,
        };
      }
      case "sign_to_text": {
        const sentence =
          payload.summary || details.synthesizedSentence || "Recognized communication";
        const rawTokens = details.tokens || [];
        const conf = details.confidence ? Math.round(details.confidence * 100) : 95;
        return {
          title: "Live Camera Sign Recognition",
          flowDescription: `Camera detected ${rawTokens.length || "hands"} sign gestures → Groq AI generated "${sentence}" (${conf}% confidence).`,
          badge: {
            label: "Sign to Text",
            color: "bg-amber-500/10 text-amber-400 border-amber-500/30",
            icon: Video,
          },
          canSpeak: Boolean(sentence),
          sentence: sentence,
        };
      }
      case "realtime_conversation": {
        const partner = details.partner || "Guest Signer";
        const msgCount = details.messageCount || 2;
        return {
          title: "Two-Way Live Conversation",
          flowDescription: `Real-time bilingual session with ${partner} → ${msgCount} interactive exchanges.`,
          badge: {
            label: "Live Chat",
            color: "bg-coral/10 text-coral border-coral/30",
            icon: MessageCircle,
          },
          isConversation: true,
        };
      }
      case "speech_studio": {
        const text = payload.summary || payload.text || "Voice audio";
        return {
          title: "Voice Speech Synthesis",
          flowDescription: `Audio spoken aloud & transcribed → "${text}".`,
          badge: {
            label: "Voice & Speech",
            color: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
            icon: Mic,
          },
          canSpeak: Boolean(text),
          sentence: text,
        };
      }
      case "video_processing": {
        const file = payload.title || "ISL Video Clip";
        return {
          title: "Video Studio Translation",
          flowDescription: `Uploaded video "${file}" → Processed full skeletal tracking and generated subtitles.`,
          badge: {
            label: "Video Translation",
            color: "bg-rose-500/10 text-rose-400 border-rose-500/30",
            icon: Video,
          },
          isVideo: true,
        };
      }
      case "ai_chat": {
        return {
          title: "Hastivo Assistant Inquiry",
          flowDescription: `Question to Orbis AI → "${payload.summary || payload.title || "Platform guidance"}".`,
          badge: {
            label: "AI Assistant",
            color: "bg-purple-500/10 text-purple-400 border-purple-500/30",
            icon: Bot,
          },
        };
      }
      default: {
        return {
          title: payload.title || item.title || "Communication Record",
          flowDescription:
            payload.summary || item.summary || "Interaction logged in your Hastivo account.",
          badge: {
            label: type || "Record",
            color: "bg-surface text-text-2 border-border",
            icon: History,
          },
        };
      }
    }
  };

  // Filtered Activities with Category, Date Range, and Search
  const filteredActivities = useMemo(() => {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    return activities.filter((act) => {
      // 1. Category Filter
      if (selectedCategory !== "all") {
        if (selectedCategory === "video_processing") {
          if (act.actionType !== "video_processing" && !act.actionType?.includes("video"))
            return false;
        } else if (act.actionType !== selectedCategory) {
          return false;
        }
      }

      // 2. Date Range Filter
      const actTime = new Date(act.createdAt || act.timestamp || now).getTime();
      if (dateFilter === "today" && now - actTime > oneDay) return false;
      if (dateFilter === "7days" && now - actTime > 7 * oneDay) return false;
      if (dateFilter === "30days" && now - actTime > 30 * oneDay) return false;

      // 3. Search Filter
      if (search.trim()) {
        const q = search.toLowerCase();
        const payload = act.actionPayload || {};
        const title = (payload.title || act.title || "").toLowerCase();
        const summary = (payload.summary || act.summary || payload.text || "").toLowerCase();
        const details = JSON.stringify(payload.details || {}).toLowerCase();
        const type = (act.actionType || "").toLowerCase();
        if (
          !title.includes(q) &&
          !summary.includes(q) &&
          !details.includes(q) &&
          !type.includes(q)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [activities, selectedCategory, dateFilter, search]);

  // Group filtered activities chronologically with clear divider buckets
  const groupedTimeline = useMemo(() => {
    const groups = {
      today: { label: "Today", items: [] },
      yesterday: { label: "Yesterday", items: [] },
      thisWeek: { label: "This Week", items: [] },
      earlierThisMonth: { label: "Earlier This Month", items: [] },
      older: { label: "Older Records", items: [] },
    };

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
    const startOfThisWeek = startOfToday - 7 * 24 * 60 * 60 * 1000;
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    filteredActivities.forEach((act) => {
      const time = new Date(act.createdAt || act.timestamp || Date.now()).getTime();

      if (time >= startOfToday) {
        groups.today.items.push(act);
      } else if (time >= startOfYesterday) {
        groups.yesterday.items.push(act);
      } else if (time >= startOfThisWeek) {
        groups.thisWeek.items.push(act);
      } else if (time >= startOfMonth) {
        groups.earlierThisMonth.items.push(act);
      } else {
        groups.older.items.push(act);
      }
    });

    return Object.entries(groups).filter(([_, group]) => group.items.length > 0);
  }, [filteredActivities]);

  // Bulk Selection Handlers
  const toggleSelectAll = () => {
    if (selectedIds.size === filteredActivities.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredActivities.map((a) => a._id || a.id)));
    }
  };

  const toggleSelectOne = (id) => {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  };

  // Delete Individual Record
  const handleDeleteOne = async (id) => {
    setIsDeleting(true);
    try {
      const success = await deleteUserActivity(id);
      if (success) {
        setActivities((prev) => prev.filter((a) => (a._id || a.id) !== id));
        setSelectedIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        if (detailItem && (detailItem._id || detailItem.id) === id) {
          setDetailItem(null);
        }
      }
    } finally {
      setIsDeleting(false);
      setDeleteConfirmTarget(null);
    }
  };

  // Bulk Delete Selected Records
  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    setIsDeleting(true);
    try {
      const idsToDelete = Array.from(selectedIds);
      const success = await bulkDeleteUserActivity(idsToDelete);
      if (success) {
        setActivities((prev) => prev.filter((a) => !selectedIds.has(a._id || a.id)));
        setSelectedIds(new Set());
      }
    } finally {
      setIsDeleting(false);
      setDeleteConfirmTarget(null);
    }
  };

  // Speak / Replay sentence aloud using SpeechSynthesis
  const speakText = (text) => {
    if (!text || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = ttsLanguageCode || (meta?.code ? `${meta.code}-IN` : "en-IN");
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  // Trigger step-by-step 3D Avatar Replay
  const playAvatarSequence = (tokens = []) => {
    if (!tokens || tokens.length === 0) return;
    setIsReplayingAvatar(true);
    let index = 0;
    setReplayToken(tokens[0]);
    setReplayProgress(0);

    if (replayIntervalRef.current) clearInterval(replayIntervalRef.current);

    const stepDuration = 1800; // 1.8s per gesture
    const startTime = Date.now();

    replayIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const totalElapsedInStep = elapsed % stepDuration;
      const currentStep = Math.floor(elapsed / stepDuration);

      if (currentStep >= tokens.length) {
        clearInterval(replayIntervalRef.current);
        setIsReplayingAvatar(false);
        setReplayProgress(1);
        return;
      }

      setReplayToken(tokens[currentStep]);
      setReplayProgress(totalElapsedInStep / stepDuration);
    }, 50);
  };

  // Export History as JSON or CSV
  const handleExportData = (format = "json") => {
    if (filteredActivities.length === 0) return;

    if (format === "json") {
      const exportJson = JSON.stringify(filteredActivities, null, 2);
      const blob = new Blob([exportJson], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hastivo-history-export-${new Date().toISOString().split("T")[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === "csv") {
      const headers = ["Timestamp", "Action Type", "Summary", "Details"];
      const rows = filteredActivities.map((a) => {
        const payload = a.actionPayload || {};
        const time = new Date(a.createdAt || a.timestamp || Date.now()).toISOString();
        const type = a.actionType || "";
        const summary = (payload.summary || a.summary || payload.title || "").replace(/"/g, '""');
        const details = JSON.stringify(payload.details || {}).replace(/"/g, '""');
        return `"${time}","${type}","${summary}","${details}"`;
      });
      const csvContent = [headers.join(","), ...rows].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hastivo-history-export-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <HastivoUserLayout
      title="Conversation History & Activity"
      subtitle="Easily search, replay, and manage your past sign language translations, speech, and live sessions"
    >
      <div className="mb-4 flex items-center gap-2">
        <Badge variant="secondary">Timeline</Badge>
        <CountBadge count={0} />
      </div>
      <div className="space-y-6">
        {/* ══════════════════════════════════════════════════════════════ */}
        {/* HEADER TOOLBAR: SEARCH, FILTERS, EXPORT & BULK ACTIONS        */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <GlassPanel elevation="z2" className="p-4 sm:p-6 space-y-4 rounded-3xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search Input with Clear Button */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-3" />
              <input
                type="text"
                placeholder="Search words, sign gestures, translated sentences, or partner names..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-surface/50 border border-white/10 text-sm text-foreground placeholder:text-text-3 focus:outline-none focus:border-coral/60 transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-3 hover:text-foreground p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Date Range & Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-surface/40 border border-white/10 text-xs font-medium">
                <button
                  onClick={() => setDateFilter("all")}
                  className={`px-3 py-1.5 rounded-xl transition-colors ${
                    dateFilter === "all"
                      ? "bg-coral text-charcoal font-semibold shadow-sm"
                      : "text-text-2 hover:text-foreground"
                  }`}
                >
                  All Time
                </button>
                <button
                  onClick={() => setDateFilter("today")}
                  className={`px-3 py-1.5 rounded-xl transition-colors ${
                    dateFilter === "today"
                      ? "bg-coral text-charcoal font-semibold shadow-sm"
                      : "text-text-2 hover:text-foreground"
                  }`}
                >
                  Today
                </button>
                <button
                  onClick={() => setDateFilter("7days")}
                  className={`px-3 py-1.5 rounded-xl transition-colors ${
                    dateFilter === "7days"
                      ? "bg-coral text-charcoal font-semibold shadow-sm"
                      : "text-text-2 hover:text-foreground"
                  }`}
                >
                  7 Days
                </button>
                <button
                  onClick={() => setDateFilter("30days")}
                  className={`px-3 py-1.5 rounded-xl transition-colors ${
                    dateFilter === "30days"
                      ? "bg-coral text-charcoal font-semibold shadow-sm"
                      : "text-text-2 hover:text-foreground"
                  }`}
                >
                  30 Days
                </button>
              </div>

              {/* Export Dropdown / Buttons */}
              <GlassButton
                variant="secondary"
                size="sm"
                icon={Download}
                onClick={() => handleExportData("csv")}
                className="text-xs"
              >
                Export CSV
              </GlassButton>
            </div>
          </div>

          {/* Category Filter Pills with Explanatory Badges */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
            {FILTER_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    isSelected
                      ? "bg-coral/20 text-coral border border-coral/40 font-semibold shadow-sm"
                      : "bg-surface/30 text-text-2 hover:bg-surface/60 hover:text-foreground border border-transparent"
                  }`}
                  title={cat.desc}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Bulk Selection Bar (Shows when items exist) */}
          {filteredActivities.length > 0 && (
            <div className="flex items-center justify-between pt-2 text-xs text-text-3 border-t border-white/5">
              <div className="flex items-center gap-3">
                <button
                  onClick={toggleSelectAll}
                  className="flex items-center gap-1.5 text-text-2 hover:text-foreground font-medium"
                >
                  {selectedIds.size === filteredActivities.length &&
                  filteredActivities.length > 0 ? (
                    <CheckSquare className="w-4 h-4 text-coral" />
                  ) : (
                    <Square className="w-4 h-4 text-text-3" />
                  )}
                  <span>Select All ({filteredActivities.length})</span>
                </button>
                {selectedIds.size > 0 && (
                  <span className="font-mono text-coral font-semibold">
                    {selectedIds.size} selected
                  </span>
                )}
              </div>

              {selectedIds.size > 0 && (
                <div className="flex items-center gap-2">
                  <GlassButton
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    onClick={() => setDeleteConfirmTarget("bulk")}
                    disabled={isDeleting}
                    className="text-xs py-1"
                  >
                    Delete Selected
                  </GlassButton>
                </div>
              )}
            </div>
          )}
        </GlassPanel>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* TIMELINE LIST VIEW WITH CHRONOLOGICAL DIVIDERS               */}
        {/* ══════════════════════════════════════════════════════════════ */}
        {loading ? (
          <GlassPanel elevation="z2" className="p-16 text-center text-text-3 rounded-3xl">
            <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin text-coral" />
            <p className="text-sm font-medium">Gathering your communication history...</p>
          </GlassPanel>
        ) : filteredActivities.length === 0 ? (
          <GlassPanel elevation="z2" className="p-16 text-center text-text-3 rounded-3xl">
            <History className="w-12 h-12 mx-auto mb-3 opacity-30 text-coral" />
            <h4 className="font-heading text-lg font-bold text-foreground mb-1">
              No communication records found
            </h4>
            <p className="text-xs max-w-md mx-auto mb-4 text-text-2">
              {search
                ? `No activity matching "${search}". Try searching for another word or reset filters.`
                : "You haven't performed any translations or conversations in this timeframe yet. Open a studio to begin signing!"}
            </p>
            <GlassButton
              variant="primary"
              size="sm"
              onClick={() => {
                setSearch("");
                setSelectedCategory("all");
                setDateFilter("all");
              }}
            >
              Reset All Filters
            </GlassButton>
          </GlassPanel>
        ) : (
          <div className="space-y-8">
            {groupedTimeline.map(([groupKey, group]) => (
              <div key={groupKey} className="space-y-4">
                {/* Visual Chronological Divider */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-white/10 text-xs font-semibold text-text-2">
                    <Calendar className="w-3.5 h-3.5 text-coral" />
                    <span>{group.label}</span>
                    <span className="text-[10px] text-text-3 px-1.5 py-0.2 rounded-full bg-white/5">
                      {group.items.length}
                    </span>
                  </div>
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-border via-border/40 to-transparent" />
                </div>

                {/* Vertical Timeline Nodes */}
                <div className="relative pl-6 sm:pl-8 space-y-4 border-l-2 border-border/40 ml-4">
                  {group.items.map((item) => {
                    const id = item._id || item.id;
                    const isSelected = selectedIds.has(id);
                    const flow = formatActionFlow(item);
                    const BadgeIcon = flow.badge.icon;
                    const matchReason = getContextualMatchReason(item, search);
                    const dt = new Date(item.createdAt || item.timestamp || Date.now());
                    const timeStr = dt.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    });

                    return (
                      <motion.div
                        key={id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="relative group"
                      >
                        {/* Timeline Node Dot */}
                        <div
                          className={`absolute -left-[31px] sm:-left-[39px] top-5 w-3.5 h-3.5 rounded-full border-2 transition-all ${
                            isSelected
                              ? "bg-coral border-coral ring-4 ring-coral/20"
                              : "bg-surface border-border group-hover:border-coral"
                          }`}
                        />

                        {/* Action Card */}
                        <GlassCard
                          elevation="z2"
                          className={`p-4 sm:p-5 rounded-2xl transition-all duration-200 border ${
                            isSelected
                              ? "border-coral/50 bg-coral/[0.04]"
                              : "border-white/10 hover:border-white/25 hover:bg-surface/60"
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                            {/* Checkbox & Main Info */}
                            <div className="flex items-start gap-3.5 flex-1">
                              <button
                                onClick={() => toggleSelectOne(id)}
                                className="mt-1 text-text-3 hover:text-foreground shrink-0"
                              >
                                {isSelected ? (
                                  <CheckSquare className="w-4 h-4 text-coral" />
                                ) : (
                                  <Square className="w-4 h-4 text-text-3" />
                                )}
                              </button>

                              <div className="space-y-2 flex-1">
                                {/* Header: Badge, Time & Contextual Match Reason */}
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border text-[11px] font-semibold ${flow.badge.color}`}
                                  >
                                    <BadgeIcon className="w-3 h-3" />
                                    {flow.badge.label}
                                  </span>

                                  <span className="text-[11px] text-text-3 flex items-center gap-1 font-mono">
                                    <Clock className="w-3 h-3" />
                                    {timeStr}
                                  </span>

                                  {matchReason && (
                                    <span className="px-2 py-0.5 rounded-full bg-coral/10 border border-coral/30 text-coral text-[10px] font-medium flex items-center gap-1">
                                      <Sparkles className="w-2.5 h-2.5" />
                                      {matchReason}
                                    </span>
                                  )}
                                </div>

                                {/* Plain-English Action Description */}
                                <h4 className="font-heading text-sm sm:text-base font-bold text-foreground">
                                  {flow.title}
                                </h4>
                                <p className="text-xs sm:text-sm text-text-2 leading-relaxed">
                                  {flow.flowDescription}
                                </p>

                                {/* Action Chips & Badges */}
                                {flow.tokens && flow.tokens.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                    <span className="text-[10px] text-text-3 uppercase tracking-wider font-mono">
                                      Signs:
                                    </span>
                                    {flow.tokens.map((t, idx) => (
                                      <span
                                        key={idx}
                                        className="px-2 py-0.5 rounded-md bg-surface border border-white/10 text-[11px] font-mono font-semibold text-teal-300"
                                      >
                                        {t}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Action Buttons: Detail, Replay & Delete */}
                            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                              <div className="flex items-center gap-1.5">
                                {flow.canReplayAvatar && (
                                  <button
                                    onClick={() => {
                                      setDetailItem(item);
                                      playAvatarSequence(flow.tokens);
                                    }}
                                    className="p-2 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/30 transition-colors"
                                    title="Replay 3D Avatar Sign"
                                  >
                                    <Play className="w-3.5 h-3.5" />
                                  </button>
                                )}

                                {flow.canSpeak && (
                                  <button
                                    onClick={() => speakText(flow.sentence)}
                                    className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 transition-colors"
                                    title="Listen Aloud (Speech)"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                  </button>
                                )}

                                <button
                                  onClick={() => setDetailItem(item)}
                                  className="p-2 rounded-xl bg-surface hover:bg-surface/80 text-text-2 hover:text-foreground border border-white/10 transition-colors"
                                  title="View Detailed Records"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>

                                <button
                                  onClick={() => setDeleteConfirmTarget(id)}
                                  className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors"
                                  title="Delete Record"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {item.actionPayload?.route && (
                                <button
                                  onClick={() => navigate({ to: item.actionPayload.route })}
                                  className="inline-flex items-center gap-1 text-[11px] text-coral hover:underline font-medium"
                                >
                                  <span>Open Studio</span>
                                  <ChevronRight className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        </GlassCard>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* DETAIL & REPLAY DRAWER MODAL                                 */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <AnimatePresence>
          {detailItem && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-2xl bg-charcoal/95 dark:bg-black/95 border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <History className="w-5 h-5 text-coral" />
                    <h3 className="font-heading text-lg font-bold text-foreground">
                      Communication Record Details
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setDetailItem(null);
                      if (replayIntervalRef.current) clearInterval(replayIntervalRef.current);
                      setIsReplayingAvatar(false);
                    }}
                    className="p-1 rounded-full text-text-3 hover:text-foreground hover:bg-white/10 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* 3D Avatar Replay Preview (If Text to Sign with tokens) */}
                {detailItem.actionPayload?.details?.tokens?.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono uppercase tracking-wider text-teal-400 font-bold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Interactive 3D Sign Language Replay
                      </span>
                      <GlassButton
                        variant="primary"
                        size="sm"
                        icon={Play}
                        onClick={() => playAvatarSequence(detailItem.actionPayload.details.tokens)}
                        disabled={isReplayingAvatar}
                        className="text-xs py-1 px-3 bg-teal-500 text-charcoal font-bold"
                      >
                        {isReplayingAvatar ? "Signing Sequence..." : "Replay Avatar Signs"}
                      </GlassButton>
                    </div>

                    <div className="h-64 w-full rounded-2xl overflow-hidden border border-white/10 bg-black/40 relative">
                      <AvatarScene
                        activeToken={replayToken}
                        tokenProgress={replayProgress}
                        cameraPreset="bust"
                      />
                      {replayToken && (
                        <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-white/20 text-white font-mono text-xs font-bold">
                          Current Sign: <span className="text-teal-400">{replayToken}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Plain-English Record Summary */}
                <div className="p-4 rounded-2xl bg-surface/50 border border-white/10 space-y-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-text-3">
                    Action Flow Description
                  </span>
                  <p className="text-sm font-medium text-foreground leading-relaxed">
                    {formatActionFlow(detailItem).flowDescription}
                  </p>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-surface/30 border border-white/5 space-y-1">
                    <span className="text-[10px] text-text-3 uppercase tracking-wider">
                      Date & Time
                    </span>
                    <p className="font-mono text-foreground font-semibold">
                      {new Date(
                        detailItem.createdAt || detailItem.timestamp || Date.now(),
                      ).toLocaleString()}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-surface/30 border border-white/5 space-y-1">
                    <span className="text-[10px] text-text-3 uppercase tracking-wider">
                      Communication Type
                    </span>
                    <p className="font-medium text-foreground capitalize">
                      {detailItem.actionType?.replace(/_/g, " ") || "General"}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-surface/30 border border-white/5 space-y-1">
                    <span className="text-[10px] text-text-3 uppercase tracking-wider">
                      Dialect / Language
                    </span>
                    <p className="font-medium text-teal-400 uppercase font-mono font-bold">
                      {detailItem.actionPayload?.details?.language || "ISL"}
                    </p>
                  </div>
                </div>

                {/* Detailed Action Payload (Expanded Data) */}
                {detailItem.actionPayload?.details &&
                  Object.keys(detailItem.actionPayload.details).length > 0 && (
                    <div className="space-y-2">
                      <span className="text-xs font-mono uppercase tracking-wider text-text-3">
                        Linguistic & Capture Metadata
                      </span>
                      <div className="p-3 rounded-xl bg-black/40 border border-white/10 font-mono text-xs text-text-2 space-y-1 overflow-x-auto">
                        {Object.entries(detailItem.actionPayload.details).map(([k, v]) => (
                          <div key={k} className="flex items-center justify-between gap-4">
                            <span className="text-text-3">{k}:</span>
                            <span className="text-foreground font-semibold">
                              {typeof v === "object" ? JSON.stringify(v) : String(v)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Footer Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <GlassButton
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    onClick={() => {
                      setDeleteConfirmTarget(detailItem._id || detailItem.id);
                    }}
                  >
                    Delete This Record
                  </GlassButton>
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setDetailItem(null);
                      if (replayIntervalRef.current) clearInterval(replayIntervalRef.current);
                      setIsReplayingAvatar(false);
                    }}
                  >
                    Close
                  </GlassButton>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* DELETE CONFIRMATION DIALOG                                   */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <AnimatePresence>
          {deleteConfirmTarget && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-md bg-charcoal border border-rose-500/30 rounded-3xl p-6 shadow-2xl space-y-4"
              >
                <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 mx-auto">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div className="text-center space-y-1">
                  <h3 className="font-heading text-lg font-bold text-foreground">
                    {deleteConfirmTarget === "bulk"
                      ? `Delete ${selectedIds.size} Selected Activities?`
                      : "Delete Communication Record?"}
                  </h3>
                  <p className="text-xs text-text-2">
                    This will permanently remove the record from your account history and cannot be
                    undone.
                  </p>
                </div>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <GlassButton
                    variant="secondary"
                    size="sm"
                    onClick={() => setDeleteConfirmTarget(null)}
                    disabled={isDeleting}
                  >
                    Cancel
                  </GlassButton>
                  <GlassButton
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    onClick={() => {
                      if (deleteConfirmTarget === "bulk") {
                        handleBulkDelete();
                      } else {
                        handleDeleteOne(deleteConfirmTarget);
                      }
                    }}
                    disabled={isDeleting}
                  >
                    {isDeleting ? "Deleting..." : "Yes, Delete"}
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
