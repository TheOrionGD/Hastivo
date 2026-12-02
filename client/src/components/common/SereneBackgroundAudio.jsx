import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  Volume2,
  VolumeX,
  Music,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  SlidersHorizontal,
} from "lucide-react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";
import { assetUrl } from "@/lib/localEndpointBridge";

/**
 * High quality serene ambient background audio.
 * Uses local fast-loading MP3 with reliable CDN fallback.
 */
const SERENE_AUDIO_SOURCES = [
  assetUrl("ambient-background.mp3"),
  "https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3",
  "https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/race1.ogg",
];

const AUTO_HIDE_DELAY_MS = 2800;

export function SereneBackgroundAudio() {
  const audioRef = useRef(null);
  const autoHideTimerRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.45);
  const [showSlider, setShowSlider] = useState(false);

  // Floating window edge-docking state
  const [side, setSide] = useState("left"); // "left" | "right"
  const [isHidden, setIsHidden] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Real-time transparency while swiping toward screen edges
  const dragX = useMotionValue(0);
  const dragOpacity = useTransform(dragX, [-120, 0, 120], [0.35, 1, 0.35]);

  const clearAutoHideTimer = useCallback(() => {
    if (autoHideTimerRef.current) {
      clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
  }, []);

  // Auto-hide once audio is playing and user stops interacting
  useEffect(() => {
    clearAutoHideTimer();
    if (isPlaying && !isHidden && !isInteracting && !isDragging) {
      autoHideTimerRef.current = setTimeout(() => {
        setIsHidden(true);
        setShowSlider(false);
      }, AUTO_HIDE_DELAY_MS);
    }
    return clearAutoHideTimer;
  }, [isPlaying, isHidden, isInteracting, isDragging, clearAutoHideTimer]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.loop = true;
    audio.volume = 0.45;
    let sourceIndex = 0;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleVolumeSync = () => {
      setIsMuted(audio.muted || audio.volume === 0);
      setVolume(audio.volume);
    };

    const handleError = () => {
      sourceIndex++;
      if (sourceIndex < SERENE_AUDIO_SOURCES.length) {
        audio.src = SERENE_AUDIO_SOURCES[sourceIndex];
        audio.load();
        audio.play().catch(() => {});
      }
    };

    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("volumechange", handleVolumeSync);
    audio.addEventListener("error", handleError);

    const startAudio = () => {
      if (!audio.src) {
        audio.src = SERENE_AUDIO_SOURCES[0];
      }
      audio.play().catch(() => {});
    };

    const timer = setTimeout(startAudio, 2000);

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
      clearTimeout(timer);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("volumechange", handleVolumeSync);
      audio.removeEventListener("error", handleError);
      window.removeEventListener("pointerdown", onUserInteraction);
      window.removeEventListener("keydown", onUserInteraction);
      window.removeEventListener("scroll", onUserInteraction);
      window.removeEventListener("click", onUserInteraction);
      audio.pause();
      audio.removeAttribute("src");
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.src) {
      audio.src = SERENE_AUDIO_SOURCES[0];
    }
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMute = !isMuted;
    audio.muted = nextMute;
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

  const handleExpandedDragEnd = (_, info) => {
    setIsDragging(false);
    dragX.set(0);

    const vw = typeof window !== "undefined" ? window.innerWidth : 1024;
    const { offset, velocity, point } = info;

    if (side === "left") {
      // Swiped left -> tuck/hide onto left edge
      if (offset.x < -36 || velocity.x < -250) {
        setIsHidden(true);
        setShowSlider(false);
        return;
      }
      // Dragged across to right side of screen -> dock to right panel
      if (point.x > vw * 0.55 || offset.x > vw * 0.38) {
        setSide("right");
        if (point.x > vw * 0.84) {
          setIsHidden(true);
          setShowSlider(false);
        }
      }
    } else {
      // Swiped right -> tuck/hide onto right edge
      if (offset.x > 36 || velocity.x > 250) {
        setIsHidden(true);
        setShowSlider(false);
        return;
      }
      // Dragged across to left side of screen -> dock to left panel
      if (point.x < vw * 0.45 || offset.x < -vw * 0.38) {
        setSide("left");
        if (point.x < vw * 0.16) {
          setIsHidden(true);
          setShowSlider(false);
        }
      }
    }
  };

  const handleEdgeHandleDragEnd = (_, info) => {
    setIsDragging(false);
    const { offset, velocity } = info;
    if (side === "left" && (offset.x > 20 || velocity.x > 180)) {
      setIsHidden(false);
    } else if (side === "right" && (offset.x < -20 || velocity.x < -180)) {
      setIsHidden(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.target instanceof HTMLInputElement && e.target.type === "range") {
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (side === "left") {
        setIsHidden(true);
        setShowSlider(false);
      } else if (isHidden) {
        setIsHidden(false);
      } else {
        setSide("left");
      }
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      if (side === "right") {
        setIsHidden(true);
        setShowSlider(false);
      } else if (isHidden) {
        setIsHidden(false);
      } else {
        setSide("right");
      }
    }
  };

  const anchorClass = side === "left" ? "left-0" : "right-0";

  const EqualizerBars = ({ compact = false }) => (
    <div className={`flex items-end gap-0.5 ${compact ? "h-3 w-3" : "h-3.5 w-3.5"}`}>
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
  );

  return (
    <div
      className={`fixed bottom-5 ${anchorClass} z-50 select-none`}
      onMouseEnter={() => {
        setIsInteracting(true);
        if (!isHidden) setShowSlider(true);
      }}
      onMouseLeave={() => {
        setIsInteracting(false);
        setShowSlider(false);
      }}
      onFocusCapture={() => setIsInteracting(true)}
      onBlurCapture={() => setIsInteracting(false)}
      onKeyDown={handleKeyDown}
    >
      {/* Persistent DOM audio element so GlobalFooter and controls stay synchronized */}
      <audio ref={audioRef} loop preload="none" className="hidden" aria-hidden="true" />

      <AnimatePresence mode="popLayout" initial={false}>
        {isHidden ? (
          /* Edge-Docked Transparent Arrow Handle (swipe inward or click to reveal) */
          <motion.button
            key={`edge-tab-${side}`}
            type="button"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.45}
            dragSnapToOrigin
            onDragStart={() => setIsDragging(true)}
            onDragEnd={handleEdgeHandleDragEnd}
            onClick={() => setIsHidden(false)}
            initial={{
              x: side === "left" ? -28 : 28,
              opacity: 0,
            }}
            animate={{
              x: 0,
              opacity: 0.45,
            }}
            whileHover={{ opacity: 0.95, scale: 1.04 }}
            whileFocus={{ opacity: 0.95 }}
            exit={{
              x: side === "left" ? -28 : 28,
              opacity: 0,
            }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-label={`Show Serene Ambience bar from ${side} edge`}
            title={`Show Ambience Tune Bar (${side === "left" ? "Right Arrow" : "Left Arrow"} or swipe)`}
            className={`flex items-center gap-1.5 py-2.5 px-2 bg-surface/85 dark:bg-background-2/85 backdrop-blur-xl border border-border text-foreground shadow-lg cursor-pointer transition-colors hover:border-coral/50 ${
              side === "left"
                ? "rounded-r-full border-l-0 pl-2 pr-2.5"
                : "rounded-l-full border-r-0 pr-2 pl-2.5 flex-row-reverse"
            }`}
          >
            {isPlaying && !isMuted ? (
              <EqualizerBars compact />
            ) : (
              <Music className="w-3.5 h-3.5 text-text-3" />
            )}
            {side === "left" ? (
              <ChevronRight className="w-4 h-4 text-coral" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-coral" />
            )}
          </motion.button>
        ) : (
          /* Expanded Floating Ambience Tune Bar (drag/swipe left or right to dock & auto-hide) */
          <motion.div
            key={`ambience-bar-${side}`}
            drag="x"
            dragConstraints={{ left: -160, right: 160 }}
            dragElastic={0.35}
            dragSnapToOrigin
            onDragStart={() => setIsDragging(true)}
            onDragEnd={handleExpandedDragEnd}
            style={{ x: dragX, opacity: dragOpacity }}
            initial={{
              x: side === "left" ? -40 : 40,
              opacity: 0,
              scale: 0.96,
            }}
            animate={{
              x: 0,
              opacity: 1,
              scale: 1,
            }}
            exit={{
              x: side === "left" ? -40 : 40,
              opacity: 0,
              scale: 0.96,
            }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`flex items-center gap-1.5 sm:gap-2 px-3 py-2 rounded-full bg-surface/90 dark:bg-background-2/90 backdrop-blur-2xl border border-border text-foreground shadow-2xl hover:border-coral/40 transition-colors cursor-grab active:cursor-grabbing ${
              side === "left" ? "ml-4 sm:ml-6" : "mr-4 sm:mr-6"
            }`}
          >
            {/* Drag / Side Indicator Grip */}
            <span
              className="text-text-3/80 flex items-center"
              title="Swipe or drag left/right to move or hide"
              aria-hidden="true"
            >
              <GripVertical className="w-3.5 h-3.5" />
            </span>

            {/* Play / Pause Button + Equalizer */}
            <button
              type="button"
              onClick={togglePlay}
              className="flex items-center gap-2 text-xs font-sans font-medium focus:outline-none cursor-pointer"
              title={isPlaying ? "Pause Serene Background Audio" : "Play Serene Background Audio"}
            >
              <div className="relative w-4 h-4 flex items-center justify-center">
                {isPlaying && !isMuted ? (
                  <EqualizerBars />
                ) : (
                  <Music className="w-3.5 h-3.5 text-text-3" />
                )}
              </div>
              <span className="text-xs font-sans tracking-wide text-foreground whitespace-nowrap">
                {isPlaying ? (isMuted ? "Audio Muted" : "Serene Ambience") : "Ambience Paused"}
              </span>
            </button>

            {/* Mute / Unmute */}
            <button
              type="button"
              onClick={toggleMute}
              className="p-1.5 rounded-full text-text-2 hover:text-foreground hover:bg-elevated transition-colors cursor-pointer"
              title={isMuted ? "Unmute Audio" : "Mute Audio"}
              aria-label={isMuted ? "Unmute Audio" : "Mute Audio"}
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-coral" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Tune / Volume Toggle (great for touch devices) */}
            <button
              type="button"
              onClick={() => setShowSlider((prev) => !prev)}
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                showSlider
                  ? "bg-coral/15 text-coral"
                  : "text-text-2 hover:text-foreground hover:bg-elevated"
              }`}
              title="Adjust Ambience Volume"
              aria-label="Adjust Ambience Volume"
              aria-expanded={showSlider}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>

            {/* Expandable Volume Slider */}
            <AnimatePresence>
              {showSlider && (
                <motion.div
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 72, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  onPointerDown={(e) => e.stopPropagation()}
                  className="overflow-hidden flex items-center px-1"
                >
                  <input
                    type="range"
                    min="0"
                    max="1.0"
                    step="0.02"
                    value={volume}
                    onChange={handleVolumeChange}
                    aria-label="Ambience volume"
                    className="w-16 h-1 bg-border rounded-lg appearance-none cursor-pointer accent-coral"
                    title={`Volume: ${Math.round(volume * 100)}%`}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tuck / Hide Arrow Button to dock cleanly onto active edge */}
            <button
              type="button"
              onClick={() => {
                setIsHidden(true);
                setShowSlider(false);
              }}
              className="p-1.5 rounded-full text-text-2 hover:text-coral hover:bg-elevated transition-colors cursor-pointer"
              title={`Hide to ${side} edge`}
              aria-label={`Hide ambience bar to ${side} edge`}
            >
              {side === "left" ? (
                <ChevronLeft className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SereneBackgroundAudio;
