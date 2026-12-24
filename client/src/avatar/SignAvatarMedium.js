/**
 * SignAvatarMedium — Bidirectional Intermediate Medium
 * Connects Hastivo System Services (ISL Trajectories/Glosses/Landmarks) <-> 3D Avatar (simax_interpreter.glb).
 *
 * 1. Text-to-Sign: Translates SignToJointMapper / PlaybackController hand poses into Mixamo bone targets.
 * 2. Sign-to-Text: Extracts normalized pose/landmark payloads for backend prediction services.
 */

const FINGER_MAP = [
  ["thumb", "Thumb"],
  ["index", "Index"],
  ["middle", "Middle"],
  ["ring", "Ring"],
  ["little", "Pinky"],
];

function finite(v, fallback = 0) {
  return Number.isFinite(v) ? v : fallback;
}

function mapSideToMixamo(handPose, side, targets) {
  const isLeft = side === "left";
  const prefix = isLeft ? "left" : "right";
  const mirror = isLeft ? -1 : 1;

  if (!handPose) {
    // Neutral relaxed arm-down offset when this hand is inactive
    targets[`${prefix}Arm`] = [0.15, 0, isLeft ? 1.15 : -1.15];
    targets[`${prefix}ForeArm`] = [-0.25, 0, 0];
    targets[`${prefix}Hand`] = [0, 0, 0];
    for (const [, mixamoFinger] of FINGER_MAP) {
      targets[`${prefix}${mixamoFinger}1`] = [0.08, 0, 0];
      targets[`${prefix}${mixamoFinger}2`] = [0.1, 0, 0];
      targets[`${prefix}${mixamoFinger}3`] = [0.08, 0, 0];
    }
    return;
  }

  // Upper arm & forearm positioning from forearmAim / elbowFlex / forearmPronation
  const aim = Array.isArray(handPose.forearmAim) ? handPose.forearmAim : null;
  const elbowFlex = finite(handPose.elbowFlex, 0);
  const pronation = finite(handPose.forearmPronation, 0);

  if (aim && aim.length === 3) {
    const ax = finite(aim[0]);
    const ay = finite(aim[1]);
    const az = finite(aim[2]);
    targets[`${prefix}Arm`] = [
      -0.45 - ay * 0.45,
      ax * 0.35 * mirror,
      (isLeft ? 0.55 : -0.55) + az * 0.25 * mirror,
    ];
    targets[`${prefix}ForeArm`] = [
      -0.95 - elbowFlex * 0.55,
      pronation * 0.5 * mirror,
      ax * 0.2,
    ];
  } else {
    targets[`${prefix}Arm`] = [-0.45, -0.15 * mirror, isLeft ? 0.55 : -0.55];
    targets[`${prefix}ForeArm`] = [-0.95 - elbowFlex * 0.55, pronation * 0.5 * mirror, 0];
  }

  // Wrist & palm orientation
  const wrist = handPose.wrist || {};
  const palm = handPose.palm || {};
  targets[`${prefix}Hand`] = [
    finite(wrist.x) + finite(palm.x) * 0.25,
    (finite(wrist.y) + finite(palm.y) * 0.25) * mirror,
    (finite(wrist.z) + finite(palm.z) * 0.25) * mirror,
  ];

  // Articulated 30-joint finger mapping
  const fingers = handPose.fingers || {};
  for (const [srcName, mixamoFinger] of FINGER_MAP) {
    const f = fingers[srcName] || {};
    const prox = finite(f.proximal);
    const mid = finite(f.middle, prox * 0.85);
    const dist = finite(f.distal, prox * 0.6);
    const spread = finite(f.spread) * mirror;
    const opp = srcName === "thumb" ? finite(f.opposition) * mirror : 0;

    targets[`${prefix}${mixamoFinger}1`] = [prox, opp, spread];
    targets[`${prefix}${mixamoFinger}2`] = [mid, 0, 0];
    targets[`${prefix}${mixamoFinger}3`] = [dist, 0, 0];
  }
}

/**
 * Text-to-Sign: Convert interpolated { left, right } hand poses into Mixamo bone targets.
 */
export function handPoseToMixamoTargets(poseInput) {
  if (!poseInput || (poseInput.left === undefined && poseInput.right === undefined)) {
    return null;
  }
  const targets = {};
  mapSideToMixamo(poseInput.left || null, "left", targets);
  mapSideToMixamo(poseInput.right || null, "right", targets);
  return targets;
}

/**
 * Sign-to-Text: Format avatar bone rotations or 21x3 hand landmarks for system prediction services.
 */
export function avatarStateToPredictionPayload(landmarksOrBones) {
  if (Array.isArray(landmarksOrBones) && landmarksOrBones.length === 21) {
    return { landmarks: landmarksOrBones };
  }
  return { pose: landmarksOrBones || {} };
}
