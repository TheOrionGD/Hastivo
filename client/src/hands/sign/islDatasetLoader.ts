import { HandPoseSpec, PalmOrientation, SignGesture, SignLanguageId } from "../types";
import { NEUTRAL_HAND_POSE } from "./signLexicon";

export interface DatasetKeyframe {
  t: number;
  joints: {
    LeftArm?: [number, number, number];
    LeftForeArm?: [number, number, number];
    RightArm?: [number, number, number];
    RightForeArm?: [number, number, number];
  };
}

export interface DatasetTrajectoryAsset {
  assetId: string;
  gloss: string;
  sentence: string;
  language: string;
  durationMs: number;
  keyframes: DatasetKeyframe[];
}

interface DatasetFile {
  assets: DatasetTrajectoryAsset[];
}

let cachedAssetsPromise: Promise<DatasetTrajectoryAsset[]> | null = null;
let indexedByNormalizedKey: Map<string, DatasetTrajectoryAsset> | null = null;

function normalizeKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function loadIslDataset(): Promise<DatasetTrajectoryAsset[]> {
  if (cachedAssetsPromise) return cachedAssetsPromise;

  cachedAssetsPromise = fetch("/data/isl_experimental_trajectories.json")
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<DatasetFile>;
    })
    .then((data) => {
      const assets = Array.isArray(data?.assets) ? data.assets : [];
      const map = new Map<string, DatasetTrajectoryAsset>();
      for (const asset of assets) {
        if (asset.gloss) map.set(normalizeKey(asset.gloss), asset);
        if (asset.sentence) map.set(normalizeKey(asset.sentence), asset);
      }
      indexedByNormalizedKey = map;
      return assets;
    })
    .catch((err) => {
      console.warn("Failed to load ISL trajectory dataset:", err);
      indexedByNormalizedKey = new Map();
      return [];
    });

  return cachedAssetsPromise;
}

export function lookupDatasetTrajectory(query: string): DatasetTrajectoryAsset | null {
  if (!indexedByNormalizedKey) return null;
  const key = normalizeKey(query);
  if (!key) return null;
  return indexedByNormalizedKey.get(key) ?? null;
}

function buildPoseFromAimVector(
  aim: [number, number, number] | undefined,
  isLeft: boolean,
): HandPoseSpec {
  const base: HandPoseSpec = {
    palmOrientation: PalmOrientation.Forward,
    wristRotation: { ...NEUTRAL_HAND_POSE.wristRotation },
    fingers: {
      thumb: { ...NEUTRAL_HAND_POSE.fingers.thumb },
      index: { ...NEUTRAL_HAND_POSE.fingers.index },
      middle: { ...NEUTRAL_HAND_POSE.fingers.middle },
      ring: { ...NEUTRAL_HAND_POSE.fingers.ring },
      little: { ...NEUTRAL_HAND_POSE.fingers.little },
    },
  };

  if (!aim) return base;

  const [ax, ay, az] = aim;
  base.positionOffset = {
    x: (isLeft ? -0.04 : 0.04) + ax * 0.12,
    y: ay * 0.12,
    z: az * 0.08,
  };
  base.wristRotation = {
    flex: Math.max(-0.5, Math.min(0.5, -ay * 0.35)),
    deviation: Math.max(-0.35, Math.min(0.35, ax * 0.25)),
    twist: Math.max(-0.5, Math.min(0.5, (az - 0.5) * 0.3)),
  };
  return base;
}

export function trajectoryToSignGesture(asset: DatasetTrajectoryAsset): SignGesture {
  const kfs = Array.isArray(asset.keyframes) ? asset.keyframes : [];
  const midKf = kfs[Math.floor(kfs.length / 2)] ?? kfs[0];

  const leftHand = buildPoseFromAimVector(midKf?.joints?.LeftForeArm, true);
  const rightHand = buildPoseFromAimVector(midKf?.joints?.RightForeArm, false);

  return {
    gestureId: asset.assetId,
    label: asset.gloss || asset.sentence,
    language: SignLanguageId.ISL,
    durationMs: Math.max(700, asset.durationMs || 1100),
    leftHand,
    rightHand,
    description: asset.sentence,
  };
}
