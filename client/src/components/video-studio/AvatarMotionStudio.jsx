import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  UserCheck,
  Split,
  Eye,
  Sliders,
} from "lucide-react";
import { GlassPanel } from "@/components/glass/GlassPanel";
import { GlassButton } from "@/components/glass/GlassControls";
import AvatarScene from "@/components/three/AvatarScene";

export function AvatarMotionStudio({ activeJob, onSeekTime }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSignIndex, setCurrentSignIndex] = useState(0);
  const [activeToken, setActiveToken] = useState("");
  const [tokenProgress, setTokenProgress] = useState(0);
  const [modelType, setModelType] = useState("mpfb-cc0"); // "mpfb-cc0" | "x-bot" | "y-bot" | "default"
  const [splitView, setSplitView] = useState(true);

  const videoRef = useRef(null);
  const avatarPlayIntervalRef = useRef(null);

  const glosses = activeJob?.glossSequence || [];
  const videoUrl = activeJob?.videoUrl || activeJob?.result?.videoUrl;

  useEffect(() => {
    if (glosses.length > 0 && !activeToken) {
      setActiveToken(glosses[0].gloss);
    }
  }, [glosses]);

  // Handle Play/Pause
  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (avatarPlayIntervalRef.current) clearInterval(avatarPlayIntervalRef.current);
      if (videoRef.current) videoRef.current.pause();
    } else {
      setIsPlaying(true);
      if (videoRef.current) videoRef.current.play().catch(() => {});
      startAvatarSequence();
    }
  };

  const startAvatarSequence = () => {
    if (glosses.length === 0) return;
    if (avatarPlayIntervalRef.current) clearInterval(avatarPlayIntervalRef.current);

    const stepDuration = 1600; // 1.6s per token
    const startTime = Date.now();

    avatarPlayIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const totalElapsedInStep = elapsed % stepDuration;
      const currentStep = Math.floor(elapsed / stepDuration);

      if (currentStep >= glosses.length) {
        clearInterval(avatarPlayIntervalRef.current);
        setIsPlaying(false);
        setTokenProgress(1);
        return;
      }

      setCurrentSignIndex(currentStep);
      setActiveToken(glosses[currentStep].gloss);
      setTokenProgress(totalElapsedInStep / stepDuration);
    }, 40);
  };

  useEffect(() => {
    return () => {
      if (avatarPlayIntervalRef.current) clearInterval(avatarPlayIntervalRef.current);
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Split: Side-by-Side Video & Kinematic 3D Avatar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side (Original Video or Hidden if Full Avatar View) */}
        {splitView && (
          <GlassPanel
            elevation="z2"
            className="lg:col-span-6 rounded-[32px] p-6 space-y-4 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-lg font-bold text-foreground">
                Original Sign Video
              </h3>
              <span className="text-xs text-text-3 font-mono">Stream Source</span>
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-charcoal aspect-square border border-white/10 shadow-inner flex items-center justify-center">
              {videoUrl ? (
                <video
                  ref={videoRef}
                  src={videoUrl}
                  className="w-full h-full object-contain"
                  controls={false}
                  muted
                />
              ) : (
                <div className="text-xs text-text-3 p-4">Video stream unavailable.</div>
              )}
            </div>

            <div className="text-center text-xs text-text-3">
              Original gesture timing: {glosses[currentSignIndex]?.startTime || 0}s –{" "}
              {glosses[currentSignIndex]?.endTime || 0}s
            </div>
          </GlassPanel>
        )}

        {/* Right Side: 3D Kinematic ISL Avatar Viewport */}
        <GlassPanel
          elevation="z2"
          className={`${splitView ? "lg:col-span-6" : "lg:col-span-12"} rounded-[32px] p-6 space-y-4 bg-white/[0.08] dark:bg-black/35 border border-white/15 backdrop-blur-3xl shadow-xl flex flex-col justify-between`}
        >
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-coral" />
                <h3 className="font-heading text-lg font-bold text-foreground">
                  Kinematic 3D ISL Avatar Rig
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={modelType}
                  onChange={(e) => setModelType(e.target.value)}
                  className="rounded-xl bg-surface/70 border border-white/10 px-2.5 py-1 text-xs text-foreground outline-none font-medium"
                >
                  <option value="x-bot">X-Bot (Female Rig)</option>
                  <option value="y-bot">Y-Bot (Male Rig)</option>
                  <option value="default">Procedural Rig</option>
                </select>

                <button
                  onClick={() => setSplitView(!splitView)}
                  className={`p-1.5 rounded-xl border text-xs transition-colors ${
                    splitView
                      ? "bg-surface border-white/10 text-text-2"
                      : "bg-coral text-charcoal border-coral font-bold"
                  }`}
                  title="Toggle Split Comparison View"
                >
                  <Split className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 3D Canvas Viewport */}
            <div className="relative rounded-2xl aspect-square bg-gradient-to-b from-charcoal/80 to-charcoal border border-white/10 overflow-hidden shadow-2xl flex items-center justify-center">
              <AvatarScene
                modelType={modelType}
                activeToken={activeToken}
                tokenProgress={tokenProgress}
                cameraPreset="bust"
              />

              {/* Active Token Floating Badge */}
              <div className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-xs text-coral font-bold font-mono">
                SIGN: {activeToken || "IDLE"}
              </div>

              <div className="absolute top-3 right-3 px-2.5 py-1 rounded-xl bg-black/50 backdrop-blur-md border border-white/10 text-white font-mono text-[10px]">
                Mixamo PBR Rig
              </div>
            </div>
          </div>

          {/* Avatar Playback Controls */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GlassButton
                variant="primary"
                size="sm"
                icon={isPlaying ? Pause : Play}
                onClick={togglePlay}
                className="bg-coral text-charcoal font-bold text-xs px-5 shadow-lg shadow-coral/25"
              >
                {isPlaying ? "Pause Avatar" : "Play Sign Sequence"}
              </GlassButton>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (currentSignIndex > 0) {
                    const prevIdx = currentSignIndex - 1;
                    setCurrentSignIndex(prevIdx);
                    setActiveToken(glosses[prevIdx]?.gloss || "");
                  }
                }}
                disabled={currentSignIndex === 0}
                className="p-2 rounded-xl bg-surface/50 border border-white/10 text-text-2 hover:text-foreground disabled:opacity-40 transition-colors"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <span className="text-xs font-mono text-text-3 px-2">
                {currentSignIndex + 1} / {Math.max(1, glosses.length)}
              </span>

              <button
                onClick={() => {
                  if (currentSignIndex < glosses.length - 1) {
                    const nextIdx = currentSignIndex + 1;
                    setCurrentSignIndex(nextIdx);
                    setActiveToken(glosses[nextIdx]?.gloss || "");
                  }
                }}
                disabled={currentSignIndex >= glosses.length - 1}
                className="p-2 rounded-xl bg-surface/50 border border-white/10 text-text-2 hover:text-foreground disabled:opacity-40 transition-colors"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

export default AvatarMotionStudio;
