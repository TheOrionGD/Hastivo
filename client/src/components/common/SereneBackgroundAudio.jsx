import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Music } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * High quality serene ambient background audio from trusted CDN
 * Calming, peaceful, mild ambient meditation soundscape
 */
const SERENE_AUDIO_SOURCES = [
  "https://cdn.pixabay.com/download/audio/2022/05/16/audio_c976932e67.mp3?filename=serene-soundscape-ambient-111559.mp3",
  "https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=relaxing-mountains-rivers-streams-running-water-18178.mp3",
  "https://actions.google.com/sounds/v1/ambiences/outdoor_water_spring.ogg"
];

export function SereneBackgroundAudio() {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.18); // Mild and gentle volume (18%)
  const [showControl, setShowControl] = useState(false);

  useEffect(() => {
    // Persistent audio element that loops continuously
    const audio = new Audio(SERENE_AUDIO_SOURCES[0]);
    audio.loop = true;
    audio.volume = 0.18; // Mild serene volume
    audio.preload = "auto";
    audioRef.current = audio;

    // Gentle attempt to autoplay on page open
    const attemptAutoplay = () => {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          // Modern browsers require initial user gesture before playing audio
          const onFirstInteraction = () => {
            audio
              .play()
              .then(() => {
                setIsPlaying(true);
              })
              .catch(() => {});
            window.removeEventListener("pointerdown", onFirstInteraction);
            window.removeEventListener("keydown", onFirstInteraction);
          };
          window.addEventListener("pointerdown", onFirstInteraction, { once: true });
          window.addEventListener("keydown", onFirstInteraction, { once: true });
        });
    };

    attemptAutoplay();

    return () => {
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
      className="fixed bottom-5 left-5 z-50 flex items-center gap-2 group"
      onMouseEnter={() => setShowControl(true)}
      onMouseLeave={() => setShowControl(false)}
    >
      {/* Floating Spatial Frosted Glass Audio Pill */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/40 dark:bg-black/60 backdrop-blur-2xl border border-white/15 text-white/80 shadow-2xl hover:border-coral/40 transition-all cursor-pointer select-none"
      >
        <button
          onClick={togglePlay}
          className="flex items-center gap-2 text-xs font-mono font-medium focus:outline-none"
          title={isPlaying ? "Pause Serene Background Audio" : "Play Serene Background Audio"}
        >
          <div className="relative w-4 h-4 flex items-center justify-center">
            {isPlaying && !isMuted ? (
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-500"></span>
              </span>
            ) : (
              <Music className="w-3.5 h-3.5 text-text-3" />
            )}
          </div>
          <span className="text-[11px] tracking-wide text-white/90">
            {isPlaying ? (isMuted ? "Audio Muted" : "Serene Ambience") : "Ambience Paused"}
          </span>
        </button>

        <button
          onClick={toggleMute}
          className="p-1 rounded-full text-white/60 hover:text-white transition-colors"
          title={isMuted ? "Unmute Audio" : "Mute Audio"}
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>

        {/* Expandable Volume Slider on Hover */}
        <AnimatePresence>
          {showControl && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 64, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="overflow-hidden flex items-center"
            >
              <input
                type="range"
                min="0"
                max="0.4"
                step="0.01"
                value={volume}
                onChange={handleVolumeChange}
                className="w-16 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-coral"
                title={`Volume: ${Math.round((volume / 0.4) * 100)}%`}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
export default SereneBackgroundAudio;
