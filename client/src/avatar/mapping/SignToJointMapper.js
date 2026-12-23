import { JOINT_LIMITS } from "../rig/rigConstants";

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function normalizeHandPose(handData, side = "right") {
  if (!handData) return null;
  const wrist = handData.wristRotation || [0, 0, 0];
  const palm = handData.palmOrientation || [0, 0, 0];
  const fingers = handData.fingers || {};
  const mirrorSign = side === "left" ? -1 : 1;

  const mapFinger = (name) => {
    const f = fingers[name];
    if (typeof f === "number") {
      const flex = clamp(f * 1.4, JOINT_LIMITS.fingerFlexMin, JOINT_LIMITS.fingerFlexMax);
      return { proximal: flex, middle: flex * 0.85, distal: flex * 0.6, spread: 0, opposition: 0 };
    }
    if (f && typeof f === "object") {
      const flex = clamp(
        f.flex ?? f.curl ?? 0,
        JOINT_LIMITS.fingerFlexMin,
        JOINT_LIMITS.fingerFlexMax,
      );
      return {
        proximal: flex,
        middle: clamp(
          f.middle ?? flex * 0.85,
          JOINT_LIMITS.fingerFlexMin,
          JOINT_LIMITS.fingerFlexMax,
        ),
        distal: clamp(
          f.distal ?? flex * 0.6,
          JOINT_LIMITS.fingerFlexMin,
          JOINT_LIMITS.fingerFlexMax,
        ),
        spread: clamp(f.spread ?? 0, -JOINT_LIMITS.fingerSpreadMax, JOINT_LIMITS.fingerSpreadMax),
        opposition:
          name === "thumb"
            ? clamp(f.opposition ?? 0, JOINT_LIMITS.thumbOppMin, JOINT_LIMITS.thumbOppMax)
            : 0,
      };
    }
    return { proximal: 0, middle: 0, distal: 0, spread: 0, opposition: 0 };
  };

  // Support both { flex, deviation, twist } (ISL dataset schema) and { x, y, z } / [x, y, z]
  const wristX = Array.isArray(wrist) ? wrist[0] || 0 : (wrist.flex ?? wrist.x ?? 0);
  const wristY = Array.isArray(wrist) ? wrist[1] || 0 : (wrist.twist ?? wrist.y ?? 0) * mirrorSign;
  const wristZ = Array.isArray(wrist)
    ? wrist[2] || 0
    : (wrist.deviation ?? wrist.z ?? 0) * mirrorSign;

  const palmVec =
    typeof palm === "string"
      ? { x: 0, y: 0, z: 0, label: palm }
      : {
          x: Array.isArray(palm) ? palm[0] || 0 : palm.x || 0,
          y: Array.isArray(palm) ? palm[1] || 0 : palm.y || 0,
          z: Array.isArray(palm) ? palm[2] || 0 : palm.z || 0,
        };

  return {
    wrist: {
      x: clamp(wristX, JOINT_LIMITS.wristFlexMin, JOINT_LIMITS.wristFlexMax),
      y: clamp(wristY, -Math.PI, Math.PI),
      z: clamp(wristZ, -JOINT_LIMITS.wristDevMax, JOINT_LIMITS.wristDevMax),
    },
    palm: palmVec,
    fingers: {
      thumb: mapFinger("thumb"),
      index: mapFinger("index"),
      middle: mapFinger("middle"),
      ring: mapFinger("ring"),
      little: mapFinger("little"),
    },
  };
}

/**
 * Resolves a backend animationSequence against loaded ISL datasets.
 * Never fabricates gestures for missing glosses; marks them as "unsupported".
 */
