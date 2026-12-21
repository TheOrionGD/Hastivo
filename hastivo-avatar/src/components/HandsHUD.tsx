/**
 * HandsHUD: Clean collapsible bottom control dock for Hastivo.
 * Zero backdrop-blur over WebGL, zero side panels occluding the robotic hands,
 * plain-language labels, and static typography without pulsating dots.
 */

import React, { useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Hand,
  MessageSquare,
  RotateCcw,
  Send,
  Sliders,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ACCENT_FINISH_PRESETS,
  AccentFinishPreset,
  AnimationState,
  CameraView,
  FingerJointAngles,
  FingerName,
  GestureSequence,
  HandSide,
  HandTransformConfig,
  LightingMood,
  PalmOrientation,
  SignEngineSnapshot,
  SignLanguageId,
  ThumbJointAngles,
  WristRotation,
} from '../hands/types';
import { getLexiconForLanguage, getPresetSequences } from '../hands/sign/signLexicon';

export interface HandsHUDProps {
  snapshot: SignEngineSnapshot | null;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onPlayGestureId: (gestureId: string) => void;
  onPlaySequence: (sequence: GestureSequence) => void;
  onTranslateLocalText: (text: string) => void;
  onSendMessage: (message: string) => Promise<void>;
  onResetNeutral: () => void;
  onInterrupt: () => void;
  voiceEnabled: boolean;
  onToggleVoice: (enabled: boolean) => void;
  isSending: boolean;
  lastReply: string | null;
  chatError: string | null;
  onSetCameraView: (view: CameraView) => void;
  onSetLightingMood: (mood: LightingMood) => void;
  onSetAccentFinish: (preset: AccentFinishPreset) => void;
  activeAccentId: string;
  onToggleDebugJoints: (visible: boolean) => void;
  onToggleReducedMotion: (enabled: boolean) => void;
  onManualThumb: (side: HandSide, patch: Partial<ThumbJointAngles>) => void;
  onManualFinger: (
    side: HandSide,
    finger: Exclude<FingerName, FingerName.Thumb>,
    patch: Partial<FingerJointAngles>,
  ) => void;
  onManualWrist: (
    side: HandSide,
    patch: Partial<WristRotation>,
    palmOrientation?: PalmOrientation,
  ) => void;
  onUpdateTransform: (side: HandSide, patch: Partial<HandTransformConfig>) => void;
  onSetOutwardTiltBoth: (deg: number) => void;
  onResetTransforms: () => void;
}

type DockTab = 'signs' | 'converse' | 'manual' | 'rig';

const CAMERA_PRESETS: Array<{ view: CameraView; label: string }> = [
  { view: CameraView.Front, label: 'Front' },
  { view: CameraView.ThreeQuarter, label: '3/4' },
  { view: CameraView.Dorsal, label: 'Back' },
  { view: CameraView.LeftHand, label: 'Left' },
  { view: CameraView.RightHand, label: 'Right' },
];

const LIGHTING_PRESETS: Array<{ mood: LightingMood; label: string }> = [
  { mood: LightingMood.StudioSilver, label: 'Studio Silver' },
  { mood: LightingMood.SoftIce, label: 'Soft Ice' },
  { mood: LightingMood.CoolSlate, label: 'Cool Slate' },
];

const PALM_ORIENTATIONS: Array<{ value: PalmOrientation; label: string }> = [
  { value: PalmOrientation.Forward, label: 'Forward' },
  { value: PalmOrientation.Inward, label: 'Inward' },
  { value: PalmOrientation.Outward, label: 'Outward' },
  { value: PalmOrientation.Up, label: 'Up' },
  { value: PalmOrientation.Down, label: 'Down' },
  { value: PalmOrientation.Backward, label: 'Back' },
];

function btnClass(active: boolean): string {
  return active
    ? 'border-sky-300/60 bg-sky-400/20 text-sky-100'
    : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-white/25 hover:bg-white/[0.08]';
}

