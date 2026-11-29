import React, { useState } from "react";
import {
  Download,
  FileText,
  FileCode,
  Volume2,
  Share2,
  CheckCircle,
  Sparkles,
} from "lucide-react";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";
import { useLanguage } from "@/hooks/useLanguage";

export function ExportCenter({ activeJob }) {
  const { ttsLanguageCode, meta } = useLanguage();
  const [downloadingFormat, setDownloadingFormat] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const sentence = activeJob?.synthesizedSentence || activeJob?.audioTranscript || "Hastivo Indian Sign Language Translation";

  const handleDownload = async (format) => {
    if (!activeJob?.jobId) return;
    setDownloadingFormat(format);
    try {
      const res = await fetch(`/api/v1/video/jobs/${activeJob.jobId}/export/${format}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${activeJob.filename || "translation"}.${format}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    } catch (e) {
      console.warn("Export download error:", e);
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleSpeakAloud = () => {
    if (!sentence || typeof window === "undefined" || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(sentence);
      utter.lang = ttsLanguageCode || (meta?.code ? `${meta.code}-IN` : "en-IN");
      utter.onstart = () => setIsSpeaking(true);
      utter.onend = () => setIsSpeaking(false);
      utter.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utter);
    } catch {}
  };

  const exportFormats = [
    {
      format: "srt",
      label: "SubRip Subtitles (.srt)",
      desc: "Standard timestamped subtitle track compatible with media players and YouTube.",
      icon: FileText,
      color: "text-coral",
    },
    {
      format: "vtt",
      label: "WebVTT Captions (.vtt)",
      desc: "Web Video Text Tracks format for modern HTML5 video players and LMS systems.",
      icon: FileCode,
      color: "text-indigo-400",
    },
    {
      format: "txt",
      label: "Plaintext Intelligence Report (.txt)",
      desc: "Complete readable breakdown including metadata, timestamps, and confidence ratings.",
      icon: FileText,
      color: "text-emerald-400",
    },
    {
      format: "json",
      label: "Raw Analysis Data (.json)",
      desc: "Complete computer vision telemetry payload for integration and archiving.",
      icon: FileCode,
      color: "text-amber-400",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left 7 cols: Export Format Cards */}
      <GlassPanel elevation="z2" className="lg:col-span-7 rounded-[32px] p-6 space-y-5 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl">
        <div className="flex items-center gap-2">
          <Download className="w-5 h-5 text-coral" />
          <h3 className="font-heading text-lg font-bold text-foreground">
            Export Translations & Subtitles
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {exportFormats.map((item) => {
            const Icon = item.icon;
            const isDownloading = downloadingFormat === item.format;
            return (
              <div
                key={item.format}
                className="p-4 rounded-2xl bg-surface/50 border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Icon className={`w-4 h-4 ${item.color}`} />
                    <h4 className="font-heading font-bold text-sm text-foreground">
                      {item.label}
                    </h4>
                  </div>
                  <p className="text-xs text-text-3 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <GlassButton
                  variant="secondary"
                  size="sm"
                  loading={isDownloading}
                  onClick={() => handleDownload(item.format)}
                  disabled={!activeJob}
                  className="w-full text-xs font-semibold py-2"
                >
                  {isDownloading ? "Generating..." : `Download .${item.format}`}
                </GlassButton>
              </div>
            );
          })}
        </div>
      </GlassPanel>

      {/* Right 5 cols: Audio Synthesis & Intelligence Summary */}
      <GlassPanel elevation="z2" className="lg:col-span-5 rounded-[32px] p-6 space-y-5 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-coral" />
            <h3 className="font-heading text-lg font-bold text-foreground">
              Speech Synthesis
            </h3>
          </div>

          <div className="p-4 rounded-2xl bg-surface/50 border border-white/10 space-y-2">
            <span className="text-[11px] font-mono text-text-3 uppercase tracking-wider block">
              Spoken Voice Output
            </span>
            <p className="font-sans text-sm text-foreground font-medium italic">
              "{sentence}"
            </p>
          </div>

          <GlassButton
            variant="primary"
            icon={Volume2}
            onClick={handleSpeakAloud}
            disabled={!sentence}
            className="w-full bg-coral text-charcoal font-bold text-xs py-2.5 shadow-lg shadow-coral/25"
          >
            {isSpeaking ? "Speaking Sentence..." : "Play Voice Synthesizer"}
          </GlassButton>
        </div>

        <div className="p-4 rounded-2xl bg-surface/30 border border-white/5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-text-3">Active Job:</span>
            <span className="font-mono text-foreground font-bold">{activeJob?.jobId || "None"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-text-3">Tokens Exported:</span>
            <span className="font-mono text-emerald-400 font-bold">{activeJob?.glossSequence?.length || 0} ISL Glosses</span>
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}

export default ExportCenter;
