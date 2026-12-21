/**
 * Core types, enums, structured sign-language gesture schemas, mechanical limits,
 * and stage configuration defaults for the Hastivo dual robotic hand avatar.
 */

export enum HandSide {
  Left = "left",
  Right = "right",
}

export enum FingerName {
  Thumb = "thumb",
  Index = "index",
  Middle = "middle",
  Ring = "ring",
  Little = "little",
}

export enum SignLanguageId {
  ISL = "ISL",
  ASL = "ASL",
}

export enum PalmOrientation {
  Forward = "forward",
  Backward = "backward",
  Inward = "inward",
  Outward = "outward",
  Up = "up",
  Down = "down",
}

export enum AnimationState {
  Idle = "idle",
  Transitioning = "transitioning",
  Holding = "holding",
  Interrupted = "interrupted",
  Unavailable = "unavailable",
  Error = "error",
}

export enum CameraView {
  Front = "front",
  ThreeQuarter = "three_quarter",
  Dorsal = "dorsal",
  LeftHand = "left_hand",
  RightHand = "right_hand",
}

export enum LightingMood {
  StudioSilver = "studio_silver",
  SoftIce = "soft_ice",
  CoolSlate = "cool_slate",
}

export interface FingerJointAngles {
  /** Normalized curl 0 (fully straight) to 1 (full mechanical fist curl). */
  curl: number;
  /** Abduction spread -1 (adducted inward) to +1 (fanned outward). */
  spread: number;
  /** Optional explicit joint flexion overrides in radians (within MECHANICAL_LIMITS). */
  mcpRad?: number;
  pipRad?: number;
  dipRad?: number;
}

export interface ThumbJointAngles {
  /** Opposition sweep across palm 0 (radial open) to 1 (full opposition). */
  opposition: number;
  /** Normalized flexion curl 0 (straight) to 1 (fully flexed). */
  curl: number;
  /** Abduction spread -1 (tucked) to +1 (abducted outward). */
  spread: number;
  /** Axial pronation/supination roll -1 to +1. */
  rotation: number;
  /** Optional explicit joint flexion overrides in radians. */
  mcpRad?: number;
  ipRad?: number;
}

export interface WristRotation {
  /** Flexion (+) / extension (-) in radians. */
  flex: number;
  /** Radial (+) / ulnar (-) deviation in radians. */
  deviation: number;
  /** Axial pronation/supination twist in radians. */
  twist: number;
}

export interface HandPoseSpec {
  palmOrientation: PalmOrientation;
  wristRotation: WristRotation;
  /** Optional subtle positional offset in meters for expressive sign trajectory (clamped tightly to keep composition balanced). */
  positionOffset?: { x: number; y: number; z: number };
  fingers: {
    thumb: ThumbJointAngles;
    index: FingerJointAngles;
    middle: FingerJointAngles;
    ring: FingerJointAngles;
    little: FingerJointAngles;
  };
}

export interface SignGesture {
  gestureId: string;
  language: SignLanguageId;
  name: string;
  gloss: string;
  category: "calibration" | "greeting" | "courtesy" | "common" | "number";
  description: string;
  /** Duration to hold the target sign pose in milliseconds. */
  duration: number;
  /** Transition interpolation duration into this sign in milliseconds. */
  transitionDuration: number;
  /** Whether both hands are required to execute this sign faithfully. */
  requiresBothHands: boolean;
  /** Dominant hand for single-handed signs (non-dominant relaxes or holds neutral). */
  dominantHand?: "left" | "right" | "both";
  /** Structured pose data for the left robotic hand. */
  leftHand: HandPoseSpec;
  /** Structured pose data for the right robotic hand. */
  rightHand: HandPoseSpec;
  /** Optional linguistic/contextual metadata. */
  metadata?: {
    nonManualNote?: string;
    region?: string;
    verified?: boolean;
    sourceNote?: string;
  };
}

export interface GestureSequence {
  language: SignLanguageId;
  sequenceId: string;
  label?: string;
  gestures: SignGesture[];
  returnToNeutral?: boolean;
}

export interface HandTransformConfig {
  posX: number;
  posY: number;
  posZ: number;
  /** Euler rotations in degrees for human-friendly configuration. */
  rotXDeg: number;
  rotYDeg: number;
  rotZDeg: number;
  scale: number;
  /** Configurable outward diagonal inclination (reference default: ~5°). */
  outwardTiltDeg: number;
  palmFacing: "forward" | "backward";
}

export interface DualHandTransformConfig {
  left: HandTransformConfig;
  right: HandTransformConfig;
}

/**
 * Default mirrored inward diagonal composition (/  \):
 * - Left hand sits in the left foreground (-0.165m), tilted -10° inward (fingers up-right, wrist lower-outer).
 * - Right hand sits in the right foreground (+0.165m), tilted +10° inward (fingers up-left, wrist lower-outer).
 * - Both palms face forward (+Z) directly toward the viewer, framing the robot torso clearly with zero clipping.
 */
