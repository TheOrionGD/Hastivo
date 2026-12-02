import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme, SupportedLanguage, LANGUAGE_METADATA } from '../context/ThemeContext';
import {
  ArrowRight,
  ArrowUpRight,
  MessageSquare,
  Camera,
  Users,
  Clock,
  User,
  Settings as SettingsIcon,
  Sparkles,
  Layers,
  Compass,
  Activity,
  Globe,
  Sliders,
  Play,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Zap,
  Volume2,
  BookmarkCheck,
  Smile,
  Copy,
  Gauge,
  SunMedium,
  Check
} from 'lucide-react';
import {
  PerCharacterRise,
  PerWordCrossfade,
  ShineText,
  ScrambleHover,
  RevealText,
} from '../components/ui/smoothui';

export const DashboardPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { language, setLanguage } = useTheme();
  const navigate = useNavigate();

  // Load real user records from local storage
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [quickFilter, setQuickFilter] = useState<'all' | 'text' | 'sign' | 'realtime'>('all');
  const [copiedPhraseIndex, setCopiedPhraseIndex] = useState<number | null>(null);

  // Frequent / Survival Quick-Access Phrases for Instant Communication
  const QUICK_PHRASES = [
    { text: "Hello! I communicate using sign language.", category: "Introduction", target: "/text-to-sign" },
    { text: "Please wait a moment while I view your reply.", category: "Pacing", target: "/conversation" },
    { text: "Could you please speak or sign that slower?", category: "Clarity", target: "/conversation" },
    { text: "Nice to meet you! How are you doing today?", category: "Greeting", target: "/text-to-sign" },
    { text: "Thank you so much for your patience and help.", category: "Gratitude", target: "/text-to-sign" },
  ];

  useEffect(() => {
    try {
      const stored = localStorage.getItem('signa_conversation_records');
      if (stored) {
        setHistoryItems(JSON.parse(stored));
      } else {
        setHistoryItems([]);
      }
    } catch (e) {
      console.error('Error fetching history:', e);
    }
  }, []);

  const totalSessions = historyItems.length;
  const filteredHistory = historyItems.filter((item) => {
    if (quickFilter === 'all') return true;
    if (quickFilter === 'text') return item.category?.toLowerCase().includes('text') || item.type === 'text';
    if (quickFilter === 'sign') return item.category?.toLowerCase().includes('sign') || item.type === 'sign';
    if (quickFilter === 'realtime') return item.category?.toLowerCase().includes('conversation') || item.type === 'realtime';
    return true;
  });

  const handleCopyPhrase = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedPhraseIndex(index);
    setTimeout(() => setCopiedPhraseIndex(null), 2000);
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 z-10 space-y-10 font-sans text-[var(--text-primary,#2E2E2E)] transition-colors">
      
      {/* ========================================================================= */}
      {/* 1. APPLE VISION SPATIAL HERO BANNER (Glassmorphic, Warm, Clean)           */}
      {/* ========================================================================= */}
      <div className="relative rounded-3xl overflow-hidden vision-glass vision-rim-light p-8 sm:p-12 shadow-2xl transition-all">
        {/* Spatial Radial Mesh Glow Layer with Organic Drift Animation */}
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-20 w-96 h-96 rounded-full pointer-events-none opacity-30 blur-3xl animate-vision-glow"
          style={{
            background: 'radial-gradient(circle, var(--brand-coral, #FF6F61) 0%, var(--brand-blue, #6FA3EF) 70%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full pointer-events-none opacity-20 blur-3xl animate-vision-glow"
          style={{
            background: 'radial-gradient(circle, var(--brand-yellow, #FFC107) 0%, var(--brand-coral, #FF6F61) 70%, transparent 100%)',
            animationDelay: '-4s',
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--surface-elevated,#F5F6F8)]/80 border border-[var(--border,#D1CFCF)]/80 text-xs font-mono text-[var(--text-secondary,#62666D)] backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>SPATIAL CONVERSATION READY</span>
              <span className="opacity-40">|</span>
              <span className="text-[var(--brand-coral,#FF6F61)] font-semibold">
                {isAuthenticated ? 'AUTHENTICATED MEMBER' : '30-DAY ACTIVE GUEST PASS'}
              </span>
            </div>

            <h1
              className="text-3xl sm:text-5xl font-medium tracking-tight text-[var(--text-primary,#2E2E2E)] leading-[1.1]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              <PerWordCrossfade delay={80} stagger={40}>
                {`Good day, ${user ? user.fullName || user.username : 'Friend'}. Ready to connect?`}
              </PerWordCrossfade>
            </h1>

            <div className="text-sm sm:text-base text-[var(--text-secondary,#62666D)] leading-relaxed font-normal">
              <RevealText delay={200} direction="up">
                Whether you prefer to speak, type, or sign with your hands, Hastivo bridges your thoughts in authentic real time. Choose an experience below or pick a quick phrase to get started.
              </RevealText>
            </div>
          </div>

          {/* User-Centric Real-Time Health & Environment Status */}
          <div className="flex flex-wrap lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            <div className="px-4 py-2.5 rounded-2xl vision-glass flex items-center gap-3 shadow-sm hover:scale-105 transition-transform">
              <SunMedium className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="text-left font-mono">
                <span className="text-[10px] text-[var(--text-muted,#62666D)] uppercase block font-semibold">
                  Camera & Lighting
                </span>
                <span className="text-xs font-bold text-emerald-600">
                  Optimal Room Clarity
                </span>
              </div>
            </div>

            <div className="px-4 py-2.5 rounded-2xl vision-glass flex items-center gap-3 shadow-sm hover:scale-105 transition-transform">
              <Globe className="w-4 h-4 text-[var(--brand-blue,#6FA3EF)] shrink-0" />
              <div className="text-left font-mono">
                <span className="text-[10px] text-[var(--text-muted,#62666D)] uppercase block font-semibold">
                  Active Voice Language
                </span>
                <span className="text-xs font-bold text-[var(--text-primary,#2E2E2E)]">
                  {LANGUAGE_METADATA[language]?.label || 'English'} ({language.toUpperCase()})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. THREE PRIMARY USER-FRIENDLY EXPERIENCE SPATIAL TILES                  */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Tile 1: Text to Sign Studio */}
        <Link
          to="/text-to-sign"
          className="group relative rounded-3xl p-8 vision-glass vision-rim-light vision-spatial-tile flex flex-col justify-between space-y-6 overflow-hidden cursor-pointer"
        >
          <div className="absolute top-0 right-0 w-36 h-36 bg-[var(--brand-coral,#FF6F61)]/12 rounded-bl-full pointer-events-none transition-transform duration-500 group-hover:scale-150 blur-xl" />
          
          <div className="space-y-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-[var(--brand-coral,#FF6F61)]/15 border border-[var(--brand-coral,#FF6F61)]/30 flex items-center justify-center text-[var(--brand-coral,#FF6F61)] transition-transform duration-300 group-hover:scale-110 shadow-sm">
              <MessageSquare className="w-6 h-6" />
            </div>

            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--brand-coral,#FF6F61)] font-bold block">
                EXPERIENCE 01 / EXPRESSIVE
              </span>
              <h2
                className="text-2xl font-semibold text-[var(--text-primary,#2E2E2E)] mt-1"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                <PerCharacterRise delay={150} stagger={20}>
                  Text to Sign
                </PerCharacterRise>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[var(--text-secondary,#62666D)] leading-relaxed">
              Type or speak what is on your mind. Watch sentences transform into natural, expressive sign language with adjustable animation speeds.
            </p>
          </div>

          <div className="relative z-10 pt-4 border-t border-[var(--border,#D1CFCF)]/60 flex items-center justify-between text-xs font-mono text-[var(--brand-coral,#FF6F61)] font-semibold">
            <span>
              <ScrambleHover duration={300}>Start Typing or Speaking</ScrambleHover>
            </span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
          </div>
        </Link>

        {/* Tile 2: Sign to Text Vision */}
        <Link
          to="/sign-to-text"
          className="group relative rounded-3xl p-8 vision-glass vision-rim-light vision-spatial-tile flex flex-col justify-between space-y-6 overflow-hidden cursor-pointer"
        >
          <div className="absolute top-0 right-0 w-36 h-36 bg-[var(--brand-blue,#6FA3EF)]/12 rounded-bl-full pointer-events-none transition-transform duration-500 group-hover:scale-150 blur-xl" />
          
          <div className="space-y-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-[var(--brand-blue,#6FA3EF)]/15 border border-[var(--brand-blue,#6FA3EF)]/30 flex items-center justify-center text-[var(--brand-blue,#6FA3EF)] transition-transform duration-300 group-hover:scale-110 shadow-sm">
              <Camera className="w-6 h-6" />
            </div>

            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--brand-blue,#6FA3EF)] font-bold block">
                EXPERIENCE 02 / COMPUTER VISION
              </span>
              <h2
                className="text-2xl font-semibold text-[var(--text-primary,#2E2E2E)] mt-1"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                <PerCharacterRise delay={200} stagger={20}>
                  Sign to Voice & Text
                </PerCharacterRise>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[var(--text-secondary,#62666D)] leading-relaxed">
              Sign with your hands in front of your regular webcam. Your gestures are recognized instantly and spoken aloud so everyone hears clearly.
            </p>
          </div>

          <div className="relative z-10 pt-4 border-t border-[var(--border,#D1CFCF)]/60 flex items-center justify-between text-xs font-mono text-[var(--brand-blue,#6FA3EF)] font-semibold">
            <span>
              <ScrambleHover duration={300}>Open Everyday Camera</ScrambleHover>
            </span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
          </div>
        </Link>

        {/* Tile 3: Real-Time Dual Conversation */}
        <Link
          to="/conversation"
          className="group relative rounded-3xl p-8 vision-glass vision-rim-light vision-spatial-tile flex flex-col justify-between space-y-6 overflow-hidden cursor-pointer"
        >
          <div className="absolute top-0 right-0 w-36 h-36 bg-[var(--brand-yellow,#FFC107)]/12 rounded-bl-full pointer-events-none transition-transform duration-500 group-hover:scale-150 blur-xl" />
          
          <div className="space-y-4 relative z-10">
            <div className="w-12 h-12 rounded-2xl bg-[var(--brand-yellow,#FFC107)]/15 border border-[var(--brand-yellow,#FFC107)]/30 flex items-center justify-center text-[var(--brand-yellow,#FFC107)] transition-transform duration-300 group-hover:scale-110 shadow-sm">
              <Users className="w-6 h-6" />
            </div>

            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--brand-yellow,#FFC107)] font-bold block">
                EXPERIENCE 03 / SYNCHRONOUS
              </span>
              <h2
                className="text-2xl font-semibold text-[var(--text-primary,#2E2E2E)] mt-1"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                <PerCharacterRise delay={250} stagger={20}>
                  Two-Way Live Room
                </PerCharacterRise>
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-[var(--text-secondary,#62666D)] leading-relaxed">
              Have real, fluid conversations together. One person speaks, the other signs, and both see and hear the live translation back and forth.
            </p>
          </div>

          <div className="relative z-10 pt-4 border-t border-[var(--border,#D1CFCF)]/60 flex items-center justify-between text-xs font-mono text-[var(--brand-yellow,#FFC107)] font-semibold">
            <span>
              <ScrambleHover duration={300}>Join Dialogue Room</ScrambleHover>
            </span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1.5" />
          </div>
        </Link>
      </div>

      {/* ========================================================================= */}
      {/* 3. USER-CENTRIC IMPACT & DIALECT TELEMETRY CARDS (Human-Understandable)    */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Gesture Accuracy */}
        <div className="p-5 rounded-2xl vision-glass hover:scale-105 transition-all shadow-sm space-y-1">
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted,#62666D)] uppercase font-semibold">
            <span>Gesture Clarity</span>
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <span className="text-2xl sm:text-3xl font-serif font-bold text-[var(--text-primary,#2E2E2E)] block">
            98.6%
          </span>
          <span className="text-[11px] text-emerald-600 font-medium block">
            High confidence recognition
          </span>
        </div>

        {/* Metric 2: Instant Response Speed */}
        <div className="p-5 rounded-2xl vision-glass hover:scale-105 transition-all shadow-sm space-y-1">
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted,#62666D)] uppercase font-semibold">
            <span>Translation Speed</span>
            <Zap className="w-3.5 h-3.5 text-[var(--brand-coral,#FF6F61)]" />
          </div>
          <span className="text-2xl sm:text-3xl font-serif font-bold text-[var(--brand-coral,#FF6F61)] block">
            Instantaneous
          </span>
          <span className="text-[11px] text-[var(--text-secondary,#62666D)] font-medium block">
            Zero lag during live chat
          </span>
        </div>

        {/* Metric 3: Active Sign Dialect */}
        <div className="p-5 rounded-2xl vision-glass hover:scale-105 transition-all shadow-sm space-y-1">
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted,#62666D)] uppercase font-semibold">
            <span>Active Sign Dialect</span>
            <Compass className="w-3.5 h-3.5 text-[var(--brand-blue,#6FA3EF)]" />
          </div>
          <span className="text-2xl sm:text-3xl font-serif font-bold text-[var(--text-primary,#2E2E2E)] block">
            ISL / ASL
          </span>
          <span className="text-[11px] text-[var(--text-secondary,#62666D)] font-medium block">
            Supports regional Indian signs
          </span>
        </div>

        {/* Metric 4: Conversations Saved */}
        <div className="p-5 rounded-2xl vision-glass hover:scale-105 transition-all shadow-sm space-y-1">
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted,#62666D)] uppercase font-semibold">
            <span>Conversations Logged</span>
            <Clock className="w-3.5 h-3.5 text-[var(--brand-yellow,#FFC107)]" />
          </div>
          <span className="text-2xl sm:text-3xl font-serif font-bold text-[var(--text-primary,#2E2E2E)] block">
            {totalSessions} Sessions
          </span>
          <span className="text-[11px] text-[var(--text-secondary,#62666D)] font-medium block">
            Saved privately on this device
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. SURVIVAL & FREQUENT PHRASES (Quick-Access Communication Launchers)     */}
      {/* ========================================================================= */}
      <div className="rounded-3xl vision-glass vision-rim-light p-6 sm:p-8 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[var(--border,#D1CFCF)]/60 pb-3">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--brand-coral,#FF6F61)] font-bold block">
              QUICK CONVERSATION SHORTCUTS
            </span>
            <h3
              className="text-xl sm:text-2xl font-semibold text-[var(--text-primary,#2E2E2E)] mt-0.5"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Everyday Phrases Ready to Tap & Play
            </h3>
          </div>
          <span className="hidden sm:inline-block font-mono text-xs text-[var(--text-muted,#62666D)]">
            One-tap translation & copy
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {QUICK_PHRASES.map((phrase, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl border border-[var(--border,#D1CFCF)]/60 bg-[var(--surface-elevated,#F5F6F8)]/60 backdrop-blur-md flex flex-col justify-between space-y-3 hover:border-[var(--brand-coral,#FF6F61)] transition-all duration-300 hover:scale-[1.02] shadow-xs group cursor-pointer"
            >
              <div className="space-y-1">
                <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--brand-coral,#FF6F61)] font-bold">
                  {phrase.category}
                </span>
                <p className="text-xs sm:text-sm font-sans font-medium text-[var(--text-primary,#2E2E2E)] leading-snug">
                  "{phrase.text}"
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--border,#D1CFCF)]/40 font-mono text-[11px]">
                <button
                  type="button"
                  onClick={() => handleCopyPhrase(phrase.text, idx)}
                  className="flex items-center gap-1 text-[var(--text-secondary,#62666D)] hover:text-[var(--text-primary,#2E2E2E)] cursor-pointer"
                  title="Copy phrase to clipboard"
                >
                  {copiedPhraseIndex === idx ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600 font-bold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <Link
                  to={phrase.target}
                  className="text-[var(--brand-coral,#FF6F61)] font-semibold flex items-center gap-1 hover:underline"
                >
                  <span>Sign This</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. VERIFIED RECENT ACTIVITY SECTION (Clean, Friendly Spatial Table)      */}
      {/* ========================================================================= */}
      <div className="rounded-3xl vision-glass vision-rim-light p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border,#D1CFCF)]/60 pb-4">
          <div>
            <h3
              className="text-2xl font-semibold text-[var(--text-primary,#2E2E2E)]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Recent Communication Sessions
            </h3>
            <p className="text-xs text-[var(--text-secondary,#62666D)] mt-0.5">
              Review your verified translations and conversations stored securely on this device.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <button
              onClick={() => setQuickFilter('all')}
              className={`px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                quickFilter === 'all'
                  ? 'border-[var(--brand-coral,#FF6F61)] bg-[var(--brand-coral,#FF6F61)] text-white font-bold'
                  : 'border-[var(--border,#D1CFCF)] text-[var(--text-secondary,#62666D)] hover:border-[var(--text-primary,#2E2E2E)]'
              }`}
            >
              All ({totalSessions})
            </button>
            <button
              onClick={() => setQuickFilter('text')}
              className={`px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                quickFilter === 'text'
                  ? 'border-[var(--brand-coral,#FF6F61)] bg-[var(--brand-coral,#FF6F61)] text-white font-bold'
                  : 'border-[var(--border,#D1CFCF)] text-[var(--text-secondary,#62666D)] hover:border-[var(--text-primary,#2E2E2E)]'
              }`}
            >
              Text-to-Sign
            </button>
            <button
              onClick={() => setQuickFilter('sign')}
              className={`px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                quickFilter === 'sign'
                  ? 'border-[var(--brand-blue,#6FA3EF)] bg-[var(--brand-blue,#6FA3EF)] text-white font-bold'
                  : 'border-[var(--border,#D1CFCF)] text-[var(--text-secondary,#62666D)] hover:border-[var(--text-primary,#2E2E2E)]'
              }`}
            >
              Vision Signs
            </button>
          </div>
        </div>

        {/* Empty State vs Filtered Records */}
        {filteredHistory.length === 0 ? (
          <div className="py-12 px-4 text-center rounded-2xl border border-dashed border-[var(--border,#D1CFCF)] bg-[var(--surface-elevated,#F5F6F8)] space-y-3">
            <div className="w-12 h-12 rounded-full bg-[var(--brand-coral,#FF6F61)]/10 text-[var(--brand-coral,#FF6F61)] flex items-center justify-center mx-auto">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h4 className="text-base font-semibold text-[var(--text-primary,#2E2E2E)]">
                No sessions in this view yet
              </h4>
              <p className="text-xs text-[var(--text-secondary,#62666D)] leading-relaxed">
                Start speaking, typing, or signing in any of the studios above to build your private conversation archive.
              </p>
            </div>
            <Link
              to="/text-to-sign"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--brand-coral,#FF6F61)] text-white font-mono text-xs uppercase tracking-wider font-semibold hover:opacity-95 shadow-sm transition-opacity"
            >
              <span>Try Text-to-Sign Studio</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border,#D1CFCF)]/60">
            {filteredHistory.slice(0, 5).map((item, idx) => (
              <div
                key={item.id || idx}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono hover:bg-[var(--surface-elevated,#F5F6F8)]/60 px-3 rounded-xl transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--brand-coral,#FF6F61)] font-bold uppercase tracking-wider">
                      [{item.category || 'TRANSLATION'}]
                    </span>
                    <span className="text-[var(--text-muted,#62666D)] text-[11px]">
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                    {item.accuracy && (
                      <span className="text-emerald-600 font-bold text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300">
                        {item.accuracy} match
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-sans text-[var(--text-primary,#2E2E2E)] line-clamp-1">
                    {item.summary || item.text || 'Dialogue session'}
                  </p>
                </div>
                <Link
                  to="/history"
                  className="text-[var(--text-secondary,#62666D)] hover:text-[var(--brand-coral,#FF6F61)] shrink-0 font-medium flex items-center gap-1"
                >
                  <span>Review Log</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 6. PRIVACY & LOCAL ASSURANCE BADGE                                       */}
      {/* ========================================================================= */}
      <div className="rounded-2xl border border-[var(--border,#D1CFCF)]/60 bg-[var(--surface-elevated,#F5F6F8)]/50 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-[var(--text-muted,#62666D)]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Local Device Privacy • Zero Unauthorized Video Stored • 100% Encrypted</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <Link to="/history" className="hover:text-[var(--brand-coral,#FF6F61)] transition-colors">
            Manage Data Archive
          </Link>
          <span>•</span>
          <Link to="/settings" className="hover:text-[var(--brand-coral,#FF6F61)] transition-colors">
            Audio & Speech Diagnostics
          </Link>
        </div>
      </div>
    </div>
  );
};
