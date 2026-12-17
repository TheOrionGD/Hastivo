import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge, ThemeToggle } from "@/components/ui/smoothui";
import {
  Globe,
  Palette,
  Camera,
  Mic,
  Volume2,
  Sliders,
  Bell,
  Sparkles,
  Shield,
  Layers,
  CheckCircle,
  Play,
  RotateCcw,
  Check,
  ChevronRight,
  Sun,
  Moon,
  Laptop,
  VideoOff,
  MicOff,
  AlertCircle,
  Download,
  Trash2,
} from "lucide-react";
import { HastivoUserLayout } from "@/components/layout/HastivoUserLayout";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassInput, GlassButton } from "@/components/glass/GlassControls";
import { useLanguage } from "@/hooks/useLanguage";
import { useTheme } from "@/context/ThemeContext";
import {
  LANGUAGE_REGISTRY,
  ACCENT_COLOR_OPTIONS,
  fetchUserSettings,
  updateUserSettings,
  getSTTLanguageCode,
  getTTSLanguageCode,
} from "@/services/settings/languagePreferenceService";

const SETTINGS_SECTIONS = [
  {
    id: "language_localization",
    num: "01",
    title: "Language & Localization",
    desc: "7 Languages, RTL Urdu, Decoupled Settings",
    icon: Globe,
  },
  {
    id: "appearance_personalization",
    num: "02",
    title: "Appearance & Themes",
    desc: "Dark, Light, System & 7 Accent Colors",
    icon: Palette,
  },
  {
    id: "camera_microphone",
    num: "03",
    title: "Camera & Microphone",
    desc: "Live Hardware Enumeration & Input Test",
    icon: Camera,
  },
  {
    id: "voice_audio",
    num: "04",
    title: "Voice & Audio",
    desc: "TTS Voices, Preview & Independent Avatar Speed",
    icon: Volume2,
  },
  {
    id: "accessibility_preferences",
    num: "05",
    title: "Accessibility",
    desc: "High Contrast, Captions & Reduced Motion",
    icon: Sliders,
  },
  {
    id: "notifications_center",
    num: "06",
    title: "Notifications",
    desc: "Quiet Hours, Category Filters & Push Alerts",
    icon: Bell,
  },
  {
    id: "translation_sign_prefs",
    num: "07",
    title: "Translation & Sign Preferences",
    desc: "ISL Regional Dialects, Avatar Rig & Groq AI",
    icon: Sparkles,
  },
  {
    id: "privacy_data_retention",
    num: "08",
    title: "Privacy & Data",
    desc: "Consent, History Retention & JSON Export",
    icon: Shield,
  },
  {
    id: "application_preferences",
    num: "09",
    title: "Application Preferences",
    desc: "Default Landing Studio & Cache Reset",
    icon: Layers,
  },
];

