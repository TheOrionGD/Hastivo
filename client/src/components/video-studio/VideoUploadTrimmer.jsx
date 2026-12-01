import React, { useState, useRef } from "react";
import {
  UploadCloud,
  FileVideo,
  Scissors,
  Sliders,
  Volume2,
  VolumeX,
  Play,
  Pause,
  AlertCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";
import AnimatedFileUpload from "@/components/ui/smoothui/animated-file-upload";

export function VideoUploadTrimmer({
  onStartPipeline,
  isProcessing,
  uploadProgress,
  currentStage,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState(null);
  const [videoMeta, setVideoMeta] = useState(null);
  const [mode, setMode] = useState("sign-to-text"); // "sign-to-text" | "audio-to-sign"
  const [targetFps, setTargetFps] = useState(15);
  const [targetLanguage, setTargetLanguage] = useState("en");
  const [trimRange, setTrimRange] = useState({ start: 0, end: 0 });
  const [isPlaying, setIsPlaying] = useState(false);

  const videoRef = useRef(null);

  const handleFileSelection = (file) => {
    if (!file) return;
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setVideoPreviewUrl(url);

    const tempVideo = document.createElement("video");
    tempVideo.src = url;
    tempVideo.onloadedmetadata = () => {
      const dur = Math.round(tempVideo.duration * 10) / 10;
      const width = tempVideo.videoWidth || 1280;
      const height = tempVideo.videoHeight || 720;
      const orientation = width >= height ? "landscape" : "portrait";

      setVideoMeta({
        name: file.name,
        duration: dur,
        width,
        height,
        orientation,
        sizeMb: Math.round((file.size / (1024 * 1024)) * 10) / 10,
        hasAudio: true, // Detection flag
      });
      setTrimRange({ start: 0, end: dur });
    };
  };

  const handleStart = () => {
    if (!selectedFile) return;
    const reader = new FileReader();
    reader.onload = () => {
      onStartPipeline({
        file: selectedFile,
        videoBase64: reader.result,
        filename: selectedFile.name,
        mode,
        targetFps,
        targetLanguage,
        duration: videoMeta?.duration || 0,
        resolution: { width: videoMeta?.width || 1280, height: videoMeta?.height || 720 },
        hasAudio: videoMeta?.hasAudio || false,
        orientation: videoMeta?.orientation || "landscape",
        trimStart: trimRange.start,
        trimEnd: trimRange.end,
      });
    };
    reader.readAsDataURL(selectedFile);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left 6 cols: Upload & Trimmer Video Player */}
      <GlassPanel
        elevation="z2"
        className="lg:col-span-7 rounded-[32px] p-6 space-y-5 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UploadCloud className="w-5 h-5 text-coral" />
            <h3 className="font-heading text-lg font-bold text-foreground">
              Video Intake & Segment Trimmer
            </h3>
          </div>
          {videoMeta && (
            <span className="text-xs font-mono text-emerald-400 font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              {videoMeta.orientation} • {videoMeta.width}x{videoMeta.height}
            </span>
          )}
        </div>

        {!videoPreviewUrl ? (
          <div className="py-4">
            <AnimatedFileUpload
              accept="video/mp4,video/webm,video/quicktime"
              maxSize={100 * 1024 * 1024}
              onFilesSelected={(files) => {
                if (files?.[0]) handleFileSelection(files[0]);
              }}
            />
            <div className="flex items-center justify-between text-xs text-text-3 mt-3 px-2">
              <span>Supported formats: MP4, WebM, MOV</span>
              <span>Max size: 100MB</span>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative rounded-2xl overflow-hidden bg-charcoal aspect-video border border-white/10 shadow-inner">
              <video
                ref={videoRef}
                src={videoPreviewUrl}
                className="w-full h-full object-contain"
                controls
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
            </div>

            {/* Trimmer Controls */}
            {videoMeta && (
              <div className="p-4 rounded-2xl bg-surface/50 border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-coral font-semibold">
                    <Scissors className="w-4 h-4" />
                    <span>
                      Segment Trimmer: {trimRange.start}s – {trimRange.end}s
                    </span>
                  </div>
                  <span className="text-text-3 font-mono">
                    Total: {videoMeta.duration}s ({videoMeta.sizeMb} MB)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] text-text-3 block mb-1">Start Time (sec)</label>
                    <input
                      type="number"
                      min="0"
                      max={trimRange.end}
                      step="0.5"
                      value={trimRange.start}
                      onChange={(e) =>
                        setTrimRange((prev) => ({
                          ...prev,
                          start: Math.max(0, parseFloat(e.target.value) || 0),
                        }))
                      }
                      className="w-full rounded-xl bg-surface/80 border border-white/10 px-3 py-1.5 text-xs text-foreground outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-text-3 block mb-1">End Time (sec)</label>
                    <input
                      type="number"
                      min={trimRange.start}
                      max={videoMeta.duration}
                      step="0.5"
                      value={trimRange.end}
                      onChange={(e) =>
                        setTrimRange((prev) => ({
                          ...prev,
                          end: Math.min(
                            videoMeta.duration,
                            parseFloat(e.target.value) || videoMeta.duration,
                          ),
                        }))
                      }
                      className="w-full rounded-xl bg-surface/80 border border-white/10 px-3 py-1.5 text-xs text-foreground outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      setVideoPreviewUrl(null);
                      setVideoMeta(null);
                    }}
                    className="text-xs text-coral hover:underline"
                  >
                    Replace Video File
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </GlassPanel>

      {/* Right 5 cols: Configuration & Pipeline Trigger */}
      <GlassPanel
        elevation="z2"
        className="lg:col-span-5 rounded-[32px] p-6 space-y-5 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl flex flex-col justify-between"
      >
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-coral" />
            <h3 className="font-heading text-lg font-bold text-foreground">
              Conversion Configuration
            </h3>
          </div>

          {/* Mode Selector */}
          <div>
            <label className="text-xs font-semibold text-text-3 uppercase tracking-wider block mb-2">
              Pipeline Mode
            </label>
            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => setMode("sign-to-text")}
                className={`p-3.5 rounded-2xl border text-left text-xs transition-all ${
                  mode === "sign-to-text"
                    ? "bg-coral/15 border-coral text-foreground shadow-md font-semibold"
                    : "bg-surface/40 border-white/10 text-text-2 hover:border-white/20"
                }`}
              >
                <span className="font-bold text-coral block text-sm mb-0.5">
                  Sign-to-Speech (ISL Video)
                </span>
                Extracts 21 3D hand landmarks, temporal BiLSTM signs, and context-aware sentence
                voice.
              </button>

              <button
                type="button"
                onClick={() => setMode("audio-to-sign")}
                className={`p-3.5 rounded-2xl border text-left text-xs transition-all ${
                  mode === "audio-to-sign"
                    ? "bg-indigo-500/15 border-indigo-500 text-foreground shadow-md font-semibold"
                    : "bg-surface/40 border-white/10 text-text-2 hover:border-white/20"
                }`}
              >
                <span className="font-bold text-indigo-400 block text-sm mb-0.5">
                  Speech-to-Sign (Audio / OCR)
                </span>
                Transcribes spoken audio + text overlays, reconciles transcripts, and renders 3D
                avatar gestures.
              </button>
            </div>
          </div>

          {/* Extraction FPS */}
          <div>
            <div className="flex items-center justify-between mb-1.5 text-xs">
              <span className="font-semibold text-text-3 uppercase tracking-wider">
                Extraction Rate
              </span>
              <span className="font-mono text-coral font-bold">{targetFps} FPS</span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[5, 10, 15, 24, 30].map((fps) => (
                <button
                  key={fps}
                  type="button"
                  onClick={() => setTargetFps(fps)}
                  className={`py-1.5 rounded-xl text-xs font-mono font-medium border transition-colors ${
                    targetFps === fps
                      ? "bg-coral text-charcoal border-coral font-bold shadow-md shadow-coral/20"
                      : "bg-surface/40 border-white/10 text-text-2 hover:bg-surface"
                  }`}
                >
                  {fps}
                </button>
              ))}
            </div>
          </div>

          {/* Target Language Output */}
          <div>
            <label className="text-xs font-semibold text-text-3 uppercase tracking-wider block mb-1.5">
              Target Output Language
            </label>
            <select
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
              className="w-full rounded-xl bg-surface/70 border border-white/10 px-3 py-2 text-xs text-foreground outline-none font-medium"
            >
              <option value="en">English (India - en-IN)</option>
              <option value="hi">Hindi (हिन्दी - hi-IN)</option>
              <option value="te">Telugu (తెలుగు - te-IN)</option>
              <option value="ta">Tamil (தமிழ் - ta-IN)</option>
            </select>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          {isProcessing && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-coral animate-pulse">{currentStage || "Processing..."}</span>
                <span className="text-foreground font-bold">{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface border border-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-coral to-indigo-500 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <GlassButton
            variant="primary"
            className="w-full bg-coral text-charcoal font-bold text-sm py-3 shadow-xl shadow-coral/25"
            disabled={!selectedFile || isProcessing}
            loading={isProcessing}
            onClick={handleStart}
          >
            {isProcessing ? "Executing Video Pipeline..." : "Start Video Intelligence Pipeline"}
          </GlassButton>
        </div>
      </GlassPanel>
    </div>
  );
}

export default VideoUploadTrimmer;
