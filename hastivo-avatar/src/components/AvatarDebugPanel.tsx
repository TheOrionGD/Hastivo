/**
 * AvatarDebugPanel: Developer-only gesture inspection and structured payload
 * test bench. Hidden by default from normal users (toggle with Shift+D or the
 * top-bar Inspector button).
 */

import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Play, X } from 'lucide-react';
import {
  JointTelemetry,
  SignEngineSnapshot,
  SignLanguageId,
  ValidationIssue,
} from '../hands/types';
import { getPresetSequences } from '../hands/sign/signLexicon';

export interface AvatarDebugPanelProps {
  visible: boolean;
  snapshot: SignEngineSnapshot | null;
  onClose: () => void;
  onRunRawJson: (jsonText: string) => { ok: boolean; issues: ValidationIssue[]; error?: string };
}

function JointTable({ title, data }: { title: string; data: JointTelemetry }) {
  return (
    <div className="space-y-1">
      <div className="text-[11px] font-medium text-sky-200">{title}</div>
      <div className="font-mono-tabular grid grid-cols-[54px_1fr] gap-y-0.5 text-[10px] text-slate-300">
        <span className="text-slate-400">Wrist</span>
        <span>
          F:{data.wrist.flexDeg}° D:{data.wrist.deviationDeg}° T:{data.wrist.twistDeg}°
        </span>
        <span className="text-slate-400">Thumb</span>
        <span>
          Opp:{data.thumb.opposition} C:{data.thumb.curl} MCP:{data.thumb.mcpDeg}° IP:{data.thumb.ipDeg}°
        </span>
        <span className="text-slate-400">Index</span>
        <span>
          C:{data.index.curl} S:{data.index.spread} ({data.index.mcpDeg}/{data.index.pipDeg}/{data.index.dipDeg}°)
        </span>
        <span className="text-slate-400">Middle</span>
        <span>
          C:{data.middle.curl} S:{data.middle.spread} ({data.middle.mcpDeg}/{data.middle.pipDeg}/{data.middle.dipDeg}°)
        </span>
        <span className="text-slate-400">Ring</span>
        <span>
          C:{data.ring.curl} S:{data.ring.spread} ({data.ring.mcpDeg}/{data.ring.pipDeg}/{data.ring.dipDeg}°)
        </span>
        <span className="text-slate-400">Little</span>
        <span>
          C:{data.little.curl} S:{data.little.spread} ({data.little.mcpDeg}/{data.little.pipDeg}/{data.little.dipDeg}°)
        </span>
      </div>
    </div>
  );
}

