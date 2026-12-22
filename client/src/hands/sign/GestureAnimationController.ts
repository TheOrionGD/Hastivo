/**
 * GestureAnimationController: Performs smooth, synchronized two-hand pose
 * interpolation with dynamic palm and wrist motion trajectories that move
 * alongside every sign conversion instead of keeping palms fixed in place.
 */

import {
  FingerJointAngles,
  HandPoseSpec,
  MECHANICAL_LIMITS,
  SignGesture,
  ThumbJointAngles,
  WristRotation,
} from "../types";
import { LeftHandRig } from "../rigs/LeftHandRig";
import { RightHandRig } from "../rigs/RightHandRig";

export interface ActiveGestureMotionMeta {
  gestureId: string;
  category: SignGesture["category"];
  dominantHand?: "left" | "right" | "both";
  requiresBothHands: boolean;
}

interface MotionDelta {
  x: number;
  y: number;
  z: number;
  flex: number;
  deviation: number;
  twist: number;
}

const ZERO_DELTA: MotionDelta = { x: 0, y: 0, z: 0, flex: 0, deviation: 0, twist: 0 };

function easeOutCubic(t: number): number {
  const k = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - k, 3);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpFinger(a: FingerJointAngles, b: FingerJointAngles, t: number): FingerJointAngles {
  const out: FingerJointAngles = {
    curl: lerp(a.curl, b.curl, t),
    spread: lerp(a.spread, b.spread, t),
  };
  if (a.mcpRad !== undefined || b.mcpRad !== undefined) {
    out.mcpRad = lerp(a.mcpRad ?? a.curl * 1.44, b.mcpRad ?? b.curl * 1.44, t);
  }
  if (a.pipRad !== undefined || b.pipRad !== undefined) {
    out.pipRad = lerp(a.pipRad ?? a.curl * 1.66, b.pipRad ?? b.curl * 1.66, t);
  }
  if (a.dipRad !== undefined || b.dipRad !== undefined) {
    out.dipRad = lerp(a.dipRad ?? a.curl * 1.18, b.dipRad ?? b.curl * 1.18, t);
  }
  return out;
}

function lerpThumb(a: ThumbJointAngles, b: ThumbJointAngles, t: number): ThumbJointAngles {
  const out: ThumbJointAngles = {
    opposition: lerp(a.opposition, b.opposition, t),
    curl: lerp(a.curl, b.curl, t),
    spread: lerp(a.spread, b.spread, t),
    rotation: lerp(a.rotation, b.rotation, t),
  };
  if (a.mcpRad !== undefined || b.mcpRad !== undefined) {
    out.mcpRad = lerp(a.mcpRad ?? a.curl * 0.94, b.mcpRad ?? b.curl * 0.94, t);
  }
  if (a.ipRad !== undefined || b.ipRad !== undefined) {
    out.ipRad = lerp(a.ipRad ?? a.curl * 1.12, b.ipRad ?? b.curl * 1.12, t);
  }
  return out;
}

function lerpWrist(a: WristRotation, b: WristRotation, t: number): WristRotation {
  return {
    flex: lerp(a.flex, b.flex, t),
    deviation: lerp(a.deviation, b.deviation, t),
    twist: lerp(a.twist, b.twist, t),
  };
}

function clonePose(pose: HandPoseSpec): HandPoseSpec {
  return {
    palmOrientation: pose.palmOrientation,
    wristRotation: { ...pose.wristRotation },
    ...(pose.positionOffset ? { positionOffset: { ...pose.positionOffset } } : {}),
    fingers: {
      thumb: { ...pose.fingers.thumb },
      index: { ...pose.fingers.index },
      middle: { ...pose.fingers.middle },
      ring: { ...pose.fingers.ring },
      little: { ...pose.fingers.little },
    },
  };
}

function interpolatePose(from: HandPoseSpec, to: HandPoseSpec, t: number): HandPoseSpec {
  const fromOff = from.positionOffset ?? { x: 0, y: 0, z: 0 };
  const toOff = to.positionOffset ?? { x: 0, y: 0, z: 0 };

  return {
    palmOrientation: t >= 0.2 ? to.palmOrientation : from.palmOrientation,
    wristRotation: lerpWrist(from.wristRotation, to.wristRotation, t),
    positionOffset: {
      x: lerp(fromOff.x, toOff.x, t),
      y: lerp(fromOff.y, toOff.y, t),
      z: lerp(fromOff.z, toOff.z, t),
    },
    fingers: {
      thumb: lerpThumb(from.fingers.thumb, to.fingers.thumb, t),
      index: lerpFinger(from.fingers.index, to.fingers.index, t),
      middle: lerpFinger(from.fingers.middle, to.fingers.middle, t),
      ring: lerpFinger(from.fingers.ring, to.fingers.ring, t),
      little: lerpFinger(from.fingers.little, to.fingers.little, t),
    },
  };
}

