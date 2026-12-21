/**
 * GestureDataValidator: Validates incoming structured GestureSequence and
 * SignGesture payloads before rendering, plus physical 3D rig invariants.
 * Never silently replaces invalid or missing signs with fabricated defaults.
 */

import {
  FingerName,
  GestureSequence,
  GestureValidationResult,
  HandPoseSpec,
  MECHANICAL_LIMITS,
  PalmOrientation,
  RigValidationSummary,
  SignGesture,
  SignLanguageId,
  ValidationIssue,
} from "../types";
import { RoboticHandModelData } from "../models/RoboticHandModel";

const VALID_LANGUAGES = new Set<string>(Object.values(SignLanguageId));
const VALID_PALM_ORIENTATIONS = new Set<string>(Object.values(PalmOrientation));
const NON_THUMB_FINGERS: Array<Exclude<FingerName, FingerName.Thumb>> = [
  FingerName.Index,
  FingerName.Middle,
  FingerName.Ring,
  FingerName.Little,
];

function isFiniteNum(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function validateHandPose(pose: unknown, path: string, issues: ValidationIssue[]): void {
  if (!pose || typeof pose !== "object") {
    issues.push({
      severity: "error",
      path,
      message: "Hand pose configuration is missing or not an object.",
    });
    return;
  }
  const p = pose as Partial<HandPoseSpec>;

  if (!p.palmOrientation || !VALID_PALM_ORIENTATIONS.has(p.palmOrientation)) {
    issues.push({
      severity: "error",
      path: `${path}.palmOrientation`,
      message: `Invalid palmOrientation "${String(p.palmOrientation)}". Expected one of: ${Array.from(VALID_PALM_ORIENTATIONS).join(", ")}.`,
    });
  }

  if (!p.wristRotation || typeof p.wristRotation !== "object") {
    issues.push({
      severity: "error",
      path: `${path}.wristRotation`,
      message: "Missing wristRotation object.",
    });
  } else {
    const L = MECHANICAL_LIMITS.wrist;
    const { flex, deviation, twist } = p.wristRotation;
    if (!isFiniteNum(flex)) {
      issues.push({
        severity: "error",
        path: `${path}.wristRotation.flex`,
        message: "wrist flex must be a finite number.",
      });
    } else if (flex < L.flexMin || flex > L.flexMax) {
      issues.push({
        severity: "warning",
        path: `${path}.wristRotation.flex`,
        message: `wrist flex (${flex}) exceeds mechanical limit [${L.flexMin}, ${L.flexMax}] and will be clamped.`,
      });
    }
    if (!isFiniteNum(deviation)) {
      issues.push({
        severity: "error",
        path: `${path}.wristRotation.deviation`,
        message: "wrist deviation must be a finite number.",
      });
    } else if (deviation < L.deviationMin || deviation > L.deviationMax) {
      issues.push({
        severity: "warning",
        path: `${path}.wristRotation.deviation`,
        message: `wrist deviation (${deviation}) exceeds mechanical limit [${L.deviationMin}, ${L.deviationMax}] and will be clamped.`,
      });
    }
    if (!isFiniteNum(twist)) {
      issues.push({
        severity: "error",
        path: `${path}.wristRotation.twist`,
        message: "wrist twist must be a finite number.",
      });
    } else if (twist < L.twistMin || twist > L.twistMax) {
      issues.push({
        severity: "warning",
        path: `${path}.wristRotation.twist`,
        message: `wrist twist (${twist}) exceeds [-π, π] and will be clamped.`,
      });
    }
  }

  if (!p.fingers || typeof p.fingers !== "object") {
    issues.push({ severity: "error", path: `${path}.fingers`, message: "Missing fingers object." });
    return;
  }

  // Validate thumb
  const thumb = p.fingers.thumb;
  if (!thumb || typeof thumb !== "object") {
    issues.push({
      severity: "error",
      path: `${path}.fingers.thumb`,
      message: "Missing thumb configuration.",
    });
  } else {
    if (!isFiniteNum(thumb.opposition) || thumb.opposition < 0 || thumb.opposition > 1) {
      issues.push({
        severity: "error",
        path: `${path}.fingers.thumb.opposition`,
        message: "thumb opposition must be between 0 and 1.",
      });
    }
    if (!isFiniteNum(thumb.curl) || thumb.curl < -0.1 || thumb.curl > 1) {
      issues.push({
        severity: "error",
        path: `${path}.fingers.thumb.curl`,
        message: "thumb curl must be between -0.1 and 1.",
      });
    }
    if (!isFiniteNum(thumb.spread) || thumb.spread < -1 || thumb.spread > 1) {
      issues.push({
        severity: "error",
        path: `${path}.fingers.thumb.spread`,
        message: "thumb spread must be between -1 and 1.",
      });
    }
    if (!isFiniteNum(thumb.rotation) || thumb.rotation < -1 || thumb.rotation > 1) {
      issues.push({
        severity: "error",
        path: `${path}.fingers.thumb.rotation`,
        message: "thumb rotation must be between -1 and 1.",
      });
    }
    if (
      thumb.mcpRad !== undefined &&
      (!isFiniteNum(thumb.mcpRad) ||
        thumb.mcpRad < MECHANICAL_LIMITS.thumb.mcpMin ||
        thumb.mcpRad > MECHANICAL_LIMITS.thumb.mcpMax)
    ) {
      issues.push({
        severity: "warning",
        path: `${path}.fingers.thumb.mcpRad`,
        message: "thumb mcpRad outside mechanical limit; will be clamped.",
      });
    }
    if (
      thumb.ipRad !== undefined &&
      (!isFiniteNum(thumb.ipRad) ||
        thumb.ipRad < MECHANICAL_LIMITS.thumb.ipMin ||
        thumb.ipRad > MECHANICAL_LIMITS.thumb.ipMax)
    ) {
      issues.push({
        severity: "warning",
        path: `${path}.fingers.thumb.ipRad`,
        message: "thumb ipRad outside mechanical limit; will be clamped.",
      });
    }
  }

  // Validate 4 non-thumb fingers
  for (const name of NON_THUMB_FINGERS) {
    const f = p.fingers[name];
    if (!f || typeof f !== "object") {
      issues.push({
        severity: "error",
        path: `${path}.fingers.${name}`,
        message: `Missing ${name} finger configuration.`,
      });
      continue;
    }
    if (!isFiniteNum(f.curl) || f.curl < -0.1 || f.curl > 1) {
      issues.push({
        severity: "error",
        path: `${path}.fingers.${name}.curl`,
        message: `${name} curl must be between -0.1 and 1.`,
      });
    }
    if (!isFiniteNum(f.spread) || f.spread < -1 || f.spread > 1) {
      issues.push({
        severity: "error",
        path: `${path}.fingers.${name}.spread`,
        message: `${name} spread must be between -1 and 1.`,
      });
    }
    if (
      f.mcpRad !== undefined &&
      (!isFiniteNum(f.mcpRad) ||
        f.mcpRad < MECHANICAL_LIMITS.finger.mcpMin ||
        f.mcpRad > MECHANICAL_LIMITS.finger.mcpMax)
    ) {
      issues.push({
        severity: "warning",
        path: `${path}.fingers.${name}.mcpRad`,
        message: `${name} mcpRad outside mechanical limit; will be clamped.`,
      });
    }
    if (
      f.pipRad !== undefined &&
      (!isFiniteNum(f.pipRad) ||
        f.pipRad < MECHANICAL_LIMITS.finger.pipMin ||
        f.pipRad > MECHANICAL_LIMITS.finger.pipMax)
    ) {
      issues.push({
        severity: "warning",
        path: `${path}.fingers.${name}.pipRad`,
        message: `${name} pipRad outside mechanical limit; will be clamped.`,
      });
    }
    if (
      f.dipRad !== undefined &&
      (!isFiniteNum(f.dipRad) ||
        f.dipRad < MECHANICAL_LIMITS.finger.dipMin ||
        f.dipRad > MECHANICAL_LIMITS.finger.dipMax)
    ) {
      issues.push({
        severity: "warning",
        path: `${path}.fingers.${name}.dipRad`,
        message: `${name} dipRad outside mechanical limit; will be clamped.`,
      });
    }
  }
}

export function validateSignGesture(
  gesture: unknown,
  expectedLanguage?: SignLanguageId,
  basePath = "gesture",
): GestureValidationResult {
  const issues: ValidationIssue[] = [];
  if (!gesture || typeof gesture !== "object") {
    return {
      valid: false,
      issues: [
        { severity: "error", path: basePath, message: "Gesture payload must be an object." },
      ],
    };
  }

  const g = gesture as Partial<SignGesture>;

  if (typeof g.gestureId !== "string" || !g.gestureId.trim()) {
    issues.push({
      severity: "error",
      path: `${basePath}.gestureId`,
      message: "gestureId must be a non-empty string.",
    });
  }

  if (!g.language || !VALID_LANGUAGES.has(g.language)) {
    issues.push({
      severity: "error",
      path: `${basePath}.language`,
      message: `Invalid language "${String(g.language)}". Expected ISL or ASL.`,
    });
  } else if (expectedLanguage && g.language !== expectedLanguage) {
    issues.push({
      severity: "error",
      path: `${basePath}.language`,
      message: `Language mismatch: gesture is "${g.language}" but active language is "${expectedLanguage}". Do not mix sign languages.`,
    });
  }

  if (
    !isFiniteNum(g.duration) ||
    g.duration < MECHANICAL_LIMITS.duration.minMs ||
    g.duration > MECHANICAL_LIMITS.duration.maxMs
  ) {
    issues.push({
      severity: "error",
      path: `${basePath}.duration`,
      message: `duration must be between ${MECHANICAL_LIMITS.duration.minMs}ms and ${MECHANICAL_LIMITS.duration.maxMs}ms.`,
    });
  }

  if (g.transitionDuration !== undefined) {
    if (
      !isFiniteNum(g.transitionDuration) ||
      g.transitionDuration < MECHANICAL_LIMITS.duration.minTransitionMs ||
      g.transitionDuration > MECHANICAL_LIMITS.duration.maxTransitionMs
    ) {
      issues.push({
        severity: "error",
        path: `${basePath}.transitionDuration`,
        message: `transitionDuration must be between ${MECHANICAL_LIMITS.duration.minTransitionMs}ms and ${MECHANICAL_LIMITS.duration.maxTransitionMs}ms.`,
      });
    }
  }

  // Require both hands when requiresBothHands is true, otherwise require both keys to be explicit
  if (g.requiresBothHands) {
    if (!g.leftHand || !g.rightHand) {
      issues.push({
        severity: "error",
        path: basePath,
        message: "Two-handed gesture requires both leftHand and rightHand configurations.",
      });
    }
  }

  validateHandPose(g.leftHand, `${basePath}.leftHand`, issues);
  validateHandPose(g.rightHand, `${basePath}.rightHand`, issues);

  return {
    valid: !issues.some((i) => i.severity === "error"),
    issues,
  };
}

export function validateGestureSequence(
  sequence: unknown,
  expectedLanguage?: SignLanguageId,
): GestureValidationResult {
  const issues: ValidationIssue[] = [];
  if (!sequence || typeof sequence !== "object") {
    return {
      valid: false,
      issues: [
        { severity: "error", path: "sequence", message: "Sequence payload must be an object." },
      ],
    };
  }

  const seq = sequence as Partial<GestureSequence>;

  if (typeof seq.sequenceId !== "string" || !seq.sequenceId.trim()) {
    issues.push({
      severity: "error",
      path: "sequenceId",
      message: "sequenceId must be a non-empty string.",
    });
  }

  if (!seq.language || !VALID_LANGUAGES.has(seq.language)) {
    issues.push({
      severity: "error",
      path: "language",
      message: "Sequence language must be ISL or ASL.",
    });
  } else if (expectedLanguage && seq.language !== expectedLanguage) {
    issues.push({
      severity: "error",
      path: "language",
      message: `Sequence language "${seq.language}" does not match active language "${expectedLanguage}".`,
    });
  }

  if (!Array.isArray(seq.gestures) || seq.gestures.length === 0) {
    issues.push({
      severity: "error",
      path: "gestures",
      message: "gestures must be a non-empty array.",
    });
    return { valid: false, issues };
  }

  seq.gestures.forEach((g, idx) => {
    const res = validateSignGesture(
      g,
      (seq.language as SignLanguageId) ?? expectedLanguage,
      `gestures[${idx}]`,
    );
    issues.push(...res.issues);
  });

  return {
    valid: !issues.some((i) => i.severity === "error"),
    issues,
  };
}

export function validateRoboticRig(
  left: RoboticHandModelData,
  right: RoboticHandModelData,
): RigValidationSummary {
  const warnings: string[] = [];
  const names = Object.values(FingerName);

  const leftDigits = names.filter((n) => Boolean(left.digits[n])).length;
  const rightDigits = names.filter((n) => Boolean(right.digits[n])).length;

  const leftSegmentsOk =
    left.digits[FingerName.Thumb].segmentCount === 2 &&
    left.digits[FingerName.Index].segmentCount === 3 &&
    left.digits[FingerName.Middle].segmentCount === 3 &&
    left.digits[FingerName.Ring].segmentCount === 3 &&
    left.digits[FingerName.Little].segmentCount === 3;

  const rightSegmentsOk =
    right.digits[FingerName.Thumb].segmentCount === 2 &&
    right.digits[FingerName.Index].segmentCount === 3 &&
    right.digits[FingerName.Middle].segmentCount === 3 &&
    right.digits[FingerName.Ring].segmentCount === 3 &&
    right.digits[FingerName.Little].segmentCount === 3;

  if (leftDigits !== 5 || rightDigits !== 5)
    warnings.push("Each hand must contain exactly 5 digits.");
  if (left.thumbSideSign !== -1 || right.thumbSideSign !== 1)
    warnings.push("Thumb handedness orientation mismatch.");
  if (!leftSegmentsOk || !rightSegmentsOk)
    warnings.push("Segment count invariant failed (2 thumb / 3 finger).");

  return {
    valid: warnings.length === 0,
    handCount: 2,
    totalFingers: leftDigits + rightDigits,
    leftDigitCount: leftDigits,
    rightDigitCount: rightDigits,
    leftThumbSign: left.thumbSideSign,
    rightThumbSign: right.thumbSideSign,
    leftSegmentsOk,
    rightSegmentsOk,
    warnings,
  };
}