export const AvatarDebugPanel: React.FC<AvatarDebugPanelProps> = ({
  visible,
  snapshot,
  onClose,
  onRunRawJson,
}) => {
  const sampleJson = () => {
    const lang = snapshot?.language ?? SignLanguageId.ISL;
    const seq = getPresetSequences(lang)[0];
    return JSON.stringify(seq, null, 2);
  };

  const [jsonInput, setJsonInput] = useState<string>(() => sampleJson());
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    issues: ValidationIssue[];
    error?: string;
  } | null>(null);

  if (!visible || !snapshot) return null;

  const handleLoadCurrentSample = () => {
    setJsonInput(sampleJson());
    setTestResult(null);
  };

  const handleExecuteJson = () => {
    const res = onRunRawJson(jsonInput);
    setTestResult(res);
  };

  const allIssues = testResult ? testResult.issues : snapshot.validationIssues;

  return (
    <aside
      className="fixed right-4 top-14 z-30 flex max-h-[calc(100vh-196px)] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-lg border border-white/15 text-slate-100 shadow-2xl"
      style={{ backgroundColor: 'rgba(15, 21, 29, 0.94)' }}
      aria-label="Developer gesture inspector"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
        <span className="font-display text-xs font-semibold tracking-tight text-slate-100">
          Gesture Inspector
        </span>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Close Gesture Inspector"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
        {/* Core state summary */}
        <div className="font-mono-tabular grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
          <div>
            <div className="text-[10px] text-slate-400">Language</div>
            <div className="text-sky-200">{snapshot.language}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">State</div>
            <div className="text-slate-100">{snapshot.animationState}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Gesture ID</div>
            <div className="truncate text-slate-100">{snapshot.gestureId ?? '—'}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Sequence ID</div>
            <div className="truncate text-slate-100">{snapshot.sequenceId ?? '—'}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Duration</div>
            <div className="text-slate-200">
              {snapshot.gestureElapsedMs} / {snapshot.gestureDurationMs} ms
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Rig Check</div>
            <div className={snapshot.rigValidation.valid ? 'text-sky-300' : 'text-rose-300'}>
              {snapshot.rigValidation.handCount}H · {snapshot.rigValidation.totalFingers}F ·{' '}
              {snapshot.rigValidation.valid ? 'OK' : 'Fail'}
            </div>
          </div>
        </div>

        {/* Sequence progress */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>Sequence progress</span>
            <span className="font-mono-tabular text-slate-200">
              {snapshot.totalGestures > 0
                ? `${snapshot.currentIndex + 1}/${snapshot.totalGestures} · ${Math.round(snapshot.sequenceProgress * 100)}%`
                : '0/0'}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-sky-400 transition-all duration-150"
              style={{ width: `${Math.round(snapshot.sequenceProgress * 100)}%` }}
            />
          </div>
        </div>

        {/* Real-time active joint telemetry */}
        <div className="space-y-2.5 border-t border-white/10 pt-2.5">
          <JointTable title={`Left Hand (${snapshot.activeLeftPose.palmOrientation})`} data={snapshot.leftJoints} />
          <JointTable title={`Right Hand (${snapshot.activeRightPose.palmOrientation})`} data={snapshot.rightJoints} />
        </div>

        {/* Active tilt/transform readout */}
        <div className="font-mono-tabular border-t border-white/10 pt-2 text-[10px] text-slate-300">
          <div className="text-slate-400">Stage Transform</div>
          <div>
            L: x{snapshot.transforms.left.posX.toFixed(2)} y{snapshot.transforms.left.posY.toFixed(2)} tilt{' '}
            {snapshot.transforms.left.outwardTiltDeg}° · R: x{snapshot.transforms.right.posX.toFixed(2)} y
            {snapshot.transforms.right.posY.toFixed(2)} tilt {snapshot.transforms.right.outwardTiltDeg}°
          </div>
        </div>

        {/* Validation errors & warnings */}
        {allIssues.length > 0 && (
          <div className="space-y-1 border-t border-white/10 pt-2">
            <div className="text-[11px] font-medium text-amber-200">Validation Log</div>
            {allIssues.map((issue, idx) => (
              <div
                key={`${issue.path}-${idx}`}
                className={`flex items-start gap-1.5 rounded border px-2 py-1 text-[10px] ${
                  issue.severity === 'error'
                    ? 'border-rose-400/35 bg-rose-950/50 text-rose-200'
                    : 'border-amber-400/35 bg-amber-950/40 text-amber-200'
                }`}
              >
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                <span>
                  {issue.path}: {issue.message}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Raw JSON gesture sequence tester */}
        <div className="space-y-1.5 border-t border-white/10 pt-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-200">Test JSON Sequence</span>
            <button
              type="button"
              onClick={handleLoadCurrentSample}
              className="text-[10px] text-sky-300 hover:underline"
            >
              Load {snapshot.language} sample
            </button>
          </div>
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            rows={7}
            spellCheck={false}
            className="font-mono-tabular w-full rounded border border-white/12 bg-black/40 p-2 text-[10px] leading-relaxed text-slate-200 outline-none focus:border-sky-300/60"
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleExecuteJson}
              className="flex items-center gap-1.5 rounded border border-sky-300/50 bg-sky-400/20 px-2.5 py-1 text-[11px] font-medium text-sky-100 transition hover:bg-sky-400/30"
            >
              <Play className="h-3 w-3" />
              <span>Validate &amp; Run</span>
            </button>
            {testResult && (
              <span
                className={`flex items-center gap-1 text-[10px] ${
                  testResult.ok ? 'text-sky-300' : 'text-rose-300'
                }`}
              >
                {testResult.ok ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" /> Executed
                  </>
                ) : (
                  'Validation failed'
                )}
              </span>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};
