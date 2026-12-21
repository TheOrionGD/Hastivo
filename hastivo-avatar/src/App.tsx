/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Code2 } from 'lucide-react';
import { RoboticAvatarStage } from './hands/RoboticAvatarStage';
import { SignLanguageEngine } from './hands/sign/SignLanguageEngine';
import { AvatarDebugPanel } from './components/AvatarDebugPanel';
import {
  LightingMood,
  SignEngineSnapshot,
  SignLanguageId,
  ValidationIssue,
} from './hands/types';

export default function App() {
  const engineRef = useRef<SignLanguageEngine | null>(null);

  const [snapshot, setSnapshot] = useState<SignEngineSnapshot | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [debugPanelOpen, setDebugPanelOpen] = useState(false);

  const handleEngineReady = useCallback((engine: SignLanguageEngine | null) => {
    engineRef.current = engine;
    if (engine) {
      engine.setDockExpanded(false);
      setSnapshot(engine.getSnapshot());
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;

      if (e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        setDebugPanelOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSetLanguage = useCallback((language: SignLanguageId) => {
    engineRef.current?.setLanguage(language);
  }, []);

  const handleRunRawJson = useCallback(
    (jsonText: string): { ok: boolean; issues: ValidationIssue[]; error?: string } => {
      if (!engineRef.current) {
        return { ok: false, issues: [], error: 'Engine not initialized.' };
      }
      return engineRef.current.playRawJsonSequence(jsonText);
    },
    [],
  );

  const isDarkMood = snapshot?.lightingMood === LightingMood.CoolSlate;
  const currentLang = snapshot?.language ?? SignLanguageId.ISL;

  return (
    <main className="relative h-screen w-screen overflow-hidden select-none">
      {/* Dedicated responsive centered avatar stage */}
      <RoboticAvatarStage
        initialLanguage={SignLanguageId.ISL}
        onEngineReady={handleEngineReady}
        onSnapshot={setSnapshot}
        onContextLost={setContextLost}
      />

      {/* Minimal top bar: single-element wordmark + language selector + developer inspector toggle */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-6 px-5 py-3.5">
        <h1
          className={`font-display text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 transition-colors ${
            isDarkMood ? 'text-slate-100' : 'text-slate-900/90'
          }`}
        >
          Hastivo
        </h1>

        <div className="pointer-events-auto flex items-center gap-2">
          <div
            className="flex items-center rounded-lg border p-0.5 shadow-sm"
            style={{
              backgroundColor: isDarkMood ? 'rgba(11, 16, 22, 0.90)' : 'rgba(255, 255, 255, 0.82)',
              borderColor: isDarkMood ? 'rgba(148, 197, 255, 0.16)' : 'rgba(15, 23, 42, 0.12)',
            }}
            role="group"
            aria-label="Sign language selection"
          >
            {([SignLanguageId.ISL, SignLanguageId.ASL] as const).map((lang) => {
              const active = currentLang === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => handleSetLanguage(lang)}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition ${
                    active
                      ? isDarkMood
                        ? 'border-sky-400/55 bg-sky-400/18 text-sky-100'
                        : 'border-slate-900 bg-slate-900 text-white'
                      : isDarkMood
                        ? 'border-transparent text-slate-300 hover:text-white'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setDebugPanelOpen((prev) => !prev)}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition ${
              debugPanelOpen
                ? 'border-sky-400/60 bg-sky-400/18 text-sky-100'
                : isDarkMood
                  ? 'border-sky-200/14 bg-[#0b1016]/90 text-slate-200 hover:border-sky-300/40 hover:text-white'
                  : 'border-slate-900/12 bg-white/82 text-slate-700 hover:border-slate-900/30'
            }`}
            title="Toggle developer gesture inspector (Shift+D)"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Inspector</span>
          </button>
        </div>
      </header>

      {/* Developer-only Gesture Inspector */}
      <AvatarDebugPanel
        visible={debugPanelOpen}
        snapshot={snapshot}
        onClose={() => setDebugPanelOpen(false)}
        onRunRawJson={handleRunRawJson}
      />

      {/* WebGL context-loss fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/85 p-6 text-center text-slate-100">
          <div className="max-w-sm rounded-xl border border-white/15 bg-slate-900 p-6 shadow-2xl">
            <h2 className="font-display text-base font-semibold">Graphics Context Paused</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              The 3D display context was interrupted. Waiting to restore automatically, or reload
              the page to continue.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