function addMotionDelta(pose: HandPoseSpec, d: MotionDelta): HandPoseSpec {
  const baseOff = pose.positionOffset ?? { x: 0, y: 0, z: 0 };
  const LO = MECHANICAL_LIMITS.offset;
  const LW = MECHANICAL_LIMITS.wrist;

  return {
    palmOrientation: pose.palmOrientation,
    wristRotation: {
      flex: clamp(pose.wristRotation.flex + d.flex, LW.flexMin, LW.flexMax),
      deviation: clamp(
        pose.wristRotation.deviation + d.deviation,
        LW.deviationMin,
        LW.deviationMax,
      ),
      twist: clamp(pose.wristRotation.twist + d.twist, LW.twistMin, LW.twistMax),
    },
    positionOffset: {
      x: clamp(baseOff.x + d.x, -LO.xMax, LO.xMax),
      y: clamp(baseOff.y + d.y, -LO.yMax, LO.yMax),
      z: clamp(baseOff.z + d.z, -LO.zMax, LO.zMax),
    },
    fingers: pose.fingers,
  };
}

function computeGestureMotion(
  meta: ActiveGestureMotionMeta | null,
  side: "left" | "right",
  motionTimeSec: number,
  arc: number,
  reducedMotion: boolean,
): MotionDelta {
  if (reducedMotion) return ZERO_DELTA;

  const isRight = side === "right";
  const sign = isRight ? 1 : -1;
  const id = meta?.gestureId ?? "";
  const isNeutral = !meta || id.endsWith("_neutral");

  // Subtle calm rest sway when idle in neutral so palms do not look dead-locked
  if (isNeutral) {
    return {
      x: Math.sin(motionTimeSec * 0.9) * 0.004 * sign,
      y: Math.sin(motionTimeSec * 1.15) * 0.005,
      z: Math.sin(motionTimeSec * 0.75) * 0.004,
      flex: Math.sin(motionTimeSec * 1.15) * 0.025 + arc * 0.06,
      deviation: Math.sin(motionTimeSec * 0.9) * 0.02,
      twist: Math.sin(motionTimeSec * 0.7) * 0.025,
    };
  }

  const dom = meta.dominantHand ?? (meta.requiresBothHands ? "both" : "right");
  const isActive = dom === "both" || dom === side;

  // Non-dominant hand gracefully softens lower & slightly back while dominant hand signs
  if (!isActive) {
    return {
      x: -sign * 0.012,
      y: -0.024 + Math.sin(motionTimeSec * 1.2) * 0.005,
      z: -0.028,
      flex: 0.06 + Math.sin(motionTimeSec * 1.1) * 0.02,
      deviation: -0.04,
      twist: 0.05,
    };
  }

  // Transition lift/arc shared across active signing hands
  const arcX = -sign * 0.014 * arc;
  const arcY = 0.026 * arc;
  const arcZ = 0.024 * arc;
  const arcFlex = -0.1 * arc;
  const arcTwist = 0.08 * arc;

  // Sign-specific dynamic palm & wrist choreography synced with conversion
  if (id.endsWith("_hello")) {
    const wave = Math.sin(motionTimeSec * 4.4);
    return {
      x: arcX + sign * (0.018 + wave * 0.032),
      y: arcY + 0.034 + Math.abs(wave) * 0.008,
      z: arcZ + 0.038,
      flex: arcFlex - 0.08,
      deviation: wave * 0.22,
      twist: wave * 0.14,
    };
  }

  if (id.endsWith("_yes")) {
    const nod = Math.sin(motionTimeSec * 5.0);
    return {
      x: arcX - sign * 0.015,
      y: arcY + 0.016 + nod * 0.022,
      z: arcZ + 0.048,
      flex: arcFlex + 0.06 + nod * 0.26,
      deviation: 0,
      twist: 0.04,
    };
  }

  if (id.endsWith("_no")) {
    const shake = Math.sin(motionTimeSec * 5.2);
    return {
      x: arcX + shake * 0.032,
      y: arcY + 0.024,
      z: arcZ + 0.046,
      flex: arcFlex - 0.04,
      deviation: shake * 0.12,
      twist: shake * 0.24,
    };
  }

  if (id.endsWith("_thank_you")) {
    const glide = (Math.sin(motionTimeSec * 2.6) + 1) * 0.5;
    return {
      x: arcX - sign * 0.016,
      y: arcY + 0.024 - glide * 0.012,
      z: arcZ + 0.024 + glide * 0.048,
      flex: arcFlex + 0.08 + glide * 0.14,
      deviation: 0,
      twist: 0.06,
    };
  }

  if (id.endsWith("_please")) {
    const a = motionTimeSec * 3.1;
    return {
      x: arcX + Math.cos(a) * 0.024 * sign,
      y: arcY + 0.014 + Math.sin(a) * 0.02,
      z: arcZ + 0.04,
      flex: arcFlex + Math.sin(a) * 0.08,
      deviation: Math.cos(a) * 0.08,
      twist: Math.cos(a) * 0.1,
    };
  }

  if (id.endsWith("_welcome")) {
    const sweep = Math.sin(motionTimeSec * 2.4);
    return {
      x: arcX - sign * (0.015 + sweep * 0.026),
      y: arcY + 0.022 + sweep * 0.018,
      z: arcZ + 0.036 + sweep * 0.018,
      flex: arcFlex + 0.06 - sweep * 0.09,
      deviation: sweep * 0.08,
      twist: 0.1,
    };
  }

  if (id.endsWith("_namaste")) {
    const bow = Math.sin(motionTimeSec * 2.2);
    return {
      x: arcX - sign * 0.022,
      y: arcY + 0.01 - Math.abs(bow) * 0.006,
      z: arcZ + 0.026 + bow * 0.008,
      flex: arcFlex + 0.04 + bow * 0.06,
      deviation: 0.03,
      twist: 0.03,
    };
  }

  if (id.endsWith("_help")) {
    const lift = (Math.sin(motionTimeSec * 2.8) + 1) * 0.5;
    return {
      x: arcX - sign * 0.012,
      y: arcY + (isRight ? 0.016 : -0.006) + lift * 0.028,
      z: arcZ + 0.034 + lift * 0.014,
      flex: arcFlex + (isRight ? -0.05 : 0.06),
      deviation: 0.04,
      twist: isRight ? -0.06 : 0.08,
    };
  }

  if (id.endsWith("_friend")) {
    const bounce = Math.sin(motionTimeSec * 3.8);
    return {
      x: arcX - sign * (0.02 + bounce * 0.008),
      y: arcY + 0.016 + bounce * 0.016,
      z: arcZ + 0.036,
      flex: arcFlex + bounce * 0.12,
      deviation: 0.04,
      twist: bounce * 0.08,
    };
  }

  if (id.endsWith("_i_love_you")) {
    const sway = Math.sin(motionTimeSec * 2.6);
    return {
      x: arcX + sway * 0.022,
      y: arcY + 0.03 + Math.abs(sway) * 0.01,
      z: arcZ + 0.05,
      flex: arcFlex - 0.06,
      deviation: sway * 0.1,
      twist: sway * 0.1,
    };
  }

  if (meta.category === "number") {
    const stepMap: Record<string, number> = {
      one: 0,
      two: 1,
      three: 2,
      four: 3,
      five: 4,
    };
    const key = id.split("_").pop() ?? "one";
    const step = stepMap[key] ?? 0;
    const pulse = Math.sin(motionTimeSec * 2.5);
    return {
      x: arcX + sign * (-0.028 + step * 0.014) + pulse * 0.006,
      y: arcY + 0.022 + step * 0.008 + pulse * 0.009,
      z: arcZ + 0.052 + pulse * 0.008,
      flex: arcFlex - 0.06 + pulse * 0.06,
      deviation: (step - 2) * 0.035 + pulse * 0.04,
      twist: arcTwist * 0.6 + pulse * 0.05,
    };
  }

  if (id.endsWith("_index_pointing")) {
    const pointPulse = Math.sin(motionTimeSec * 3.0);
    return {
      x: arcX - sign * 0.018 + pointPulse * 0.008,
      y: arcY + 0.034 + pointPulse * 0.012,
      z: arcZ + 0.056 + pointPulse * 0.012,
      flex: arcFlex - 0.08 + pointPulse * 0.07,
      deviation: pointPulse * 0.06,
      twist: 0.05,
    };
  }

  // Preserve pure extracted biomechanics for dataset-derived gestures (no synthetic poise)
  if (
    id.startsWith("isl_csltr_pose:") ||
    id.startsWith("isl_csltr_word:") ||
    id.startsWith("isl_fs:")
  ) {
    return ZERO_DELTA;
  }

  // Calibration & general signs: present palm smoothly forward with expressive wrist poise
  const poise = Math.sin(motionTimeSec * 2.1);
  return {
    x: arcX - sign * 0.014 + poise * 0.008 * sign,
    y: arcY + 0.02 + poise * 0.012,
    z: arcZ + 0.038 + poise * 0.01,
    flex: arcFlex + poise * 0.09,
    deviation: poise * 0.06,
    twist: arcTwist + poise * 0.09,
  };
}