export function mapSequenceToJoints(animationSequence = [], datasets) {
  const t0 = performance.now();
  const wordAssets = datasets?.words?.assets || [];
  const expAssets = datasets?.experimental?.assets || [];
  const letterMap = datasets?.fingerspelling?.letters || {};

  const resolved = animationSequence.map((token, idx) => {
    const rawGloss = typeof token === "string" ? token : token?.gloss || "";
    const gloss = rawGloss.trim().toUpperCase();
    const durationMs = Math.max(200, Number(token?.durationMs) || 800);
    const transitionMs = Math.max(0, Number(token?.transitionMs) || 150);
    const hand = token?.hand || "R";

    // 0. Prefer backend-resolved kinematics when present and mechanically valid
    if (
      token &&
      typeof token === "object" &&
      token.kinematics?.status === "resolved" &&
      Array.isArray(token.kinematics.keyframes) &&
      token.kinematics.keyframes.length > 0
    ) {
      const kfs = token.kinematics.keyframes;
      const mapBackendHand = (h) => {
        if (!h) return null;
        const mapF = (name) => {
          const f = h.fingers?.[name] || {};
          return {
            proximal: clamp(f.mcp ?? 0, JOINT_LIMITS.fingerFlexMin, JOINT_LIMITS.fingerFlexMax),
            middle: clamp(f.pip ?? 0, JOINT_LIMITS.fingerFlexMin, JOINT_LIMITS.fingerFlexMax),
            distal: clamp(f.dip ?? 0, JOINT_LIMITS.fingerFlexMin, JOINT_LIMITS.fingerFlexMax),
            spread: clamp(
              f.spread ?? 0,
              -JOINT_LIMITS.fingerSpreadMax,
              JOINT_LIMITS.fingerSpreadMax,
            ),
          };
        };
        return {
          wrist: {
            x: clamp(h.wrist?.flex ?? 0, JOINT_LIMITS.wristFlexMin, JOINT_LIMITS.wristFlexMax),
            y: clamp(h.wrist?.deviation ?? 0, -JOINT_LIMITS.wristDevMax, JOINT_LIMITS.wristDevMax),
            z: clamp(h.wrist?.rotation ?? 0, -JOINT_LIMITS.wristDevMax, JOINT_LIMITS.wristDevMax),
          },
          palm: { x: h.palm?.x ?? 0, y: h.palm?.y ?? 0, z: h.palm?.z ?? 0 },
          fingers: {
            thumb: mapF("thumb"),
            index: mapF("index"),
            middle: mapF("middle"),
            ring: mapF("ring"),
            little: mapF("little"),
          },
        };
      };
      return {
        sequenceIndex: token.sequenceIndex ?? idx,
        gloss,
        hand,
        durationMs,
        transitionMs,
        resolutionStatus: "resolved",
        sourceTier: token.kinematics.sourceTier || "backend_kinematics",
        validationStatus: token.kinematics.linguisticValidation || "unverified",
        keyframes: kfs.map((kf) => ({
          t: durationMs > 0 ? Math.min(1, Math.max(0, (kf.timeMs ?? 0) / durationMs)) : 0,
          left: mapBackendHand(kf.left),
          right: mapBackendHand(kf.right),
        })),
      };
    }

    // 1. Exact word trajectory lookup
    let asset = wordAssets.find(
      (a) =>
        a.gloss?.toUpperCase() === gloss ||
        (Array.isArray(a.aliases) && a.aliases.some((al) => al.toUpperCase() === gloss)),
    );
    let sourceTier = asset ? "word_trajectory" : null;

    // 2. Exact experimental trajectory lookup
    if (!asset) {
      asset = expAssets.find((a) => a.gloss?.toUpperCase() === gloss);
      if (asset) sourceTier = "experimental_trajectory";
    }

    // 3. Fingerspelling letter lookup
    if (!asset && gloss.length === 1 && letterMap[gloss]) {
      const letterAsset = letterMap[gloss];
      sourceTier = "fingerspelling_letter";
      return {
        sequenceIndex: token?.sequenceIndex ?? idx,
        gloss,
        hand: letterAsset.requiresBothHands ? "BOTH" : hand,
        durationMs: letterAsset.durationMs || durationMs,
        transitionMs,
        resolutionStatus: "resolved",
        sourceTier,
        validationStatus: letterAsset.validationStatus || "unvalidated",
        keyframes: [
          {
            t: 0,
            left: normalizeHandPose(letterAsset.hands?.left, "left"),
            right: normalizeHandPose(letterAsset.hands?.right, "right"),
          },
          {
            t: 1,
            left: normalizeHandPose(letterAsset.hands?.left, "left"),
            right: normalizeHandPose(letterAsset.hands?.right, "right"),
          },
        ],
      };
    }

    if (!asset || !Array.isArray(asset.keyframes) || asset.keyframes.length === 0) {
      return {
        sequenceIndex: token?.sequenceIndex ?? idx,
        gloss,
        hand,
        durationMs,
        transitionMs,
        resolutionStatus: "unsupported",
        sourceTier: "none",
        validationStatus: "missing_trajectory",
        keyframes: [],
      };
    }

    const totalFrames = asset.keyframes.length;
    const mappedKeyframes = asset.keyframes.map((kf, kIdx) => {
      const leftPose = normalizeHandPose(kf.hands?.left, "left");
      const rightPose = normalizeHandPose(kf.hands?.right, "right");
      if (leftPose && Array.isArray(kf.joints?.LeftForeArm)) {
        leftPose.forearmAim = kf.joints.LeftForeArm;
      }
      if (rightPose && Array.isArray(kf.joints?.RightForeArm)) {
        rightPose.forearmAim = kf.joints.RightForeArm;
      }
      return {
        t: typeof kf.t === "number" ? kf.t : totalFrames > 1 ? kIdx / (totalFrames - 1) : 0,
        left: leftPose,
        right: rightPose,
      };
    });

    const hasLeft = mappedKeyframes.some((kf) => kf.left !== null);
    const hasRight = mappedKeyframes.some((kf) => kf.right !== null);
    const resolvedHand = hasLeft && hasRight ? "BOTH" : hasLeft ? "L" : hasRight ? "R" : hand;

    return {
      sequenceIndex: token?.sequenceIndex ?? idx,
      gloss,
      hand: resolvedHand,
      durationMs: asset.durationMs || durationMs,
      transitionMs,
      resolutionStatus: "resolved",
      sourceTier,
      validationStatus: asset.validationStatus || "experimental",
      keyframes: mappedKeyframes,
    };
  });

  const t1 = performance.now();
  return {
    items: resolved,
    mappingDurationMs: Math.round((t1 - t0) * 100) / 100,
    unsupportedGlosses: resolved
      .filter((r) => r.resolutionStatus === "unsupported")
      .map((r) => r.gloss),
  };
}
