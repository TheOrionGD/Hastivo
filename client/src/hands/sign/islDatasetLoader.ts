import {
  HandPoseSpec,
  MECHANICAL_LIMITS,
  PalmOrientation,
  SignGesture,
  SignLanguageId,
} from "../types";
import { NEUTRAL_HAND_POSE } from "./signLexicon";

export interface DatasetHandState {
  palmOrientation: string;
  wristRotation: {
    flex: number;
    deviation: number;
    twist: number;
  };
  fingers: {
    thumb: { opposition: number; curl: number; spread: number; rotation: number };
    index: { curl: number; spread: number };
    middle: { curl: number; spread: number };
    ring: { curl: number; spread: number };
    little: { curl: number; spread: number };
  };
}

export interface DatasetKeyframe {
  t: number;
  joints: {
    LeftArm?: [number, number, number];
    LeftForeArm?: [number, number, number];
    RightArm?: [number, number, number];
    RightForeArm?: [number, number, number];
  };
  hands?: {
    left?: DatasetHandState;
    right?: DatasetHandState;
  };
}

export interface DatasetTrajectoryAsset {
  assetId: string;
  gloss: string;
  aliases?: string[];
  sentence?: string;
  folderName?: string;
  language: string;
  durationMs: number;
  validationStatus?: string;
  linguisticValidation?: string;
  provenance?: {
    source?: string;
    sampleId?: string;
    folder?: string;
    signerId?: string | null;
    licence?: string;
  };
  quality?: {
    missingHandRatio?: number;
    missingBodyRatio?: number;
    frameCount?: number;
    keyframeCount?: number;
    hasLeftHand?: boolean;
    hasRightHand?: boolean;
  };
  keyframes: DatasetKeyframe[];
}

export interface FingerspellingLetterAsset {
  letter: string;
  assetId: string;
  language: string;
  durationMs: number;
  validationStatus?: string;
  linguisticValidation?: string;
  requiresBothHands?: boolean;
  provenance?: {
    source?: string;
    segmentId?: string;
    startFrame?: number;
    endFrame?: number;
    qualityScore?: number;
    totalSourceOccurrences?: number;
  };
  hands?: {
    left?: DatasetHandState;
    right?: DatasetHandState;
  };
}

interface SentenceDatasetFile {
  schemaVersion?: string;
  assets: DatasetTrajectoryAsset[];
}

interface WordDatasetFile {
  schemaVersion?: string;
  assets: DatasetTrajectoryAsset[];
}

interface FingerspellingDatasetFile {
  schemaVersion?: string;
  letters: Record<string, FingerspellingLetterAsset>;
}

const VALID_PALMS = new Set<string>(Object.values(PalmOrientation));

let cachedLoadPromise: Promise<void> | null = null;
let sentenceMap: Map<string, DatasetTrajectoryAsset> | null = null;
let wordMap: Map<string, DatasetTrajectoryAsset> | null = null;
let letterMap: Map<string, FingerspellingLetterAsset> | null = null;