export class GestureAnimationController {
  private readonly leftRig: LeftHandRig;
  private readonly rightRig: RightHandRig;

  private fromLeft: HandPoseSpec;
  private fromRight: HandPoseSpec;
  private toLeft: HandPoseSpec;
  private toRight: HandPoseSpec;
  private activeLeft: HandPoseSpec;
  private activeRight: HandPoseSpec;
  private activeMeta: ActiveGestureMotionMeta | null = null;

  private transitionDurationMs = 380;
  private transitionElapsedMs = 380;
  private motionTimeSec = 0;
  private isTransitioning = false;
  private manualOverride = false;

  constructor(leftRig: LeftHandRig, rightRig: RightHandRig, neutralPose: HandPoseSpec) {
    this.leftRig = leftRig;
    this.rightRig = rightRig;
    this.fromLeft = clonePose(neutralPose);
    this.fromRight = clonePose(neutralPose);
    this.toLeft = clonePose(neutralPose);
    this.toRight = clonePose(neutralPose);
    this.activeLeft = clonePose(neutralPose);
    this.activeRight = clonePose(neutralPose);
  }

  public beginTransition(
    leftPose: HandPoseSpec,
    rightPose: HandPoseSpec,
    durationMs: number,
    reducedMotion: boolean,
    meta?: ActiveGestureMotionMeta | null,
  ): void {
    this.manualOverride = false;
    this.fromLeft = clonePose(this.activeLeft);
    this.fromRight = clonePose(this.activeRight);
    this.toLeft = clonePose(leftPose);
    this.toRight = clonePose(rightPose);
    this.activeMeta = meta ?? null;
    this.transitionDurationMs = reducedMotion ? 100 : Math.max(80, durationMs);
    this.transitionElapsedMs = 0;
    this.motionTimeSec = 0;
    this.isTransitioning = true;
  }