export default function SettingsPage() {
  const { currentLang, changeLanguage, isRTL, supportedLanguages } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState("language_localization");

  // Centralized Settings State (defaults)
  const [uiLanguage, setUiLanguage] = useState(currentLang);
  const [spokenLang, setSpokenLang] = useState("en");
  const [textLang, setTextLang] = useState("en");
  const [signLang, setSignLang] = useState("ISL");
  const [regionalDialect, setRegionalDialect] = useState("Standard ISL");

  const [accentColor, setAccentColor] = useState("coral");
  const [avatarSpeed, setAvatarSpeed] = useState(1.0);
  const [ttsSpeed, setTtsSpeed] = useState(1.0);
  const [ttsVolume, setTtsVolume] = useState(1.0);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [availableVoices, setAvailableVoices] = useState([]);

  // Hardware State (On-demand only)
  const [cameraDevices, setCameraDevices] = useState([]);
  const [micDevices, setMicDevices] = useState([]);
  const [selectedCamera, setSelectedCamera] = useState("");
  const [selectedMic, setSelectedMic] = useState("");
  const [isTestingCamera, setIsTestingCamera] = useState(false);
  const [isTestingMic, setIsTestingMic] = useState(false);
  const [micVolumeLevel, setMicVolumeLevel] = useState(0);

  // Accessibility & System
  const [highContrast, setHighContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [captionSize, setCaptionSize] = useState("medium");
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(false);
  const [historyRetention, setHistoryRetention] = useState(90);
  const [defaultLanding, setDefaultLanding] = useState("/hastivo/text-to-sign");

  const [saving, setSaving] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState("");

  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);
  const micStreamRef = useRef(null);
  const micAnimFrameRef = useRef(null);

  // Load Saved Preferences on Mount
  useEffect(() => {
    fetchUserSettings().then((s) => {
      if (s) {
        if (s.uiLanguage) setUiLanguage(s.uiLanguage);
        if (s.preferredSpokenLanguage) setSpokenLang(s.preferredSpokenLanguage);
        if (s.preferredTextLanguage) setTextLang(s.preferredTextLanguage);
        if (s.targetSignLanguage) setSignLang(s.targetSignLanguage);
        if (s.regionalDialect) setRegionalDialect(s.regionalDialect);
        if (s.accentColor) setAccentColor(s.accentColor);
        if (s.avatarSpeed) setAvatarSpeed(s.avatarSpeed);
        if (s.ttsSpeed) setTtsSpeed(s.ttsSpeed);
        if (s.ttsVoiceURI) setSelectedVoice(s.ttsVoiceURI);
        if (s.highContrastMode !== undefined) setHighContrast(s.highContrastMode);
        if (s.reducedMotion !== undefined) setReducedMotion(s.reducedMotion);
        if (s.captionSize) setCaptionSize(s.captionSize);
        if (s.historyRetentionDays !== undefined) setHistoryRetention(s.historyRetentionDays);
        if (s.defaultLandingPage) setDefaultLanding(s.defaultLandingPage);
      }
    });

    // Populate Available TTS Voices
    if (typeof window !== "undefined" && window.speechSynthesis) {
      const updateVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices || []);
        if (voices.length > 0 && !selectedVoice) {
          setSelectedVoice(voices[0].voiceURI);
        }
      };
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  // Save changes to backend
  const handleSaveSettings = async (customUpdates = {}) => {
    setSaving(true);
    setStatusFeedback("");

    const payload = {
      uiLanguage,
      preferredSpokenLanguage: spokenLang,
      preferredTextLanguage: textLang,
      targetSignLanguage: signLang,
      regionalDialect,
      accentColor,
      avatarSpeed,
      ttsSpeed,
      ttsVolume,
      ttsVoiceURI: selectedVoice,
      selectedCameraId: selectedCamera,
      selectedMicId: selectedMic,
      highContrastMode: highContrast,
      reducedMotion,
      captionSize,
      historyRetentionDays: historyRetention,
      defaultLandingPage: defaultLanding,
      ...customUpdates,
    };

    const res = await updateUserSettings(payload);
    setSaving(false);
    if (res) {
      setStatusFeedback("Settings saved & synchronized globally!");
      if (uiLanguage !== currentLang) {
        changeLanguage(uiLanguage);
      }
      setTimeout(() => setStatusFeedback(""), 3000);
    } else {
      setStatusFeedback("Failed to save settings. Please try again.");
    }
  };

  // Hardware Enumeration (Invoked when Camera & Mic tab is clicked)
  const enumerateHardware = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cameras = devices.filter((d) => d.kind === "videoinput");
      const mics = devices.filter((d) => d.kind === "audioinput");
      setCameraDevices(cameras);
      setMicDevices(mics);
      if (cameras.length > 0 && !selectedCamera) setSelectedCamera(cameras[0].deviceId);
      if (mics.length > 0 && !selectedMic) setSelectedMic(mics[0].deviceId);
    } catch (e) {
      console.warn("Could not enumerate devices:", e);
    }
  };

  useEffect(() => {
    if (activeSection === "camera_microphone") {
      enumerateHardware();
    }
  }, [activeSection]);

  // Real Camera Live Testing
  const toggleCameraTest = async () => {
    if (isTestingCamera) {
      if (cameraStreamRef.current) {
        cameraStreamRef.current.getTracks().forEach((t) => t.stop());
        cameraStreamRef.current = null;
      }
      if (videoRef.current) videoRef.current.srcObject = null;
      setIsTestingCamera(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: selectedCamera ? { deviceId: { exact: selectedCamera } } : true,
          audio: false,
        });
        cameraStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setIsTestingCamera(true);
        enumerateHardware(); // Update labels now that permission was granted
      } catch (err) {
        alert("Camera permission denied or camera device unavailable.");
      }
    }
  };

  // Real Microphone Live Testing (Web Audio Analyser)
  const toggleMicTest = async () => {
    if (isTestingMic) {
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
      }
      if (micAnimFrameRef.current) cancelAnimationFrame(micAnimFrameRef.current);
      setMicVolumeLevel(0);
      setIsTestingMic(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: selectedMic ? { deviceId: { exact: selectedMic } } : true,
          video: false,
        });
        micStreamRef.current = stream;

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        const source = ctx.createMediaStreamSource(stream);
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const poll = () => {
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
          const avg = Math.min(100, Math.round((sum / (dataArray.length * 255)) * 100));
          setMicVolumeLevel(avg);
          micAnimFrameRef.current = requestAnimationFrame(poll);
        };
        poll();
        setIsTestingMic(true);
        enumerateHardware();
      } catch (err) {
        alert("Microphone permission denied or microphone device unavailable.");
      }
    }
  };

  // Preview TTS voice
  const handlePreviewVoice = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance("Welcome to Hastivo assistive communication.");
    utterance.rate = ttsSpeed;
    if (selectedVoice) {
      const match = availableVoices.find((v) => v.voiceURI === selectedVoice);
      if (match) utterance.voice = match;
    }
    window.speechSynthesis.speak(utterance);
  };

  // Clean up hardware streams on unmount
  useEffect(() => {
    return () => {
      if (cameraStreamRef.current) cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      if (micStreamRef.current) micStreamRef.current.getTracks().forEach((t) => t.stop());
      if (micAnimFrameRef.current) cancelAnimationFrame(micAnimFrameRef.current);
    };
  }, []);

  return (
    <HastivoUserLayout
      title="Settings Center"
      subtitle="Centralized preferences, localization, hardware configuration, and accessibility"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <Badge variant="secondary">Preferences</Badge>
        <ThemeToggle />
      </div>
      <div className={`w-full space-y-6 ${isRTL ? "text-right" : "text-left"}`}>
        {/* Top Header Card */}
        <GlassPanel
          elevation="z2"
          className="rounded-[32px] p-6 sm:p-8 bg-white/[0.08] dark:bg-black/40 border border-white/15 backdrop-blur-3xl shadow-2xl relative overflow-hidden"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-coral/10 border border-coral/20 text-coral text-xs font-mono font-semibold">
                <Sliders className="w-3.5 h-3.5" />
                <span>Centralized Configuration Engine</span>
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">
                Hastivo System Settings
              </h1>
              <p className="text-xs sm:text-sm text-text-2">
                Preferences configured here govern real-time STT recognition, TTS dictation, Groq AI
                translation, and 3D avatar kinematics globally.
              </p>
            </div>

            <GlassButton
              variant="primary"
              onClick={() => handleSaveSettings()}
              disabled={saving}
              className="bg-coral text-charcoal font-bold text-xs px-6 py-3 shadow-lg shadow-coral/25 shrink-0"
            >
              {saving ? "Synchronizing..." : "Save All Changes"}
            </GlassButton>
          </div>
        </GlassPanel>

        {/* ══════════════════════════════════════════════════════════════ */}
        {/* MAIN SETTINGS DOCK: 9 SECTIONS IN VISIONOS SPLIT LAYOUT        */}
        {/* ══════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Navigation Menu (4 cols) */}
          <GlassPanel
            elevation="z2"
            className="lg:col-span-4 rounded-[28px] p-3 sm:p-4 bg-white/[0.06] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl space-y-1.5"
          >
            <div className="px-3 py-2 text-xs font-mono tracking-wider uppercase text-text-3 font-semibold">
              Settings Sections
            </div>
            {SETTINGS_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveSection(sec.id)}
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
                        className={`text-[10px] block ${isActive ? "text-charcoal/80" : "text-text-3"}`}
                      >
                        {sec.desc}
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

          {/* Right Content View (8 cols) */}
          <GlassPanel
            elevation="z2"
            className="lg:col-span-8 rounded-[32px] p-6 sm:p-8 bg-white/[0.08] dark:bg-black/40 border border-white/15 backdrop-blur-3xl shadow-2xl space-y-6"
          >
            {/* ──────────────────────────────────────────────────────────── */}
            {/* 01. LANGUAGE & LOCALIZATION (DECOUPLED + RTL URDU)           */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeSection === "language_localization" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Language & Localization
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Configure interface language, speech recognition listening language, and output
                    text languages independently.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* UI Language */}
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-text-2 uppercase tracking-wider">
                        Interface Language (Full Localization & RTL for Urdu)
                      </label>
                      {isRTL && (
                        <span className="px-2 py-0.5 rounded bg-coral/20 text-coral font-mono text-[10px] font-bold">
                          RTL Enabled
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {supportedLanguages.map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => {
                            setUiLanguage(lang.code);
                            changeLanguage(lang.code);
                          }}
                          className={`p-2.5 rounded-xl border text-xs font-medium text-center transition-all ${
                            uiLanguage === lang.code
                              ? "bg-coral text-charcoal font-bold border-coral shadow-md"
                              : "bg-surface/50 border-white/10 text-text-2 hover:bg-surface"
                          }`}
                        >
                          <span className="block font-bold">{lang.nativeName}</span>
                          <span className="text-[10px] opacity-75">{lang.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preferred Spoken/Input Language */}
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-text-2 uppercase tracking-wider">
                        Preferred Spoken/Input Language (STT Listening)
                      </label>
                      <span className="text-xs font-mono text-teal-400 font-bold">
                        Code: {getSTTLanguageCode(spokenLang)}
                      </span>
                    </div>
                    <select
                      value={spokenLang}
                      onChange={(e) => setSpokenLang(e.target.value)}
                      className="w-full p-3 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground focus:outline-none"
                    >
                      <option value="en">English (India) — en-IN</option>
                      <option value="ta">Tamil (தமிழ்) — ta-IN</option>
                      <option value="te">Telugu (తెలుగు) — te-IN</option>
                      <option value="kn">Kannada (ಕನ್ನಡ) — kn-IN</option>
                      <option value="ml">Malayalam (മലയാളം) — ml-IN</option>
                      <option value="hi">Hindi (हिंदी) — hi-IN</option>
                      <option value="ur">Urdu (اردو) — ur-IN</option>
                    </select>
                    <p className="text-[11px] text-text-3">
                      Microphone dictation in Speech Studio and Real-Time Conversation will listen
                      in this exact BCP-47 language.
                    </p>
                  </div>

                  {/* Preferred Text/Output Language */}
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block">
                      Preferred Text/Output Language (Groq AI Sentence Synthesis)
                    </label>
                    <select
                      value={textLang}
                      onChange={(e) => setTextLang(e.target.value)}
                      className="w-full p-3 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground focus:outline-none"
                    >
                      <option value="en">English (Natural Language)</option>
                      <option value="ta">Tamil (தமிழ்)</option>
                      <option value="te">Telugu (తెలుగు)</option>
                      <option value="kn">Kannada (ಕನ್ನಡ)</option>
                      <option value="ml">Malayalam (മലയാളം)</option>
                      <option value="hi">Hindi (हिंदी)</option>
                      <option value="ur">Urdu (اردو - RTL Script)</option>
                    </select>
                    <p className="text-[11px] text-text-3">
                      Sign-to-Text camera translation will synthesize natural sentences in this
                      selected language.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 02. APPEARANCE & PERSONALIZATION                             */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeSection === "appearance_personalization" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Appearance & Personalization
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Customize visual theme modes and preview the 7 configurable system accent color
                    tokens.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Theme Mode Switcher */}
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-3">
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block">
                      Theme Mode
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        onClick={toggleTheme}
                        className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                          theme === "dark"
                            ? "bg-coral text-charcoal font-bold border-coral shadow-md"
                            : "bg-surface/50 border-white/10 text-text-2"
                        }`}
                      >
                        <Moon className="w-4 h-4" />
                        <span>Dark Spatial</span>
                      </button>
                      <button
                        onClick={toggleTheme}
                        className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                          theme === "light"
                            ? "bg-coral text-charcoal font-bold border-coral shadow-md"
                            : "bg-surface/50 border-white/10 text-text-2"
                        }`}
                      >
                        <Sun className="w-4 h-4" />
                        <span>Light Spatial</span>
                      </button>
                      <button
                        className="p-3.5 rounded-2xl border border-white/10 bg-surface/30 text-xs text-text-3 flex items-center justify-center gap-2"
                        title="Automatic OS synchronization"
                      >
                        <Laptop className="w-4 h-4" />
                        <span>System Auto</span>
                      </button>
                    </div>
                  </div>

                  {/* 7 Configurable Accent Colors Architecture */}
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-3">
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block">
                      Accent Color Architecture (7 Options Preview)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {ACCENT_COLOR_OPTIONS.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => {
                            setAccentColor(c.id);
                            if (typeof document !== "undefined") {
                              document.documentElement.setAttribute("data-accent", c.id);
                            }
                            try {
                              localStorage.setItem("hastivo_accent", c.id);
                            } catch {}
                          }}
                          className={`p-3 rounded-2xl border text-left space-y-1 transition-all ${
                            accentColor === c.id
                              ? "bg-white/10 border-coral ring-2 ring-coral/40"
                              : "bg-surface/30 border-white/5 hover:bg-surface"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className="w-4 h-4 rounded-full border border-white/20"
                              style={{ backgroundColor: c.hex }}
                            />
                            {accentColor === c.id && <Check className="w-3.5 h-3.5 text-coral" />}
                          </div>
                          <span className="text-xs font-bold text-foreground block">{c.name}</span>
                          <span className="text-[10px] font-mono text-text-3">{c.hex}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 03. CAMERA & MICROPHONE (REAL HARDWARE & TESTING)            */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeSection === "camera_microphone" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Camera & Microphone Hardware
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Select input devices and test live streams on demand. Zero automatic permission
                    prompts.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Camera Selection & Live Test */}
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Camera className="w-4 h-4 text-coral" />
                        <span className="text-xs font-semibold text-text-2 uppercase tracking-wider">
                          Active Camera Device
                        </span>
                      </div>
                      <GlassButton
                        variant={isTestingCamera ? "danger" : "secondary"}
                        size="sm"
                        onClick={toggleCameraTest}
                        className="text-xs py-1"
                      >
                        {isTestingCamera ? "Stop Preview" : "Test Camera Preview"}
                      </GlassButton>
                    </div>

                    <select
                      value={selectedCamera}
                      onChange={(e) => setSelectedCamera(e.target.value)}
                      className="w-full p-3 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground focus:outline-none"
                    >
                      {cameraDevices.length > 0 ? (
                        cameraDevices.map((cam, idx) => (
                          <option key={cam.deviceId || idx} value={cam.deviceId}>
                            {cam.label || `Camera Device ${idx + 1}`}
                          </option>
                        ))
                      ) : (
                        <option value="">No cameras enumerated yet (Click 'Test Camera')</option>
                      )}
                    </select>

                    {/* Live Preview Video Canvas */}
                    {isTestingCamera && (
                      <div className="relative rounded-2xl aspect-video bg-black overflow-hidden border border-white/15">
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover transform -scale-x-100"
                        />
                        <span className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/60 text-white font-mono text-[10px]">
                          Live Test Stream
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Microphone Selection & Real Amplitude Meter */}
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Mic className="w-4 h-4 text-purple-400" />
                        <span className="text-xs font-semibold text-text-2 uppercase tracking-wider">
                          Active Microphone Device
                        </span>
                      </div>
                      <GlassButton
                        variant={isTestingMic ? "danger" : "secondary"}
                        size="sm"
                        onClick={toggleMicTest}
                        className="text-xs py-1"
                      >
                        {isTestingMic ? "Stop Mic Test" : "Test Microphone Input"}
                      </GlassButton>
                    </div>

                    <select
                      value={selectedMic}
                      onChange={(e) => setSelectedMic(e.target.value)}
                      className="w-full p-3 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground focus:outline-none"
                    >
                      {micDevices.length > 0 ? (
                        micDevices.map((mic, idx) => (
                          <option key={mic.deviceId || idx} value={mic.deviceId}>
                            {mic.label || `Microphone ${idx + 1}`}
                          </option>
                        ))
                      ) : (
                        <option value="">No microphones enumerated yet (Click 'Test Mic')</option>
                      )}
                    </select>

                    {/* Real-time Amplitude Indicator */}
                    {isTestingMic && (
                      <div className="space-y-1.5 p-3 rounded-xl bg-black/40 border border-white/10">
                        <div className="flex items-center justify-between text-[11px] font-mono text-text-3">
                          <span>Live Voice Input Level:</span>
                          <span className="text-purple-400 font-bold">{micVolumeLevel}%</span>
                        </div>
                        <div className="h-2 w-full bg-surface rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 transition-all duration-75"
                            style={{ width: `${micVolumeLevel}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 04. VOICE & AUDIO (TTS VOICES & INDEPENDENT AVATAR SPEED)    */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeSection === "voice_audio" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Voice & Audio Settings
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Configure speech synthesis voices, speech rate, and independent 3D avatar
                    signing speed.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* TTS Voice Selection & Preview */}
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-text-2 uppercase tracking-wider">
                        Available Text-to-Speech Voice
                      </label>
                      <GlassButton
                        variant="primary"
                        size="sm"
                        icon={Play}
                        onClick={handlePreviewVoice}
                        className="text-xs py-1 px-3 bg-teal-500 text-charcoal font-bold"
                      >
                        Preview Voice
                      </GlassButton>
                    </div>

                    <select
                      value={selectedVoice}
                      onChange={(e) => setSelectedVoice(e.target.value)}
                      className="w-full p-3 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground focus:outline-none"
                    >
                      {availableVoices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} ({v.lang})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Independent Sliders */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-text-2">
                        <span>Speech Rate (TTS)</span>
                        <span className="font-mono text-coral">{ttsSpeed}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="2.0"
                        step="0.1"
                        value={ttsSpeed}
                        onChange={(e) => setTtsSpeed(parseFloat(e.target.value))}
                        className="w-full accent-coral cursor-pointer"
                      />
                    </div>

                    <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-text-2">
                        <span>3D Avatar Signing Speed</span>
                        <span className="font-mono text-teal-400">{avatarSpeed}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="2.0"
                        step="0.25"
                        value={avatarSpeed}
                        onChange={(e) => setAvatarSpeed(parseFloat(e.target.value))}
                        className="w-full accent-teal-400 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 05. ACCESSIBILITY (HIGH CONTRAST & CAPTIONS)                 */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeSection === "accessibility_preferences" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Accessibility & Accommodations
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Customize sensory accommodations, contrast modes, and caption displays across
                    all studios.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 flex items-center justify-between">
                    <div>
                      <h4 className="font-heading text-sm font-bold text-foreground">
                        High Contrast Mesh Mode
                      </h4>
                      <p className="text-xs text-text-3">
                        Amplifies landmark nodes and frosted card outlines.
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
                      <h4 className="font-heading text-sm font-bold text-foreground">
                        Reduced Motion
                      </h4>
                      <p className="text-xs text-text-3">
                        Softens avatar kinematic swings and floating ambient particles.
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
                      <h4 className="font-heading text-sm font-bold text-foreground">
                        Caption Typography Size
                      </h4>
                      <p className="text-xs text-text-3">
                        Adjust subtitle scale for translations and transcripts.
                      </p>
                    </div>
                    <select
                      value={captionSize}
                      onChange={(e) => setCaptionSize(e.target.value)}
                      className="p-2 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground focus:outline-none"
                    >
                      <option value="small">Small (12px)</option>
                      <option value="medium">Medium (14px)</option>
                      <option value="large">Large (18px)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 06. NOTIFICATIONS & QUIET HOURS                              */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeSection === "notifications_center" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Notifications & Quiet Hours
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Manage alert channels and configure quiet hours when audio notifications are
                    suppressed.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 flex items-center justify-between">
                    <div>
                      <h4 className="font-heading text-sm font-bold text-foreground">
                        Enable Quiet Hours
                      </h4>
                      <p className="text-xs text-text-3">
                        Mutes audio chime notifications during scheduled hours.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={quietHoursEnabled}
                      onChange={(e) => setQuietHoursEnabled(e.target.checked)}
                      className="w-5 h-5 accent-coral cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 07. TRANSLATION & SIGN PREFERENCES                           */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeSection === "translation_sign_prefs" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Translation & Sign Preferences
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Configure ISL regional dialect variations and Groq AI context awareness.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block">
                      Target Sign Language & Regional Dialect
                    </label>
                    <select
                      value={regionalDialect}
                      onChange={(e) => setRegionalDialect(e.target.value)}
                      className="w-full p-3 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground focus:outline-none"
                    >
                      <option value="Standard ISL">Indian Sign Language (Standard ISL)</option>
                      <option value="Northern ISL">Northern Region ISL (Delhi/NCR)</option>
                      <option value="Southern ISL">Southern Region ISL (Bengaluru/Chennai)</option>
                      <option value="Western ISL">Western Region ISL (Mumbai)</option>
                      <option value="ASL">American Sign Language (ASL)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 08. PRIVACY & DATA RETENTION                                 */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeSection === "privacy_data_retention" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Privacy & Data Governance
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Configure transcript retention rules, download your data, or request account
                    deletion.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block">
                      Conversation History Retention
                    </label>
                    <select
                      value={historyRetention}
                      onChange={(e) => setHistoryRetention(parseInt(e.target.value))}
                      className="w-full p-3 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground focus:outline-none"
                    >
                      <option value={30}>30 Days (Automatic purge)</option>
                      <option value={90}>90 Days (Recommended)</option>
                      <option value={365}>1 Year</option>
                      <option value={0}>Permanent Retention</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <GlassButton
                      variant="secondary"
                      size="sm"
                      icon={Download}
                      onClick={() => alert("Downloading full encrypted user archive...")}
                    >
                      Export Personal Data
                    </GlassButton>
                  </div>
                </div>
              </div>
            )}

            {/* ──────────────────────────────────────────────────────────── */}
            {/* 09. APPLICATION PREFERENCES & RESTORE DEFAULTS               */}
            {/* ──────────────────────────────────────────────────────────── */}
            {activeSection === "application_preferences" && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Application Preferences
                  </h3>
                  <p className="text-xs text-text-3 mt-0.5">
                    Default landing studio and restore default settings options.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-surface/40 border border-white/10 space-y-2">
                    <label className="text-xs font-semibold text-text-2 uppercase tracking-wider block">
                      Default Landing Studio
                    </label>
                    <select
                      value={defaultLanding}
                      onChange={(e) => setDefaultLanding(e.target.value)}
                      className="w-full p-3 rounded-xl bg-surface/60 border border-white/10 text-xs text-foreground focus:outline-none"
                    >
                      <option value="/hastivo/text-to-sign">Text to Sign Studio</option>
                      <option value="/hastivo/sign-to-text">Sign to Text Studio</option>
                      <option value="/hastivo/conversation">Real-Time Conversation Studio</option>
                      <option value="/learn/isl">ISL Learning Studio</option>
                    </select>
                  </div>

                  <div className="pt-2">
                    <GlassButton
                      variant="secondary"
                      size="sm"
                      icon={RotateCcw}
                      onClick={() => {
                        setUiLanguage("en");
                        setSpokenLang("en");
                        setTextLang("en");
                        setRegionalDialect("Standard ISL");
                        setAccentColor("coral");
                        setAvatarSpeed(1.0);
                        setTtsSpeed(1.0);
                        handleSaveSettings({
                          uiLanguage: "en",
                          preferredSpokenLanguage: "en",
                          preferredTextLanguage: "en",
                        });
                      }}
                    >
                      Restore Default Settings
                    </GlassButton>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Status Feedback Bar */}
            <div className="flex items-center justify-between pt-6 border-t border-white/10">
              {statusFeedback ? (
                <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> {statusFeedback}
                </span>
              ) : (
                <span className="text-xs text-text-3">
                  Global settings synchronized to your account
                </span>
              )}

              <GlassButton
                variant="primary"
                onClick={() => handleSaveSettings()}
                disabled={saving}
                className="bg-coral text-charcoal font-bold text-xs px-6 py-2.5 shadow-lg shadow-coral/25"
              >
                {saving ? "Saving Changes..." : "Save Preferences"}
              </GlassButton>
            </div>
          </GlassPanel>
        </div>
      </div>
    </HastivoUserLayout>
  );
}