function clamp(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

function normalizeKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isIslDatasetLoaded(): boolean {
  return sentenceMap !== null && wordMap !== null && letterMap !== null;
}

export function getIslDatasetStats(): {
  sentenceCount: number;
  wordCount: number;
  letterCount: number;
} {
  return {
    sentenceCount: sentenceMap?.size ?? 0,
    wordCount: wordMap?.size ?? 0,
    letterCount: letterMap?.size ?? 0,
  };
}

export async function loadIslDataset(): Promise<void> {
  if (cachedLoadPromise) return cachedLoadPromise;

  const loadSentences = fetch("/data/isl_experimental_trajectories.json")
    .then((res) => (res.ok ? (res.json() as Promise<SentenceDatasetFile>) : null))
    .then((data) => {
      const map = new Map<string, DatasetTrajectoryAsset>();
      for (const asset of data?.assets ?? []) {
        if (asset.gloss) map.set(normalizeKey(asset.gloss), asset);
        if (asset.sentence) map.set(normalizeKey(asset.sentence), asset);
      }
      sentenceMap = map;
    })
    .catch((err) => {
      console.warn("Failed to load ISL sentence dataset:", err);
      sentenceMap = new Map();
    });

  const loadWords = fetch("/data/isl_word_trajectories.json")
    .then((res) => (res.ok ? (res.json() as Promise<WordDatasetFile>) : null))
    .then((data) => {
      const map = new Map<string, DatasetTrajectoryAsset>();
      for (const asset of data?.assets ?? []) {
        if (asset.gloss) map.set(normalizeKey(asset.gloss), asset);
        for (const alias of asset.aliases ?? []) {
          map.set(normalizeKey(alias), asset);
        }
      }
      wordMap = map;
    })
    .catch((err) => {
      console.warn("Failed to load ISL word dataset:", err);
      wordMap = new Map();
    });

  const loadLetters = fetch("/data/isl_fingerspelling_letters.json")
    .then((res) => (res.ok ? (res.json() as Promise<FingerspellingDatasetFile>) : null))
    .then((data) => {
      const map = new Map<string, FingerspellingLetterAsset>();
      const letters = data?.letters ?? {};
      for (const [k, asset] of Object.entries(letters)) {
        map.set(k.toUpperCase(), asset);
      }
      letterMap = map;
    })
    .catch((err) => {
      console.warn("Failed to load ISL fingerspelling dataset:", err);
      letterMap = new Map();
    });

  cachedLoadPromise = Promise.all([loadSentences, loadWords, loadLetters]).then(() => undefined);
  return cachedLoadPromise;
}

/** Tier 1: Exact sentence-level ISL-CSLTR pose trajectory match. */
export function lookupSentenceTrajectory(query: string): DatasetTrajectoryAsset | null {
  if (!sentenceMap) return null;
  const key = normalizeKey(query);
  if (!key) return null;
  return sentenceMap.get(key) ?? null;
}

/** Backwards-compatible alias for Tier 1 sentence lookup. */
export function lookupDatasetTrajectory(query: string): DatasetTrajectoryAsset | null {
  return lookupSentenceTrajectory(query);
}

/** Tier 2: Exact single-word ISL-CSLTR pose trajectory match. */
export function lookupWordTrajectory(word: string): DatasetTrajectoryAsset | null {
  if (!wordMap) return null;
  const key = normalizeKey(word);
  if (!key) return null;
  return wordMap.get(key) ?? null;
}

/** Tier 3: Exact genuine ISL-Fingerspelling alphabet letter (A-Z). */
export function lookupFingerspellingLetter(char: string): FingerspellingLetterAsset | null {
  if (!letterMap) return null;
  const c = char.trim().toUpperCase();
  if (c.length !== 1 || c < "A" || c > "Z") return null;
  return letterMap.get(c) ?? null;
}

function cloneNeutralPose(): HandPoseSpec {
  return {
    palmOrientation: NEUTRAL_HAND_POSE.palmOrientation,
    wristRotation: { ...NEUTRAL_HAND_POSE.wristRotation },
    fingers: {
      thumb: { ...NEUTRAL_HAND_POSE.fingers.thumb },
      index: { ...NEUTRAL_HAND_POSE.fingers.index },
      middle: { ...NEUTRAL_HAND_POSE.fingers.middle },
      ring: { ...NEUTRAL_HAND_POSE.fingers.ring },
      little: { ...NEUTRAL_HAND_POSE.fingers.little },
    },
  };
}

function buildHandPoseFromKeyframe(
  handData: DatasetHandState | undefined,
  aim: [number, number, number] | undefined,
  isLeft: boolean,
): HandPoseSpec {
  const base = cloneNeutralPose();
  const W = MECHANICAL_LIMITS.wrist;
  const O = MECHANICAL_LIMITS.offset;

  if (handData) {
    base.palmOrientation = VALID_PALMS.has(handData.palmOrientation)
      ? (handData.palmOrientation as PalmOrientation)
      : PalmOrientation.Forward;

    base.wristRotation = {
      flex: clamp(handData.wristRotation.flex, W.flexMin, W.flexMax),
      deviation: clamp(handData.wristRotation.deviation, W.deviationMin, W.deviationMax),
      twist: clamp(handData.wristRotation.twist, W.twistMin, W.twistMax),
    };

    base.fingers = {
      thumb: {
        opposition: clamp(handData.fingers.thumb.opposition, 0, 1),
        curl: clamp(handData.fingers.thumb.curl, -0.1, 1),
        spread: clamp(handData.fingers.thumb.spread, -1, 1),
        rotation: clamp(handData.fingers.thumb.rotation, -1, 1),
      },
      index: {
        curl: clamp(handData.fingers.index.curl, -0.1, 1),
        spread: clamp(handData.fingers.index.spread, -1, 1),
      },
      middle: {
        curl: clamp(handData.fingers.middle.curl, -0.1, 1),
        spread: clamp(handData.fingers.middle.spread, -1, 1),
      },
      ring: {
        curl: clamp(handData.fingers.ring.curl, -0.1, 1),
        spread: clamp(handData.fingers.ring.spread, -1, 1),
      },
      little: {
        curl: clamp(handData.fingers.little.curl, -0.1, 1),
        spread: clamp(handData.fingers.little.spread, -1, 1),
      },
    };
  }

  if (aim) {
    const [ax, ay, az] = aim;
    base.positionOffset = {
      x: clamp((isLeft ? -0.02 : 0.02) + ax * 0.1, -O.xMax, O.xMax),
      y: clamp(ay * 0.1, -O.yMax, O.yMax),
      z: clamp(az * 0.06, -O.zMax, O.zMax),
    };
  }

  return base;
}

/**
 * Converts a single midpoint keyframe into a validator-compliant SignGesture.
 */
export function trajectoryToSignGesture(asset: DatasetTrajectoryAsset): SignGesture {
  const kfs = Array.isArray(asset.keyframes) ? asset.keyframes : [];
  const midKf = kfs[Math.floor(kfs.length / 2)] ?? kfs[0];
  const duration = clamp(
    Math.round(asset.durationMs || 1100),
    MECHANICAL_LIMITS.duration.minMs,
    MECHANICAL_LIMITS.duration.maxMs,
  );
  const transitionDuration = clamp(
    240,
    MECHANICAL_LIMITS.duration.minTransitionMs,
    MECHANICAL_LIMITS.duration.maxTransitionMs,
  );

  const label = asset.sentence || asset.folderName || asset.gloss;
  const sourceRef = asset.provenance?.sampleId || asset.provenance?.folder || asset.assetId;

  return {
    gestureId: asset.assetId,
    language: SignLanguageId.ISL,
    name: label,
    gloss: asset.gloss || label.toUpperCase(),
    category: "common",
    description: label,
    duration,
    transitionDuration,
    requiresBothHands: Boolean(asset.quality?.hasLeftHand && asset.quality?.hasRightHand),
    dominantHand:
      asset.quality?.hasLeftHand && asset.quality?.hasRightHand
        ? "both"
        : asset.quality?.hasLeftHand
          ? "left"
          : "right",
    leftHand: buildHandPoseFromKeyframe(midKf?.hands?.left, midKf?.joints?.LeftForeArm, true),
    rightHand: buildHandPoseFromKeyframe(midKf?.hands?.right, midKf?.joints?.RightForeArm, false),
    metadata: {
      verified: false,
      sourceNote: `${asset.provenance?.source ?? "ISL-CSLTR"} (${sourceRef}) — ${asset.validationStatus ?? "EXPERIMENTAL_POSE_TRAJECTORY"}`,
    },
  };
}

/**
 * Converts ALL sampled keyframes (real MediaPipe hand + arm action points) of a
 * sentence or word dataset trajectory into validator-compliant SignGesture objects.
 */
export function trajectoryToGestureSequence(asset: DatasetTrajectoryAsset): SignGesture[] {
  const kfs = Array.isArray(asset.keyframes) ? asset.keyframes : [];
  if (kfs.length <= 1) {
    return [trajectoryToSignGesture(asset)];
  }

  const maxPoints = 8;
  const step = Math.max(1, Math.floor(kfs.length / maxPoints));
  const sampled: DatasetKeyframe[] = [];
  for (let i = 0; i < kfs.length; i += step) {
    sampled.push(kfs[i]!);
  }
  if (sampled[sampled.length - 1] !== kfs[kfs.length - 1]) {
    sampled.push(kfs[kfs.length - 1]!);
  }

  const totalMs = clamp(
    Math.round(asset.durationMs || 1400),
    MECHANICAL_LIMITS.duration.minMs,
    MECHANICAL_LIMITS.duration.maxMs,
  );
  const perPointMs = clamp(
    Math.round(totalMs / sampled.length),
    MECHANICAL_LIMITS.duration.minMs,
    MECHANICAL_LIMITS.duration.maxMs,
  );
  const transitionMs = clamp(
    Math.round(perPointMs * 0.55),
    MECHANICAL_LIMITS.duration.minTransitionMs,
    Math.min(400, MECHANICAL_LIMITS.duration.maxTransitionMs),
  );

  const label = asset.sentence || asset.folderName || asset.gloss;
  const sourceRef = asset.provenance?.sampleId || asset.provenance?.folder || asset.assetId;

  return sampled.map((kf, idx) => ({
    gestureId: `${asset.assetId}_pt_${idx}`,
    language: SignLanguageId.ISL,
    name: label,
    gloss: asset.gloss || label.toUpperCase(),
    category: "common",
    description: `${label} (keyframe ${idx + 1}/${sampled.length})`,
    duration: perPointMs,
    transitionDuration: transitionMs,
    requiresBothHands: Boolean(kf.hands?.left && kf.hands?.right),
    dominantHand:
      kf.hands?.left && kf.hands?.right ? "both" : kf.hands?.left ? "left" : "right",
    leftHand: buildHandPoseFromKeyframe(kf.hands?.left, kf.joints?.LeftForeArm, true),
    rightHand: buildHandPoseFromKeyframe(kf.hands?.right, kf.joints?.RightForeArm, false),
    metadata: {
      verified: false,
      sourceNote: `${asset.provenance?.source ?? "ISL-CSLTR"} (${sourceRef}) — keyframe ${idx + 1}/${sampled.length}`,
    },
  }));
}

/**
 * Converts a genuine ISL-Fingerspelling alphabet letter (A-Z) into a
 * validator-compliant SignGesture with full provenance.
 */
export function letterToSignGesture(asset: FingerspellingLetterAsset): SignGesture {
  const duration = clamp(
    Math.round(asset.durationMs || 480),
    MECHANICAL_LIMITS.duration.minMs,
    MECHANICAL_LIMITS.duration.maxMs,
  );
  const transitionDuration = clamp(
    140,
    MECHANICAL_LIMITS.duration.minTransitionMs,
    MECHANICAL_LIMITS.duration.maxTransitionMs,
  );

  return {
    gestureId: asset.assetId,
    language: SignLanguageId.ISL,
    name: `Letter ${asset.letter}`,
    gloss: `CHAR_${asset.letter}`,
    category: "common",
    description: `Genuine ISL fingerspelling letter ${asset.letter}`,
    duration,
    transitionDuration,
    requiresBothHands: Boolean(asset.requiresBothHands),
    dominantHand: asset.requiresBothHands
      ? "both"
      : asset.hands?.left
        ? "left"
        : "right",
    leftHand: buildHandPoseFromKeyframe(asset.hands?.left, undefined, true),
    rightHand: buildHandPoseFromKeyframe(asset.hands?.right, undefined, false),
    metadata: {
      verified: false,
      sourceNote: `${asset.provenance?.source ?? "ISL-Fingerspelling"} (${asset.provenance?.segmentId ?? asset.assetId}) — ${asset.validationStatus ?? "EXPERIMENTAL_FINGERSPELLING_POSE"}`,
    },
  };
}
