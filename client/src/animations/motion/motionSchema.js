/**
 * HASTIVO — Versioned ISL Motion Schema & Asset Registry (HST-016).
 *
 * Strictly separates:
 *   - VALIDATED_ISL_MOCAP         (human-validated, provenance-backed ISL motion capture)
 *   - EXPERIMENTAL_POSE_TRAJECTORY (genuine ISL video pose extraction, awaiting ISL linguist sign-off)
 *   - PROCEDURAL_GESTURE          (hand-authored kinematic poses in avatarGestures.js)
 *   - UNSUPPORTED_GLOSS           (explicitly rejected, never substituted)
 */

export const MOTION_SCHEMA_VERSION = "2.0.0";

export const MOTION_CATEGORIES = Object.freeze({
  VALIDATED_ISL_MOCAP: "VALIDATED_ISL_MOCAP",
  EXPERIMENTAL_POSE_TRAJECTORY: "EXPERIMENTAL_POSE_TRAJECTORY",
  PROCEDURAL_GESTURE: "PROCEDURAL_GESTURE",
  UNSUPPORTED_GLOSS: "UNSUPPORTED_GLOSS",
});

export function validateMotionAsset(asset) {
  const errors = [];
  if (!asset || typeof asset !== "object")
    return { valid: false, errors: ["INVALID_ASSET_OBJECT"] };
  if (!asset.assetId && !asset.gloss) errors.push("MISSING_ASSET_ID");
  if (!asset.gloss || typeof asset.gloss !== "string") errors.push("MISSING_GLOSS");
  if (!asset.language) errors.push("MISSING_LANGUAGE");
  if (typeof asset.durationMs !== "number" || asset.durationMs <= 0)
    errors.push("INVALID_DURATION_MS");
  if (!asset.provenance || !asset.provenance.source) errors.push("MISSING_PROVENANCE");
  if (!asset.provenance?.licence && !asset.provenance?.license) errors.push("MISSING_LICENSE");
  if (!Array.isArray(asset.keyframes) || asset.keyframes.length === 0)
    errors.push("EMPTY_KEYFRAMES");
  if (
    asset.validationStatus &&
    !Object.values(MOTION_CATEGORIES).includes(asset.validationStatus)
  ) {
    errors.push("INVALID_VALIDATION_STATUS");
  }
  return { valid: errors.length === 0, errors };
}

export function interpolateKeyframes(keyframes, progress) {
  if (!Array.isArray(keyframes) || keyframes.length === 0) return null;
  const t = Math.max(0, Math.min(1, Number(progress) || 0));
  if (keyframes.length === 1) return keyframes[0].joints || {};

  const scaled = t * (keyframes.length - 1);
  const idx0 = Math.floor(scaled);
  const idx1 = Math.min(keyframes.length - 1, idx0 + 1);
  const alpha = scaled - idx0;

  const j0 = keyframes[idx0].joints || {};
  const j1 = keyframes[idx1].joints || {};
  const allJoints = new Set([...Object.keys(j0), ...Object.keys(j1)]);
  const out = {};

  for (const joint of allJoints) {
    const a = j0[joint] || [0, 0, 0];
    const b = j1[joint] || a;
    out[joint] = [
      a[0] + (b[0] - a[0]) * alpha,
      a[1] + (b[1] - a[1]) * alpha,
      a[2] + (b[2] - a[2]) * alpha,
    ];
  }
  return out;
}

// Authoritative registry: ONLY human-validated ISL motion-capture assets belong here.
const VALIDATED_MOTION_REGISTRY = new Map();

// Experimental pose trajectories extracted from genuine CC-BY-4.0 ISL video datasets (e.g., ISL-CSLTR).
// Kept strictly separate from VALIDATED_ISL_MOCAP until certified by a qualified ISL specialist.
const EXPERIMENTAL_TRAJECTORY_REGISTRY = new Map();

export function registerExperimentalPoseTrajectory(asset) {
  const check = validateMotionAsset(asset);
  if (!check.valid) return { registered: false, errors: check.errors };
  const key = String(asset.gloss).trim().toUpperCase();
  EXPERIMENTAL_TRAJECTORY_REGISTRY.set(key, {
    ...asset,
    validationStatus: MOTION_CATEGORIES.EXPERIMENTAL_POSE_TRAJECTORY,
  });
  return { registered: true, gloss: key };
}

export function resolveSignMotion(gloss, { allowExperimental = false } = {}) {
  const key = String(gloss || "")
    .trim()
    .toUpperCase();
  if (!key) {
    return {
      supported: false,
      category: MOTION_CATEGORIES.UNSUPPORTED_GLOSS,
      reason: "EMPTY_GLOSS",
      gloss: key,
      asset: null,
    };
  }

  const validated = VALIDATED_MOTION_REGISTRY.get(key);
  if (validated) {
    return {
      supported: true,
      category: MOTION_CATEGORIES.VALIDATED_ISL_MOCAP,
      reason: "OK",
      gloss: key,
      asset: validated,
    };
  }

  if (allowExperimental) {
    const exp = EXPERIMENTAL_TRAJECTORY_REGISTRY.get(key);
    if (exp) {
      return {
        supported: true,
        category: MOTION_CATEGORIES.EXPERIMENTAL_POSE_TRAJECTORY,
        reason: "EXPERIMENTAL_UNVALIDATED_TRAJECTORY",
        gloss: key,
        asset: exp,
      };
    }
  }

  return {
    supported: false,
    category: MOTION_CATEGORIES.UNSUPPORTED_GLOSS,
    reason: "MISSING_MOTION_DATA",
    gloss: key,
    asset: null,
    message: `No validated ISL motion-capture asset registered for gloss '${key}'.`,
  };
}

export function getMotionRegistryStats() {
  return {
    schemaVersion: MOTION_SCHEMA_VERSION,
    validatedMotionCount: VALIDATED_MOTION_REGISTRY.size,
    experimentalTrajectoryCount: EXPERIMENTAL_TRAJECTORY_REGISTRY.size,
    registeredGlosses: Array.from(VALIDATED_MOTION_REGISTRY.keys()),
    experimentalGlosses: Array.from(EXPERIMENTAL_TRAJECTORY_REGISTRY.keys()),
  };
}
