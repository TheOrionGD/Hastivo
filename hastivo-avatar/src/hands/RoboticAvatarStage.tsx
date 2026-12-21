/**
 * RoboticAvatarStage: Dedicated responsive React wrapper hosting the isolated
 * Three.js WebGL stage. Never uses fixed bottom-line positioning or clips wrists.
 */

import React, { useEffect, useRef } from 'react';
import { SignLanguageEngine } from './sign/SignLanguageEngine';
import { SignEngineSnapshot, SignLanguageId } from './types';

export interface RoboticAvatarStageProps {
  initialLanguage?: SignLanguageId;
  onEngineReady: (engine: SignLanguageEngine | null) => void;
  onSnapshot: (snapshot: SignEngineSnapshot) => void;
  onContextLost: (lost: boolean) => void;
}

export const RoboticAvatarStage: React.FC<RoboticAvatarStageProps> = ({
  initialLanguage = SignLanguageId.ISL,
  onEngineReady,
  onSnapshot,
  onContextLost,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const callbacksRef = useRef({ onEngineReady, onSnapshot, onContextLost });
  callbacksRef.current = { onEngineReady, onSnapshot, onContextLost };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new SignLanguageEngine(container, {
      initialLanguage,
      onSnapshot: (snap) => callbacksRef.current.onSnapshot(snap),
      onContextLost: (lost) => callbacksRef.current.onContextLost(lost),
    });

    callbacksRef.current.onEngineReady(engine);

    return () => {
      callbacksRef.current.onEngineReady(null);
      engine.dispose();
    };
    // Initialize WebGL renderer strictly once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative h-full w-full overflow-hidden"
      role="img"
      aria-label="Hastivo dual robotic sign-language hands 3D stage"
    />
  );
};
