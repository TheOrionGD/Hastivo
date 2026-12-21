import { useCallback, useEffect, useRef, useState } from "react";
import { RoboticAvatarStage } from "@/hands/RoboticAvatarStage";
import { AnimationState, SignLanguageId } from "@/hands/types";

export const AVATAR_POSE_STATES = {
  INITIALIZING: "INITIALIZING",
  IDLE: "IDLE",
  SIGNING: "SIGNING",
  PAUSED: "PAUSED",
  COMPLETED: "COMPLETED",
  ERROR: "ERROR",
};

export const AVATAR_MODELS = {
  "robotic-hands": {
    id: "robotic-hands",
    name: "Robotic Dual-Hand ISL Rig",
  },
};

export default function AvatarScene({
  className = "",
  onReady,
  activeToken = null,
  sequence = null,
  isPlaying = false,
  onTokenChange,
  onSequenceComplete,
}) {
  const stageRef = useRef(null);
  const engineRef = useRef(null);
  const [contextLost, setContextLost] = useState(false);
  const lastPlayedKeyRef = useRef("");
  const prevStateRef = useRef(null);

  const handleEngineReady = useCallback(
    (engine) => {
      engineRef.current = engine;
      if (engine) {
        if (stageRef.current) {
          stageRef.current.dataset.sceneReady = "true";
          stageRef.current.dataset.poseState = AVATAR_POSE_STATES.IDLE;
        }
        onReady?.();
      }
    },
    [onReady],
  );

  const handleSnapshot = useCallback(
    (snapshot) => {
      if (!snapshot) return;
      if (stageRef.current) {
        stageRef.current.dataset.poseState = snapshot.animationState || AVATAR_POSE_STATES.IDLE;
        stageRef.current.dataset.activePose = snapshot.currentGestureId || "ambient";
      }

      if (
        typeof snapshot.sequenceIndex === "number" &&
        snapshot.sequenceIndex >= 0 &&
        snapshot.currentGestureId
      ) {
        onTokenChange?.(snapshot.sequenceIndex, snapshot.currentGestureId);
      }

      if (
        prevStateRef.current === AnimationState.PLAYING &&
        snapshot.animationState === AnimationState.IDLE
      ) {
        onSequenceComplete?.();
      }
      prevStateRef.current = snapshot.animationState;
    },
    [onTokenChange, onSequenceComplete],
  );

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    if (!isPlaying) {
      lastPlayedKeyRef.current = "";
      if (activeToken && !sequence?.length) {
        const key = `preview:${activeToken}`;
        if (lastPlayedKeyRef.current !== key) {
          lastPlayedKeyRef.current = key;
          const ok = engine.playGestureById(String(activeToken).toLowerCase());
          if (!ok) {
            engine.translateAndPlayText(String(activeToken));
          }
        }
      }
      return;
    }

    if (Array.isArray(sequence) && sequence.length > 0) {
      const text = sequence
        .map((item) => (typeof item === "object" ? item?.gloss || item?.label || "" : String(item)))
        .filter(Boolean)
        .join(" ");
      const key = `seq:${text}`;
      if (text && lastPlayedKeyRef.current !== key) {
        lastPlayedKeyRef.current = key;
        engine.translateAndPlayText(text);
      }
      return;
    }

    if (activeToken) {
      const key = `tok:${activeToken}`;
      if (lastPlayedKeyRef.current !== key) {
        lastPlayedKeyRef.current = key;
        const ok = engine.playGestureById(String(activeToken).toLowerCase());
        if (!ok) {
          engine.translateAndPlayText(String(activeToken));
        }
      }
    }
  }, [isPlaying, sequence, activeToken]);

  return (
    <div ref={stageRef} className={`relative h-full w-full ${className}`}>
      <RoboticAvatarStage
        initialLanguage={SignLanguageId.ISL}
        onEngineReady={handleEngineReady}
        onSnapshot={handleSnapshot}
        onContextLost={setContextLost}
      />
      {contextLost && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/70 text-xs font-mono text-amber-300">
          WebGL context lost — restoring...
        </div>
      )}
    </div>
  );
}