export const HandsHUD: React.FC<HandsHUDProps> = ({
  snapshot,
  collapsed,
  onToggleCollapse,
  onPlayGestureId,
  onPlaySequence,
  onTranslateLocalText,
  onSendMessage,
  onResetNeutral,
  onInterrupt,
  voiceEnabled,
  onToggleVoice,
  isSending,
  lastReply,
  chatError,
  onSetCameraView,
  onSetLightingMood,
  onSetAccentFinish,
  activeAccentId,
  onToggleDebugJoints,
  onToggleReducedMotion,
  onManualThumb,
  onManualFinger,
  onManualWrist,
  onUpdateTransform,
  onSetOutwardTiltBoth,
  onResetTransforms,
}) => {
  const [activeTab, setActiveTab] = useState<DockTab>('signs');
  const [phraseInput, setPhraseInput] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [manualSide, setManualSide] = useState<HandSide>(HandSide.Left);
  const [rigSide, setRigSide] = useState<HandSide>(HandSide.Left);

  const language = snapshot?.language ?? SignLanguageId.ISL;
  const lexicon = getLexiconForLanguage(language);
  const sequences = getPresetSequences(language);

  const activePose =
    manualSide === HandSide.Left ? snapshot?.activeLeftPose : snapshot?.activeRightPose;
  const rigTransform =
    rigSide === HandSide.Left ? snapshot?.transforms.left : snapshot?.transforms.right;

  const handleLocalSignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phraseInput.trim()) return;
    onTranslateLocalText(phraseInput.trim());
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || isSending) return;
    setChatInput('');
    await onSendMessage(trimmed);
  };

  const showBanner =
    !collapsed &&
    Boolean(
      chatError ||
        snapshot?.unavailableReason ||
        (activeTab === 'converse' && lastReply),
    );

  const bannerTone =
    chatError || snapshot?.animationState === AnimationState.Error
      ? 'error'
      : snapshot?.unavailableReason
        ? 'warn'
        : 'info';

  const reduced = Boolean(snapshot?.reducedMotion);
  const reducedCls = reduced ? '!transition-none !delay-0' : 'motion-reduce:transition-none';

  const dockSpringCls = collapsed
    ? 'duration-[300ms] ease-[cubic-bezier(0.45,-0.16,0.2,1)]'
    : 'duration-[520ms] ease-[cubic-bezier(0.18,1.28,0.32,1)]';

  const triggerSpringCls = collapsed
    ? 'duration-[460ms] delay-[110ms] ease-[cubic-bezier(0.18,1.36,0.32,1)]'
    : 'duration-[180ms] delay-0 ease-[cubic-bezier(0.4,0,1,1)]';

  const bannerSpringCls = showBanner
    ? 'duration-[480ms] delay-[60ms] ease-[cubic-bezier(0.18,1.26,0.32,1)]'
    : 'duration-[220ms] delay-0 ease-[cubic-bezier(0.4,0,1,1)]';

  const innerSpringCls = collapsed
    ? 'duration-[180ms] delay-0 ease-[cubic-bezier(0.4,0,1,1)] translate-y-2.5 scale-[0.985] opacity-0'
    : 'duration-[440ms] delay-[70ms] ease-[cubic-bezier(0.18,1.24,0.32,1)] translate-y-0 scale-100 opacity-100';

  const bannerText = chatError || snapshot?.unavailableReason || lastReply;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex flex-col items-center px-3">
      {/* Compact single-line status/reply ribbon strictly for real errors, unavailable signs, or spoken replies */}
      <div
        aria-hidden={!showBanner}
        className={`mb-2 w-[min(940px,94vw)] origin-bottom rounded-lg border px-3.5 py-2 text-xs leading-relaxed shadow-lg transition-[transform,opacity] will-change-transform ${bannerSpringCls} ${reducedCls} ${
          showBanner
            ? 'pointer-events-auto translate-y-0 scale-x-100 scale-y-100 opacity-100'
            : 'pointer-events-none translate-y-5 scale-x-[0.96] scale-y-[0.90] opacity-0'
        }`}
        style={{
          backgroundColor:
            bannerTone === 'error'
              ? 'rgba(56, 16, 22, 0.95)'
              : bannerTone === 'warn'
                ? 'rgba(52, 34, 14, 0.95)'
                : 'rgba(11, 16, 22, 0.94)',
          borderColor:
            bannerTone === 'error'
              ? 'rgba(248, 113, 113, 0.42)'
              : bannerTone === 'warn'
                ? 'rgba(251, 146, 60, 0.42)'
                : 'rgba(148, 197, 255, 0.16)',
          color:
            bannerTone === 'error'
              ? '#fecaca'
              : bannerTone === 'warn'
                ? '#fed7aa'
                : '#e2e8f0',
        }}
      >
        {bannerText || '\u00A0'}
      </div>

      {/* Overlapping stack so collapsed trigger and dock cross-animate smoothly without layout pop */}
      <div className="relative grid w-full place-items-end justify-items-center">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-hidden={!collapsed}
          tabIndex={collapsed ? 0 : -1}
          aria-label="Show Controls"
          className={`col-start-1 row-start-1 flex origin-bottom items-center gap-2 rounded-lg border border-sky-200/18 px-3.5 py-2 text-xs font-medium text-slate-100 shadow-xl transition-[transform,opacity,border-color] will-change-transform hover:-translate-y-0.5 hover:border-sky-300/55 active:translate-y-0 active:scale-[0.95] ${triggerSpringCls} ${reducedCls} ${
            collapsed
              ? 'pointer-events-auto translate-y-0 scale-x-100 scale-y-100 opacity-100'
              : 'pointer-events-none translate-y-7 scale-x-[0.88] scale-y-[0.78] opacity-0'
          }`}
          style={{
            backgroundColor: 'rgba(11, 16, 22, 0.94)',
            boxShadow: '0 8px 28px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(186, 230, 253, 0.14)',
          }}
        >
          <ChevronUp
            className={`h-3.5 w-3.5 text-sky-300 transition-transform duration-[420ms] ease-[cubic-bezier(0.18,1.36,0.32,1)] ${reducedCls} ${
              collapsed ? 'translate-y-0 rotate-0 scale-100' : 'translate-y-1 rotate-180 scale-75'
            }`}
          />
          <span>Show Controls</span>
        </button>

        <section
          aria-hidden={collapsed}
          inert={collapsed || undefined}
          className={`col-start-1 row-start-1 w-[min(940px,94vw)] origin-bottom overflow-hidden rounded-xl border border-sky-200/14 text-slate-100 transition-[transform,opacity] will-change-transform ${dockSpringCls} ${reducedCls} ${
            collapsed
              ? 'pointer-events-none translate-y-[calc(100%+24px)] scale-x-[0.94] scale-y-[0.86] opacity-0'
              : 'pointer-events-auto translate-y-0 scale-x-100 scale-y-100 opacity-100'
          }`}
          style={{
            backgroundColor: 'rgba(11, 16, 22, 0.94)',
            boxShadow: '0 18px 46px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(186, 230, 253, 0.12)',
          }}
          aria-label="Hastivo robotic sign-language controls"
        >
          {/* Dock header bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-3 py-2">
            <nav className="flex items-center gap-1" role="tablist" aria-label="Control sections">
              {[
                { id: 'signs' as DockTab, label: 'Signs', icon: Hand },
                { id: 'converse' as DockTab, label: 'Converse', icon: MessageSquare },
                { id: 'manual' as DockTab, label: 'Manual', icon: Sliders },
                { id: 'rig' as DockTab, label: 'Stage & Rig', icon: Camera },
              ].map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(id)}
                    className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition ${
                      active
                        ? 'border-sky-400/55 bg-sky-400/18 text-sky-100'
                        : 'border-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${active ? 'text-sky-300' : 'text-slate-400'}`} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              {snapshot && (
                <span className="hidden text-[11px] text-slate-400 sm:inline">
                  {snapshot.language} · {snapshot.gestureName}
                </span>
              )}
              <button
                type="button"
                onClick={onResetNeutral}
                className="flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-medium text-slate-200 whitespace-nowrap transition hover:border-sky-300/50 hover:text-white"
              >
                <RotateCcw className="h-3 w-3 text-sky-300" />
                <span>Neutral</span>
              </button>
              <button
                type="button"
                onClick={onToggleCollapse}
                className="flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] font-medium text-slate-300 whitespace-nowrap transition hover:border-white/25 hover:text-white active:scale-[0.96]"
                title="Hide controls (H)"
              >
                <span>Hide</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-[420ms] ease-[cubic-bezier(0.18,1.36,0.32,1)] ${reducedCls} ${
                    collapsed ? 'translate-y-0.5 rotate-180 scale-75' : 'translate-y-0 rotate-0 scale-100'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Dock tab content with staggered spring lift */}
          <div
            className={`max-h-[205px] origin-bottom overflow-y-auto p-3 transition-[transform,opacity] will-change-transform ${innerSpringCls} ${reducedCls}`}
          >
            {activeTab === 'signs' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <form onSubmit={handleLocalSignSubmit} className="flex min-w-[210px] flex-1 items-center gap-1.5">
                    <input
                      type="text"
                      value={phraseInput}
                      onChange={(e) => setPhraseInput(e.target.value)}
                      placeholder={
                        language === SignLanguageId.ISL
                          ? 'Sign phrase (e.g. namaste welcome help)...'
                          : 'Sign phrase (e.g. hello thank you i love you)...'
                      }
                      className="flex-1 rounded-md border border-white/12 bg-white/[0.05] px-2.5 py-1 text-xs text-slate-100 placeholder-slate-400 outline-none focus:border-sky-300/60"
                    />
                    <button
                      type="submit"
                      className="rounded-md border border-sky-300/50 bg-sky-400/20 px-2.5 py-1 text-xs font-medium text-sky-100 whitespace-nowrap transition hover:bg-sky-400/30"
                    >
                      Sign
                    </button>
                  </form>

                  <div className="flex flex-wrap items-center gap-1">
                    {sequences.map((seq) => (
                      <button
                        key={seq.sequenceId}
                        type="button"
                        onClick={() => onPlaySequence(seq)}
                        className={`rounded-md border px-2 py-1 text-[11px] font-medium whitespace-nowrap transition ${btnClass(
                          snapshot?.sequenceId === seq.sequenceId,
                        )}`}
                      >
                        {seq.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5 md:grid-cols-7">
                  {lexicon.map((g) => (
                    <button
                      key={g.gestureId}
                      type="button"
                      onClick={() => onPlayGestureId(g.gestureId)}
                      title={g.description}
                      className={`truncate rounded-md border px-2 py-1 text-[11px] font-medium transition ${btnClass(
                        snapshot?.gestureId === g.gestureId,
                      )}`}
                    >
                      {g.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'converse' && (
              <div className="space-y-2.5">
                <form onSubmit={handleChatSubmit} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder={`Message Hastivo to translate into verified ${language} signs...`}
                    className="min-w-[220px] flex-1 rounded-md border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs text-slate-100 placeholder-slate-400 outline-none focus:border-sky-300/60"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !chatInput.trim()}
                    className="flex items-center gap-1.5 rounded-md border border-sky-300/50 bg-sky-400/20 px-3 py-1.5 text-xs font-medium text-sky-100 whitespace-nowrap transition hover:bg-sky-400/30 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{isSending ? 'Sending…' : 'Send'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onInterrupt}
                    className="flex items-center gap-1 rounded-md border border-white/12 bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-slate-200 whitespace-nowrap transition hover:border-white/25 hover:bg-white/[0.1]"
                  >
                    <Square className="h-3 w-3" />
                    <span>Stop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleVoice(!voiceEnabled)}
                    className={`flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition ${btnClass(
                      voiceEnabled,
                    )}`}
                  >
                    {voiceEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    <span>{voiceEnabled ? 'Voice' : 'Muted'}</span>
                  </button>
                </form>
                <p className="text-[11px] text-slate-400">
                  Replies map strictly to verified {language} lexicon entries. Unavailable words are
                  reported explicitly and never fabricated as signs.
                </p>
              </div>
            )}

            {activeTab === 'manual' && activePose && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setManualSide(HandSide.Left)}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${btnClass(
                        manualSide === HandSide.Left,
                      )}`}
                    >
                      Left Hand
                    </button>
                    <button
                      type="button"
                      onClick={() => setManualSide(HandSide.Right)}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${btnClass(
                        manualSide === HandSide.Right,
                      )}`}
                    >
                      Right Hand
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1">
                    <span className="mr-1 text-[10px] text-slate-400">Palm</span>
                    {PALM_ORIENTATIONS.map(({ value, label }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => onManualWrist(manualSide, {}, value)}
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium transition ${btnClass(
                          activePose.palmOrientation === value,
                        )}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 md:grid-cols-4">
                  <SliderField
                    label="Thumb Oppose"
                    min={0}
                    max={1}
                    step={0.01}
                    value={activePose.fingers.thumb.opposition}
                    display={`${Math.round(activePose.fingers.thumb.opposition * 100)}%`}
                    onChange={(v) => onManualThumb(manualSide, { opposition: v })}
                  />
                  <SliderField
                    label="Thumb Curl"
                    min={0}
                    max={1}
                    step={0.01}
                    value={activePose.fingers.thumb.curl}
                    display={`${Math.round(activePose.fingers.thumb.curl * 100)}%`}
                    onChange={(v) => onManualThumb(manualSide, { curl: v })}
                  />
                  <SliderField
                    label="Thumb Spread"
                    min={-1}
                    max={1}
                    step={0.02}
                    value={activePose.fingers.thumb.spread}
                    display={activePose.fingers.thumb.spread.toFixed(2)}
                    onChange={(v) => onManualThumb(manualSide, { spread: v })}
                  />
                  <SliderField
                    label="Thumb Roll"
                    min={-1}
                    max={1}
                    step={0.02}
                    value={activePose.fingers.thumb.rotation}
                    display={activePose.fingers.thumb.rotation.toFixed(2)}
                    onChange={(v) => onManualThumb(manualSide, { rotation: v })}
                  />
                  <SliderField
                    label="Index Curl"
                    min={0}
                    max={1}
                    step={0.01}
                    value={activePose.fingers.index.curl}
                    display={`${Math.round(activePose.fingers.index.curl * 100)}%`}
                    onChange={(v) => onManualFinger(manualSide, FingerName.Index, { curl: v })}
                  />
                  <SliderField
                    label="Middle Curl"
                    min={0}
                    max={1}
                    step={0.01}
                    value={activePose.fingers.middle.curl}
                    display={`${Math.round(activePose.fingers.middle.curl * 100)}%`}
                    onChange={(v) => onManualFinger(manualSide, FingerName.Middle, { curl: v })}
                  />
                  <SliderField
                    label="Ring Curl"
                    min={0}
                    max={1}
                    step={0.01}
                    value={activePose.fingers.ring.curl}
                    display={`${Math.round(activePose.fingers.ring.curl * 100)}%`}
                    onChange={(v) => onManualFinger(manualSide, FingerName.Ring, { curl: v })}
                  />
                  <SliderField
                    label="Little Curl"
                    min={0}
                    max={1}
                    step={0.01}
                    value={activePose.fingers.little.curl}
                    display={`${Math.round(activePose.fingers.little.curl * 100)}%`}
                    onChange={(v) => onManualFinger(manualSide, FingerName.Little, { curl: v })}
                  />
                  <SliderField
                    label="Finger Spread"
                    min={-1}
                    max={1}
                    step={0.02}
                    value={activePose.fingers.index.spread}
                    display={activePose.fingers.index.spread.toFixed(2)}
                    onChange={(v) => {
                      onManualFinger(manualSide, FingerName.Index, { spread: v });
                      onManualFinger(manualSide, FingerName.Middle, { spread: v });
                      onManualFinger(manualSide, FingerName.Ring, { spread: v });
                      onManualFinger(manualSide, FingerName.Little, { spread: v });
                    }}
                  />
                  <SliderField
                    label="Wrist Flex"
                    min={-0.62}
                    max={0.68}
                    step={0.01}
                    value={activePose.wristRotation.flex}
                    display={`${Math.round((activePose.wristRotation.flex * 180) / Math.PI)}°`}
                    onChange={(v) => onManualWrist(manualSide, { flex: v })}
                  />
                  <SliderField
                    label="Wrist Dev"
                    min={-0.34}
                    max={0.34}
                    step={0.01}
                    value={activePose.wristRotation.deviation}
                    display={`${Math.round((activePose.wristRotation.deviation * 180) / Math.PI)}°`}
                    onChange={(v) => onManualWrist(manualSide, { deviation: v })}
                  />
                  <SliderField
                    label="Wrist Twist"
                    min={-Math.PI}
                    max={Math.PI}
                    step={0.02}
                    value={activePose.wristRotation.twist}
                    display={`${Math.round((activePose.wristRotation.twist * 180) / Math.PI)}°`}
                    onChange={(v) => onManualWrist(manualSide, { twist: v })}
                  />
                </div>
              </div>
            )}

            {activeTab === 'rig' && rigTransform && snapshot && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {CAMERA_PRESETS.map(({ view, label }) => (
                      <button
                        key={view}
                        type="button"
                        onClick={() => onSetCameraView(view)}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${btnClass(
                          snapshot.cameraView === view,
                        )}`}
                      >
                        {label}
                      </button>
                    ))}
                    <span className="mx-1 text-white/15">|</span>
                    {LIGHTING_PRESETS.map(({ mood, label }) => (
                      <button
                        key={mood}
                        type="button"
                        onClick={() => onSetLightingMood(mood)}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${btnClass(
                          snapshot.lightingMood === mood,
                        )}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {ACCENT_FINISH_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onSetAccentFinish(preset)}
                        className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${btnClass(
                          activeAccentId === preset.id,
                        )}`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-sm border border-white/30"
                          style={{ backgroundColor: preset.panelHex }}
                        />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Configurable ~5° outward tilt + independent L/R transforms */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setRigSide(HandSide.Left)}
                      className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${btnClass(
                        rigSide === HandSide.Left,
                      )}`}
                    >
                      Left Transform
                    </button>
                    <button
                      type="button"
                      onClick={() => setRigSide(HandSide.Right)}
                      className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${btnClass(
                        rigSide === HandSide.Right,
                      )}`}
                    >
                      Right Transform
                    </button>
                    <button
                      type="button"
                      onClick={onResetTransforms}
                      className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-300 transition hover:text-white"
                    >
                      Reset Pose
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleDebugJoints(!snapshot.debugJointsVisible)}
                      className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${btnClass(
                        snapshot.debugJointsVisible,
                      )}`}
                    >
                      Joint Rig
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleReducedMotion(!snapshot.reducedMotion)}
                      className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${btnClass(
                        snapshot.reducedMotion,
                      )}`}
                    >
                      Reduced Motion
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
                  <SliderField
                    label="Mirrored Tilt"
                    min={-25}
                    max={25}
                    step={0.5}
                    value={snapshot.transforms.left.outwardTiltDeg}
                    display={`${snapshot.transforms.left.outwardTiltDeg.toFixed(1)}°`}
                    onChange={(v) => onSetOutwardTiltBoth(v)}
                  />
                  <SliderField
                    label="Pos X"
                    min={-0.38}
                    max={0.38}
                    step={0.005}
                    value={rigTransform.posX}
                    display={`${rigTransform.posX.toFixed(2)}m`}
                    onChange={(v) => onUpdateTransform(rigSide, { posX: v })}
                  />
                  <SliderField
                    label="Pos Y"
                    min={-0.18}
                    max={0.18}
                    step={0.005}
                    value={rigTransform.posY}
                    display={`${rigTransform.posY.toFixed(2)}m`}
                    onChange={(v) => onUpdateTransform(rigSide, { posY: v })}
                  />
                  <SliderField
                    label="Pos Z"
                    min={-0.2}
                    max={0.2}
                    step={0.005}
                    value={rigTransform.posZ}
                    display={`${rigTransform.posZ.toFixed(2)}m`}
                    onChange={(v) => onUpdateTransform(rigSide, { posZ: v })}
                  />
                  <SliderField
                    label="Rot X"
                    min={-35}
                    max={35}
                    step={1}
                    value={rigTransform.rotXDeg}
                    display={`${rigTransform.rotXDeg}°`}
                    onChange={(v) => onUpdateTransform(rigSide, { rotXDeg: v })}
                  />
                  <SliderField
                    label="Rot Y"
                    min={-45}
                    max={45}
                    step={1}
                    value={rigTransform.rotYDeg}
                    display={`${rigTransform.rotYDeg}°`}
                    onChange={(v) => onUpdateTransform(rigSide, { rotYDeg: v })}
                  />
                  <SliderField
                    label="Rot Z"
                    min={-35}
                    max={35}
                    step={1}
                    value={rigTransform.rotZDeg}
                    display={`${rigTransform.rotZDeg}°`}
                    onChange={(v) => onUpdateTransform(rigSide, { rotZDeg: v })}
                  />
                  <SliderField
                    label="Scale"
                    min={0.6}
                    max={1.25}
                    step={0.01}
                    value={rigTransform.scale}
                    display={`${Math.round(rigTransform.scale * 100)}%`}
                    onChange={(v) => onUpdateTransform(rigSide, { scale: v })}
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

interface SliderFieldProps {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  display: string;
  onChange: (value: number) => void;
}

const SliderField: React.FC<SliderFieldProps> = ({
  label,
  min,
  max,
  step,
  value,
  display,
  onChange,
}) => (
  <label className="flex flex-col gap-1">
    <div className="flex items-center justify-between text-[11px]">
      <span className="text-slate-300">{label}</span>
      <span className="font-mono-tabular text-sky-200">{display}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="mech-slider w-full"
    />
  </label>
);
