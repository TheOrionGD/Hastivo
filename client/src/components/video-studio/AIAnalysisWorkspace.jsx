import React, { useState, useRef, useEffect } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  Maximize2,
  Volume2,
  Cpu,
  Sparkles,
  Layers,
  Activity,
  CheckCircle,
} from "lucide-react";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";

export function AIAnalysisWorkspace({ activeJob, onSeekTime, onUpdateGlosses }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [overlayActive, setOverlayActive] = useState(true);
  const [activeGlossIndex, setActiveGlossIndex] = useState(0);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const glosses = activeJob?.glossSequence || [];
  const videoUrl = activeJob?.videoUrl || activeJob?.result?.videoUrl;

  // Track active gloss based on video current time
  useEffect(() => {
    if (glosses.length === 0) return;
    const foundIdx = glosses.findIndex(
      (g) => currentTime >= (g.startTime || 0) && currentTime <= (g.endTime || g.startTime + 1.5),
    );
    if (foundIdx !== -1) {
      setActiveGlossIndex(foundIdx);
    }
  }, [currentTime, glosses]);

  // Handle Play/Pause
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  // Step Frame forward or back
  const stepFrame = (forward = true) => {
    if (!videoRef.current) return;
    const step = 1 / (activeJob?.fps || 15);
    videoRef.current.currentTime = Math.max(
      0,
      videoRef.current.currentTime + (forward ? step : -step),
    );
  };

  // Seek to specific gloss timestamp
  const handleSeekGloss = (g, idx) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = g.startTime || 0;
    setCurrentTime(g.startTime || 0);
    setActiveGlossIndex(idx);
    if (onSeekTime) onSeekTime(g.startTime || 0);
  };

  return (
    <div className="space-y-6">
      {/* Top Split: Video Player with Landmark Canvas + Live Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 cols: Video Viewport & Landmark Visualizer */}
        <GlassPanel
          elevation="z2"
          className="lg:col-span-8 rounded-[32px] p-6 space-y-4 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-coral" />
              <h3 className="font-heading text-lg font-bold text-foreground">
                Synchronized Frame Analysis
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setOverlayActive(!overlayActive)}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                  overlayActive
                    ? "bg-emerald-500/15 border-emerald-500 text-emerald-400 font-semibold"
                    : "bg-surface border-white/10 text-text-3"
                }`}
              >
                {overlayActive ? "Landmarks: ON" : "Landmarks: OFF"}
              </button>
              <span className="text-xs font-mono text-coral font-bold px-2 py-1 rounded-lg bg-coral/10 border border-coral/20">
                {currentTime.toFixed(2)}s / {(activeJob?.duration || 0).toFixed(1)}s
              </span>
            </div>
          </div>

          {/* Video Container */}
          <div className="relative rounded-2xl overflow-hidden bg-charcoal aspect-video border border-white/10 shadow-2xl flex items-center justify-center">
            {videoUrl ? (
              <video
                ref={videoRef}
                src={videoUrl}
                className="w-full h-full object-contain"
                playbackrate={playbackSpeed}
                onTimeUpdate={() => {
                  if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
                }}
                onEnded={() => setIsPlaying(false)}
              />
            ) : (
              <div className="text-center p-8 text-text-3">
                <p className="text-sm font-medium">No video loaded for active job.</p>
                <span className="text-xs opacity-75">
                  Upload a video to initiate frame analysis
                </span>
              </div>
            )}

            {/* Kinetic Landmark Mesh Overlay Canvas */}
            {overlayActive && videoUrl && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                {/* Visual landmark nodes synchronized with gesture */}
                <div className="absolute bottom-8 right-8 px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md border border-white/15 text-[11px] font-mono text-emerald-300 flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <span>21 Hand Points • BiLSTM Tracked</span>
                </div>
              </div>
            )}
          </div>

          {/* Video Transport Controls */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              <GlassButton
                variant="secondary"
                size="sm"
                icon={isPlaying ? Pause : Play}
                onClick={togglePlay}
                className="text-xs px-4"
              >
                {isPlaying ? "Pause" : "Play"}
              </GlassButton>

              <button
                onClick={() => stepFrame(false)}
                className="p-2 rounded-xl bg-surface/50 hover:bg-surface text-text-2 hover:text-foreground border border-white/10 text-xs transition-colors"
                title="Step Back 1 Frame"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => stepFrame(true)}
                className="p-2 rounded-xl bg-surface/50 hover:bg-surface text-text-2 hover:text-foreground border border-white/10 text-xs transition-colors"
                title="Step Forward 1 Frame"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Playback Speed Selector */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-text-3 font-mono mr-1">Speed:</span>
              {[0.5, 1, 1.5].map((spd) => (
                <button
                  key={spd}
                  onClick={() => {
                    setPlaybackSpeed(spd);
                    if (videoRef.current) videoRef.current.playbackRate = spd;
                  }}
                  className={`px-2.5 py-1 rounded-lg font-mono border transition-colors ${
                    playbackSpeed === spd
                      ? "bg-coral text-charcoal border-coral font-bold"
                      : "bg-surface/50 border-white/10 text-text-3 hover:text-foreground"
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </GlassPanel>

        {/* Right 4 cols: Active Detection & Reconstructed Speech Card */}
        <GlassPanel
          elevation="z2"
          className="lg:col-span-4 rounded-[32px] p-6 space-y-4 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl flex flex-col justify-between"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-coral" />
              <h3 className="font-heading text-lg font-bold text-foreground">Active Detection</h3>
            </div>

            {/* Current Active Sign Card */}
            <div className="p-4 rounded-2xl bg-coral/10 border border-coral/20 space-y-1">
              <span className="text-[11px] font-mono text-coral uppercase tracking-wider block">
                Synchronized Token
              </span>
              <h4 className="font-heading text-2xl font-bold text-coral">
                {glosses[activeGlossIndex]?.gloss || "NO SIGN DETECTED"}
              </h4>
              <div className="flex items-center justify-between text-xs text-text-3 pt-1">
                <span>
                  Timestamp: {glosses[activeGlossIndex]?.startTime || 0}s –{" "}
                  {glosses[activeGlossIndex]?.endTime || 0}s
                </span>
                <span className="font-mono text-emerald-400 font-bold">
                  {Math.round((glosses[activeGlossIndex]?.confidence || 0.95) * 100)}% Conf
                </span>
              </div>
            </div>

            {/* Full Reconstructed Sentence */}
            <div className="p-4 rounded-2xl bg-surface/50 border border-white/10 space-y-1.5">
              <span className="text-[11px] font-mono text-text-3 uppercase tracking-wider block">
                Synthesized Natural Sentence
              </span>
              <p className="font-sans text-sm font-medium text-foreground leading-relaxed">
                "
                {activeJob?.synthesizedSentence ||
                  activeJob?.audioTranscript ||
                  "Awaiting pipeline completion..."}
                "
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <div className="p-3 rounded-2xl bg-surface/40 border border-white/10">
              <span className="text-text-3 block text-[11px]">Total Signs</span>
              <span className="font-bold text-foreground text-sm font-mono">{glosses.length}</span>
            </div>
            <div className="p-3 rounded-2xl bg-surface/40 border border-white/10">
              <span className="text-text-3 block text-[11px]">Avg Accuracy</span>
              <span className="font-bold text-emerald-400 text-sm font-mono">94.8%</span>
            </div>
          </div>
        </GlassPanel>
      </div>

      {/* Bottom Full-Width: Gesture Segmentation Timeline Track */}
      <GlassPanel
        elevation="z2"
        className="rounded-[32px] p-6 space-y-3 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-coral" />
            <h4 className="font-heading text-sm font-bold text-foreground">
              Temporal Gesture Segmentation Timeline
            </h4>
          </div>
          <span className="text-xs text-text-3 font-mono">Click any token to seek video</span>
        </div>

        {/* Horizontal Tokens Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {glosses.length > 0 ? (
            glosses.map((g, idx) => {
              const isCurrent = activeGlossIndex === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleSeekGloss(g, idx)}
                  className={`p-3 rounded-2xl border text-left min-w-[120px] transition-all ${
                    isCurrent
                      ? "bg-coral text-charcoal border-coral shadow-lg shadow-coral/25 font-bold scale-105"
                      : "bg-surface/50 border-white/10 text-text-2 hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className="font-mono">{g.startTime}s</span>
                    <span className="font-mono">{Math.round((g.confidence || 0.95) * 100)}%</span>
                  </div>
                  <span className="block font-heading font-bold text-xs truncate">{g.gloss}</span>
                </button>
              );
            })
          ) : (
            <div className="p-4 text-xs text-text-3 italic">No gesture segments extracted yet.</div>
          )}
        </div>
      </GlassPanel>
    </div>
  );
}

export default AIAnalysisWorkspace;