export const DEFAULT_DUAL_HAND_TRANSFORM: DualHandTransformConfig = {
  left: {
    posX: -0.178,
    posY: 0.055,
    posZ: 0.005,
    rotXDeg: 12,
    rotYDeg: 0,
    rotZDeg: 0,
    scale: 0.78,
    outwardTiltDeg: -10,
    palmFacing: "forward",
  },
  right: {
    posX: 0.178,
    posY: 0.055,
    posZ: 0.005,
    rotXDeg: 12,
    rotYDeg: 0,
    rotZDeg: 0,
    scale: 0.78,
    outwardTiltDeg: -10,
    palmFacing: "forward",
  },
};

export interface AccentFinishPreset {
  id: string;
  label: string;
  shellHex: string;
  panelHex: string;
  trimHex: string;
  glowHex: string;
}

export const ACCENT_FINISH_PRESETS: AccentFinishPreset[] = [
  {
    id: "gunmetal_amber",
    label: "Gunmetal Core",
    shellHex: "#636e7a",
    panelHex: "#334250",
    trimHex: "#435566",
    glowHex: "#0ea5ff",
  },
  {
    id: "titanium_ice",
    label: "Titanium Ice",
    shellHex: "#8d9aa8",
    panelHex: "#495b6b",
    trimHex: "#64798c",
    glowHex: "#38bdf8",
  },
  {
    id: "obsidian_cyan",
    label: "Obsidian Cyan",
    shellHex: "#46505c",
    panelHex: "#25323e",
    trimHex: "#334556",
    glowHex: "#00d2ff",
  },
];

/**
 * Precision mechanical joint rotation limits (radians) preventing shell collision.
 */
export const MECHANICAL_LIMITS = {
  finger: {
    mcpMin: -0.16,
    mcpMax: 1.54,
    pipMin: -0.06,
    pipMax: 1.72,
    dipMin: -0.06,
    dipMax: 1.28,
    spreadMax: 0.36,
  },
  thumb: {
    opposeMin: 0.0,
    opposeMax: 1.0,
    mcpMin: -0.12,
    mcpMax: 1.12,
    ipMin: -0.08,
    ipMax: 1.28,
    spreadMax: 0.42,
    rollMax: 0.48,
  },
  wrist: {
    flexMin: -0.68,
    flexMax: 0.72,
    deviationMin: -0.38,
    deviationMax: 0.38,
    twistMin: -Math.PI,
    twistMax: Math.PI,
  },
  offset: {
    xMax: 0.19,
    yMax: 0.14,
    zMax: 0.14,
  },
  duration: {
    minMs: 120,
    maxMs: 12000,
    minTransitionMs: 60,
    maxTransitionMs: 4000,
  },
} as const;

export interface ValidationIssue {
  severity: "error" | "warning";
  path: string;
  message: string;
}

export interface GestureValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export interface RigValidationSummary {
  valid: boolean;
  handCount: number;
  totalFingers: number;
  leftDigitCount: number;
  rightDigitCount: number;
  leftThumbSign: number;
  rightThumbSign: number;
  leftSegmentsOk: boolean;
  rightSegmentsOk: boolean;
  warnings: string[];
}

export interface JointTelemetry {
  wrist: { flexDeg: number; deviationDeg: number; twistDeg: number };
  thumb: {
    opposition: number;
    curl: number;
    spread: number;
    rotation: number;
    mcpDeg: number;
    ipDeg: number;
  };
  index: { curl: number; spread: number; mcpDeg: number; pipDeg: number; dipDeg: number };
  middle: { curl: number; spread: number; mcpDeg: number; pipDeg: number; dipDeg: number };
  ring: { curl: number; spread: number; mcpDeg: number; pipDeg: number; dipDeg: number };
  little: { curl: number; spread: number; mcpDeg: number; pipDeg: number; dipDeg: number };
}

export interface SignEngineSnapshot {
  language: SignLanguageId;
  sequenceId: string | null;
  gestureId: string | null;
  gestureName: string;
  gloss: string;
  animationState: AnimationState;
  currentIndex: number;
  totalGestures: number;
  gestureElapsedMs: number;
  gestureDurationMs: number;
  sequenceProgress: number;
  unavailableReason: string | null;
  missingTokens: string[];
  validationIssues: ValidationIssue[];
  activeLeftPose: HandPoseSpec;
  activeRightPose: HandPoseSpec;
  leftJoints: JointTelemetry;
  rightJoints: JointTelemetry;
  transforms: DualHandTransformConfig;
  cameraView: CameraView;
  lightingMood: LightingMood;
  rigValidation: RigValidationSummary;
  isSpeaking: boolean;
  debugJointsVisible: boolean;
  reducedMotion: boolean;
}

export interface TranslateSignResponse {
  language: SignLanguageId;
  sequenceId: string;
  reply?: string;
  matchedTokens: string[];
  missingTokens: string[];
  gestureIds: string[];
  note?: string;
  error?: string;
}
