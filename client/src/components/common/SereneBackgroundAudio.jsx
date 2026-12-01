import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Music } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * High quality serene ambient background audio.
 * Uses local fast-loading MP3 with reliable CDN fallback.
 */
const SERENE_AUDIO_SOURCES = [
  "/ambient-background.mp3",
  "https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3",
  "https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/race1.ogg",
];

export function SereneBackgroundAudio() {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.45); // Audible serene volume (45%)
  const [showControl, setShowControl] = useState(false);

  useEffect(() => {
    // Persistent audio element initialized lazily on user interaction or idle
    const audio = new Audio();
    audio.loop = true;
    audio.volume = 0.45; // Clearly audible ambient volume
    audio.preload = "none";
    audioRef.current = audio;

    let sourceIndex = 0;
    audio.onerror = () => {
      sourceIndex++;
      if (sourceIndex < SERENE_AUDIO_SOURCES.length) {
        audio.src = SERENE_AUDIO_SOURCES[sourceIndex];
        audio.load();
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    };

    // Attempt audio playback after user interaction or window focus to prevent network blocking during initial render
    const startAudio = () => {
      if (!audio.src) {
        audio.src = SERENE_AUDIO_SOURCES[0];
      }
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {});
    };

    // Start on first user interaction without blocking page load
    const timer = setTimeout(() => {
      startAudio();
    }, 2000);

    const onUserInteraction = () => {
      if (audio.paused) {
        startAudio();
      }
    };

    window.addEventListener("pointerdown", onUserInteraction, { once: true });
    window.addEventListener("keydown", onUserInteraction, { once: true });
    window.addEventListener("scroll", onUserInteraction, { once: true });
    window.addEventListener("click", onUserInteraction, { once: true });

    return () => {
      window.removeEventListener("pointerdown", onUserInteraction);
      window.removeEventListener("keydown", onUserInteraction);
      window.removeEventListener("scroll", onUserInteraction);
      window.removeEventListener("click", onUserInteraction);
      audio.pause();
      audio.src = "";
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    const nextMute = !isMuted;
    audioRef.current.muted = nextMute;
    setIsMuted(nextMute);
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
      if (val === 0) {
        audioRef.current.muted = true;
        setIsMuted(true);
      } else if (isMuted) {
        audioRef.current.muted = false;
        setIsMuted(false);
      }
    }
  };

  return (
    <div
      className="fixed bottom-6 left-6 z-50 flex items-center gap-2 group select-none"
      onMouseEnter={() => setShowControl(true)}
      onMouseLeave={() => setShowControl(false)}
    >
      {/* Floating Spatial Frosted Glass Audio Pill with Visualizer */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-black/50 dark:bg-black/70 backdrop-blur-2xl border border-white/15 text-white/90 shadow-2xl hover:border-coral/40 transition-all cursor-pointer"
      >
        <button
          onClick={togglePlay}
          className="flex items-center gap-2.5 text-xs font-sans font-medium focus:outline-none"
          title={isPlaying ? "Pause Serene Background Audio" : "Play Serene Background Audio"}
        >
          <div className="relative w-4 h-4 flex items-center justify-center">
            {isPlaying && !isMuted ? (
              /* Animated 3-bar sound wave visualizer */
              <div className="flex items-end gap-0.5 h-3.5 w-3.5">
                <motion.span
                  animate={{ height: ["30%", "100%", "45%"] }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
                  className="w-1 rounded-full bg-coral"
                />
                <motion.span
                  animate={{ height: ["70%", "30%", "90%"] }}
                  transition={{ duration: 0.7, repeat: Infinity, ease: "easeInOut", delay: 0.15 }}
                  className="w-1 rounded-full bg-yellow"
                />
                <motion.span
                  animate={{ height: ["40%", "90%", "30%"] }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
                  className="w-1 rounded-full bg-blue"
                />
              </div>
            ) : (
              <Music className="w-3.5 h-3.5 text-text-3" />
            )}
          </div>
          <span className="text-xs font-sans tracking-wide text-white/90">
            {isPlaying ? (isMuted ? "Audio Muted" : "Serene Ambience") : "Ambience Paused"}
          </span>
        </button>

        <button
          onClick={toggleMute}
          className="p-1 rounded-full text-white/60 hover:text-white transition-colors"
          title={isMuted ? "Unmute Audio" : "Mute Audio"}
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5 text-rose-400" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" />
          )}
        </button>

        {/* Expandable Volume Slider on Hover */}
        <AnimatePresence>
          {showControl && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 68, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="overflow-hidden flex items-center pl-1"
            >
              <input
                type="range"
                min="0"
                max="1.0"
                step="0.02"
                value={volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-coral"
                title={`Volume: ${Math.round(volume * 100)}%`}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
export default SereneBackgroundAudio;
