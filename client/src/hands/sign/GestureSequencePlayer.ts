/**
 * GestureSequencePlayer: Executes ordered multi-sign sequences:
 *   Sign 1 -> Transition -> Sign 2 -> Transition -> Sign 3 -> (optional Neutral)
 * Preserves exact sequence order, reports progress, and handles clean interruption.
 */

import { AnimationState, GestureSequence, SignGesture } from '../types';

export interface SequenceCallbacks {
  onStartGesture: (gesture: SignGesture, index: number, total: number) => void;
  onEnterHold: (gesture: SignGesture) => void;
  onSequenceComplete: (sequenceId: string, returnToNeutral: boolean) => void;
  onInterrupted: () => void;
}

export class GestureSequencePlayer {
  private sequence: GestureSequence | null = null;
  private index = 0;
  private phase: 'idle' | 'transitioning' | 'holding' = 'idle';
  private phaseElapsedMs = 0;
  private totalDurationMs = 0;
  private totalElapsedMs = 0;
  private readonly callbacks: SequenceCallbacks;

  constructor(callbacks: SequenceCallbacks) {
    this.callbacks = callbacks;
  }

  public play(sequence: GestureSequence): void {
    if (sequence.gestures.length === 0) return;
    this.sequence = sequence;
    this.index = 0;
    this.totalElapsedMs = 0;
    this.totalDurationMs = sequence.gestures.reduce(
      (sum, g) => sum + (g.transitionDuration ?? 380) + g.duration,
      0,
    );
    this.startCurrentGesture();
  }

  private startCurrentGesture(): void {
    if (!this.sequence) return;
    const g = this.sequence.gestures[this.index];
    this.phase = 'transitioning';
    this.phaseElapsedMs = 0;
    this.callbacks.onStartGesture(g, this.index, this.sequence.gestures.length);
  }

  public interrupt(): void {
    if (this.sequence || this.phase !== 'idle') {
      this.sequence = null;
      this.phase = 'idle';
      this.phaseElapsedMs = 0;
      this.totalElapsedMs = 0;
      this.totalDurationMs = 0;
      this.callbacks.onInterrupted();
    }
  }

  public update(deltaSec: number): void {
    if (!this.sequence || this.phase === 'idle') return;
    const dtMs = deltaSec * 1000;
    this.phaseElapsedMs += dtMs;
    this.totalElapsedMs += dtMs;

    const current = this.sequence.gestures[this.index];
    const transitionMs = current.transitionDuration ?? 380;

    if (this.phase === 'transitioning') {
      if (this.phaseElapsedMs >= transitionMs) {
        this.phase = 'holding';
        this.phaseElapsedMs = 0;
        this.callbacks.onEnterHold(current);
      }
      return;
    }

    if (this.phase === 'holding') {
      if (this.phaseElapsedMs >= current.duration) {
        if (this.index + 1 < this.sequence.gestures.length) {
          this.index += 1;
          this.startCurrentGesture();
        } else {
          const completedId = this.sequence.sequenceId;
          const returnToNeutral = Boolean(this.sequence.returnToNeutral);
          this.sequence = null;
          this.phase = 'idle';
          this.phaseElapsedMs = 0;
          this.totalElapsedMs = this.totalDurationMs;
          this.callbacks.onSequenceComplete(completedId, returnToNeutral);
        }
      }
    }
  }

  public getStatus(): {
    sequenceId: string | null;
    currentGesture: SignGesture | null;
    currentIndex: number;
    totalGestures: number;
    phase: AnimationState;
    gestureElapsedMs: number;
    gestureDurationMs: number;
    sequenceProgress: number;
  } {
    if (!this.sequence) {
      return {
        sequenceId: null,
        currentGesture: null,
        currentIndex: 0,
        totalGestures: 0,
        phase: AnimationState.Idle,
        gestureElapsedMs: 0,
        gestureDurationMs: 0,
        sequenceProgress: 0,
      };
    }

    const g = this.sequence.gestures[this.index];
    const phase =
      this.phase === 'transitioning'
        ? AnimationState.Transitioning
        : this.phase === 'holding'
          ? AnimationState.Holding
          : AnimationState.Idle;

    return {
      sequenceId: this.sequence.sequenceId,
      currentGesture: g,
      currentIndex: this.index,
      totalGestures: this.sequence.gestures.length,
      phase,
      gestureElapsedMs: Math.round(this.phaseElapsedMs),
      gestureDurationMs:
        this.phase === 'transitioning' ? g.transitionDuration ?? 380 : g.duration,
      sequenceProgress:
        this.totalDurationMs > 0
          ? Math.min(1, this.totalElapsedMs / this.totalDurationMs)
          : 0,
    };
  }
}