  public setManualOverride(enabled: boolean): void {
    this.manualOverride = enabled;
    if (enabled) {
      this.isTransitioning = false;
    }
  }

  public getIsTransitioning(): boolean {
    return this.isTransitioning;
  }

  public getActivePoses(): { left: HandPoseSpec; right: HandPoseSpec } {
    if (this.manualOverride) {
      return {
        left: this.leftRig.getPose(),
        right: this.rightRig.getPose(),
      };
    }
    return {
      left: clonePose(this.activeLeft),
      right: clonePose(this.activeRight),
    };
  }

  public interruptToNeutral(neutralPose: HandPoseSpec, reducedMotion: boolean): void {
    this.beginTransition(neutralPose, neutralPose, reducedMotion ? 80 : 280, reducedMotion, null);
  }

  public update(deltaSec: number, reducedMotion: boolean): void {
    if (!this.manualOverride) {
      this.motionTimeSec += deltaSec;
      let arc = 0;

      if (this.isTransitioning) {
        this.transitionElapsedMs += deltaSec * 1000;
        const rawT = clamp(this.transitionElapsedMs / this.transitionDurationMs, 0, 1);
        arc = Math.sin(Math.PI * rawT);

        if (rawT >= 1) {
          this.activeLeft = clonePose(this.toLeft);
          this.activeRight = clonePose(this.toRight);
          this.isTransitioning = false;
        } else {
          const eased = easeOutCubic(rawT);
          this.activeLeft = interpolatePose(this.fromLeft, this.toLeft, eased);
          this.activeRight = interpolatePose(this.fromRight, this.toRight, eased);
        }
      }

      const leftDelta = computeGestureMotion(
        this.activeMeta,
        "left",
        this.motionTimeSec,
        arc,
        reducedMotion,
      );
      const rightDelta = computeGestureMotion(
        this.activeMeta,
        "right",
        this.motionTimeSec,
        arc,
        reducedMotion,
      );

      this.leftRig.setPose(addMotionDelta(this.activeLeft, leftDelta));
      this.rightRig.setPose(addMotionDelta(this.activeRight, rightDelta));
    }

    const damping = reducedMotion ? 22 : 11.5;
    this.leftRig.update(deltaSec, damping);
    this.rightRig.update(deltaSec, damping);
  }
}
