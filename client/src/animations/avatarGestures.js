// Precision Kinematics and Bimanual Dual-Arm Solver for Indian Sign Language (ISL) Avatar Synthesis.
// Supports both ambient presentation gestures and token-driven sign language choreography.
// Arms are posed by aim directions in the avatar's own model space:
// (+X = avatar's left, +Y = up, +Z = toward the viewer).

export const AVATAR_GESTURE_DURATION = 14;
export const AIM_JOINTS = ["LeftArm", "RightArm", "LeftForeArm", "RightForeArm"];

export const FINGER_NAMES = ["Thumb", "Index", "Middle", "Ring", "Pinky"];
export const FINGER_JOINTS = ["Left", "Right"].flatMap((side) =>
  FINGER_NAMES.flatMap((finger) => [1, 2, 3].map((seg) => `${side}Hand${finger}${seg}`)),
);

export const UPPER_BODY_JOINTS = [
  "LeftShoulder",
  "RightShoulder",
  "Spine",
  "Spine1",
  "Spine2",
  "Neck",
  "Head",
];

export const OFFSET_JOINTS = [
  "LeftHand",
  "RightHand",
  ...UPPER_BODY_JOINTS,
  ...FINGER_JOINTS,
];

// Reusable anatomical finger curl definitions (radians around local Z/X flexion axis)
// Each entry maps [Thumb, Index, Middle, Ring, Pinky] -> [seg1, seg2, seg3] curl magnitudes.
export const HAND_SHAPES = {
  REST: {
    Thumb: [0.1, 0.15, 0.1],
    Index: [0.22, 0.25, 0.18],
    Middle: [0.26, 0.28, 0.2],
    Ring: [0.3, 0.32, 0.22],
    Pinky: [0.34, 0.35, 0.24],
  },
  OPEN: {
    Thumb: [0.0, 0.0, 0.0],
    Index: [0.02, 0.02, 0.02],
    Middle: [0.02, 0.02, 0.02],
    Ring: [0.02, 0.02, 0.02],
    Pinky: [0.02, 0.02, 0.02],
  },
  FLAT: {
    Thumb: [0.05, 0.05, 0.0],
    Index: [0.0, 0.0, 0.0],
    Middle: [0.0, 0.0, 0.0],
    Ring: [0.0, 0.0, 0.0],
    Pinky: [0.0, 0.0, 0.0],
  },
  FIST: {
    Thumb: [0.55, 0.65, 0.45],
    Index: [1.35, 1.45, 1.0],
    Middle: [1.4, 1.5, 1.05],
    Ring: [1.42, 1.5, 1.05],
    Pinky: [1.45, 1.45, 1.0],
  },
  POINT: {
    Thumb: [0.5, 0.55, 0.35],
    Index: [0.0, 0.0, 0.0],
    Middle: [1.35, 1.45, 1.0],
    Ring: [1.4, 1.45, 1.0],
    Pinky: [1.42, 1.45, 1.0],
  },
  THUMBS_UP: {
    Thumb: [-0.15, -0.1, 0.0],
    Index: [1.35, 1.45, 1.0],
    Middle: [1.4, 1.5, 1.05],
    Ring: [1.42, 1.5, 1.05],
    Pinky: [1.45, 1.45, 1.0],
  },
  W_SHAPE: {
    Thumb: [0.5, 0.6, 0.4],
    Index: [0.0, 0.0, 0.0],
    Middle: [0.0, 0.0, 0.0],
    Ring: [0.0, 0.0, 0.0],
    Pinky: [1.4, 1.45, 1.0],
  },
  F_SHAPE: {
    Thumb: [0.45, 0.5, 0.3],
    Index: [0.85, 0.95, 0.7],
    Middle: [0.05, 0.05, 0.02],
    Ring: [0.05, 0.05, 0.02],
    Pinky: [0.05, 0.05, 0.02],
  },
  NAMASTE: {
    Thumb: [0.0, 0.05, 0.0],
    Index: [0.0, 0.0, 0.0],
    Middle: [0.0, 0.0, 0.0],
    Ring: [0.0, 0.0, 0.0],
    Pinky: [0.0, 0.0, 0.0],
  },
  WAVE: {
    Thumb: [0.05, 0.05, 0.0],
    Index: [0.04, 0.05, 0.02],
    Middle: [0.04, 0.05, 0.02],
    Ring: [0.04, 0.05, 0.02],
    Pinky: [0.04, 0.05, 0.02],
  },
};

const ZERO_ROT = [0, 0, 0];

function buildHandOffsets(side, shapeName = "REST") {
  const shape = HAND_SHAPES[shapeName] || HAND_SHAPES.REST;
  const sign = side === "Left" ? 1 : -1;
  const result = {};
  for (const finger of FINGER_NAMES) {
    const curls = shape[finger] || [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const jointName = `${side}Hand${finger}${i + 1}`;
      // Mixamo finger flexion curls around local Z for fingers and X/Z for thumb
      if (finger === "Thumb") {
        result[jointName] = [curls[i] * 0.4, 0, sign * curls[i] * 0.85];
      } else {
        result[jointName] = [0, 0, sign * curls[i]];
      }
    }
  }
  return result;
}

const DEFAULT_TOKEN_HANDSHAPES = {
  SIGN_NAMASTE: ["NAMASTE", "NAMASTE"],
  SIGN_HELLO: ["REST", "WAVE"],
  SIGN_THANK_YOU: ["REST", "FLAT"],
  SIGN_WELCOME: ["OPEN", "OPEN"],
  SIGN_HELP: ["FLAT", "THUMBS_UP"],
  SIGN_FRIEND: ["POINT", "POINT"],
  SIGN_FAMILY: ["F_SHAPE", "F_SHAPE"],
  SIGN_WATER: ["REST", "W_SHAPE"],
  SIGN_EMERGENCY: ["OPEN", "OPEN"],
};

const mirror = ([x, y, z]) => [-x, y, z];

const normalize = ([x, y, z]) => {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};

/**
 * Creates a normalized pose definition with bimanual collision avoidance.
 * Applies lateral hand separation if both hands share the same frontal coordinates to prevent wrist clipping.
 */
export const createSignPose = (left, right, offsets = {}) => {
  let [lx, ly, lz] = left[1];
  let [rx, ry, rz] = right[1];

  // Bimanual Collision Avoidance: Check Euclidean distance between forearm end targets
  const dx = Math.abs(lx - rx);
  const dy = Math.abs(ly - ry);
  const dz = Math.abs(lz - rz);
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

  // If both forearms/hands are dangerously close in the frontal plane, softly push wrists apart
  if (dist < 0.22 && lz > 0 && rz > 0) {
    const separation = (0.22 - dist) * 0.5;
    lx += separation; // Avatar's left (+X)
    rx -= separation; // Avatar's right (-X)
  }

  return {
    LeftArm: normalize(left[0]),
    LeftForeArm: normalize([lx, ly, lz]),
    RightArm: normalize(right[0]),
    RightForeArm: normalize([rx, ry, rz]),
    LeftHand: offsets.LeftHand || ZERO_ROT,
    RightHand: offsets.RightHand || ZERO_ROT,
    LeftShoulder: offsets.LeftShoulder || ZERO_ROT,
    RightShoulder: offsets.RightShoulder || ZERO_ROT,
    Spine: offsets.Spine || ZERO_ROT,
    Spine1: offsets.Spine1 || ZERO_ROT,
    Spine2: offsets.Spine2 || ZERO_ROT,
    Neck: offsets.Neck || ZERO_ROT,
    Head: offsets.Head || ZERO_ROT,
    ...buildHandOffsets("Left", offsets.leftHandShape || "REST"),
    ...buildHandOffsets("Right", offsets.rightHandShape || "REST"),
  };
};

// Default Rest State
export const REST_LEFT = [
  [0.2, -1, 0.04],
  [0.1, -1, 0.3],
];
export const REST = createSignPose(REST_LEFT, REST_LEFT.map(mirror));

// Greeting / Wave
export const GREETING = createSignPose(
  REST_LEFT,
  [
    [-0.92, -0.25, 0.25],
    [-0.12, 1, 0.12],
  ],
  { Head: [0.04, -0.1, -0.035] },
);

// Presenting / Welcome
export const PRESENT_LEFT = [
  [0.3, -0.95, 0.2],
  [0.55, -0.12, 0.85],
];
export const PRESENT = createSignPose(PRESENT_LEFT, PRESENT_LEFT.map(mirror), {
  Head: [0.06, 0, 0],
  Spine2: [0.015, 0, 0],
});

// ══════════════════════════════════════════════════════════════════
// REGISTERED ISL SIGN KINEMATIC POSES (Symmetric & Asymmetric)
// ══════════════════════════════════════════════════════════════════

export const ISL_KINEMATIC_POSES = {
  // NAMASTE / VANAKKAM: Both palms joined in front of chest, forearms angled inward
  SIGN_NAMASTE: createSignPose(
    [
      [0.25, -0.7, 0.65],
      [-0.45, 0.85, 0.25],
    ],
    [
      [-0.25, -0.7, 0.65],
      [0.45, 0.85, 0.25],
    ],
    {
      Head: [0.08, 0, 0], // Gentle respectful bow
      LeftHand: [0.1, 0.2, -0.1],
      RightHand: [0.1, -0.2, 0.1],
    },
  ),

  // HELLO: Right hand at forehead/temple waving forward
  SIGN_HELLO: createSignPose(
    REST_LEFT,
    [
      [-0.85, 0.2, 0.48],
      [0.25, 0.9, 0.35],
    ],
    {
      Head: [0.02, 0.04, 0],
      RightHand: [0.15, 0.3, 0.2],
    },
  ),

  // THANK YOU: Right hand touches chin/chest and sweeps outward toward viewer
  SIGN_THANK_YOU: createSignPose(
    REST_LEFT,
    [
      [-0.35, -0.5, 0.78],
      [0.1, 0.75, 0.65],
    ],
    {
      Head: [0.05, 0, 0],
      RightHand: [-0.2, 0.1, 0.1],
    },
  ),

  // WELCOME: Both hands open, extended forward from mid-torso, welcoming posture
  SIGN_WELCOME: createSignPose(
    [
      [0.45, -0.65, 0.6],
      [0.55, 0.35, 0.75],
    ],
    [
      [-0.45, -0.65, 0.6],
      [-0.55, 0.35, 0.75],
    ],
    {
      Head: [0.03, 0, 0],
      Spine2: [0.02, 0, 0],
      LeftHand: [-0.15, 0.2, 0],
      RightHand: [-0.15, -0.2, 0],
    },
  ),

  // HELP: Left palm flat horizontal, right fist placed on top with thumb up
  SIGN_HELP: createSignPose(
    [
      [0.35, -0.6, 0.7],
      [-0.35, 0.3, 0.88], // Non-dominant base palm
    ],
    [
      [-0.25, -0.65, 0.72],
      [0.3, 0.4, 0.86], // Dominant hand on top
    ],
    {
      Head: [0.02, 0, 0],
      LeftHand: [0.3, 0.1, -0.2],
      RightHand: [0.2, -0.1, 0.2],
    },
  ),

  // FRIEND: Both index fingers hooked together in front of solar plexus
  SIGN_FRIEND: createSignPose(
    [
      [0.32, -0.65, 0.68],
      [-0.25, 0.55, 0.78],
    ],
    [
      [-0.32, -0.65, 0.68],
      [0.25, 0.55, 0.78],
    ],
    {
      Head: [0.02, 0, 0],
      LeftHand: [0.2, 0.3, -0.1],
      RightHand: [0.2, -0.3, 0.1],
    },
  ),

  // FAMILY: Both 'F' hands move in a circle touching thumbs and pinkies
  SIGN_FAMILY: createSignPose(
    [
      [0.4, -0.6, 0.69],
      [-0.3, 0.45, 0.84],
    ],
    [
      [-0.4, -0.6, 0.69],
      [0.3, 0.45, 0.84],
    ],
    {
      Spine2: [0.03, 0, 0],
      LeftHand: [0.1, 0.2, 0],
      RightHand: [0.1, -0.2, 0],
    },
  ),

  // WATER: 'W' hand shape tapped near the chin
  SIGN_WATER: createSignPose(
    REST_LEFT,
    [
      [-0.28, -0.42, 0.86],
      [0.15, 0.82, 0.52],
    ],
    {
      Head: [0.03, 0.02, 0],
      RightHand: [0.1, 0.25, 0.15],
    },
  ),

  // FOOD / EAT: Fingers grouped together brought repeatedly to the mouth
  SIGN_FOOD: createSignPose(
    REST_LEFT,
    [
      [-0.25, -0.38, 0.89],
      [0.12, 0.86, 0.48],
    ],
    {
      Head: [0.04, 0, 0],
      RightHand: [0.25, 0.1, 0.1],
    },
  ),

  // PLEASE: Flat right palm circles over chest
  SIGN_PLEASE: createSignPose(
    REST_LEFT,
    [
      [-0.3, -0.55, 0.77],
      [0.2, 0.6, 0.77],
    ],
    {
      Head: [0.04, 0, 0],
      RightHand: [0.2, -0.15, 0.1],
    },
  ),

  // YES: Right fist nods up and down like a head
  SIGN_YES: createSignPose(
    REST_LEFT,
    [
      [-0.38, -0.6, 0.7],
      [-0.1, 0.7, 0.7],
    ],
    {
      Head: [0.08, 0, 0],
      RightHand: [0.3, 0, 0],
    },
  ),

  // NO: Index and middle fingers snap down against thumb
  SIGN_NO: createSignPose(
    REST_LEFT,
    [
      [-0.45, -0.5, 0.74],
      [0.05, 0.72, 0.69],
    ],
    {
      Head: [0, 0.08, 0], // Head shakes side-to-side
      RightHand: [0.2, 0.2, 0],
    },
  ),

  // ME / I: Right index finger points to center of chest
  SIGN_ME: createSignPose(
    REST_LEFT,
    [
      [-0.25, -0.6, 0.75],
      [0.2, 0.5, 0.83],
    ],
    {
      RightHand: [0.4, 0, 0],
    },
  ),

  // YOU: Right index finger points outward toward conversation partner
  SIGN_YOU: createSignPose(
    REST_LEFT,
    [
      [-0.35, -0.6, 0.71],
      [0.1, 0.2, 0.97],
    ],
    {
      RightHand: [0.1, 0.1, 0],
    },
  ),

  // WANT: Both curved hands pull back toward the body
  SIGN_WANT: createSignPose(
    [
      [0.4, -0.65, 0.64],
      [-0.2, 0.45, 0.87],
    ],
    [
      [-0.4, -0.65, 0.64],
      [0.2, 0.45, 0.87],
    ],
    {
      LeftHand: [0.2, 0.1, 0],
      RightHand: [0.2, -0.1, 0],
    },
  ),

  // EMERGENCY: Both hands raised waving urgently
  SIGN_EMERGENCY: createSignPose(
    [
      [0.75, 0.15, 0.64],
      [0.35, 0.85, 0.4],
    ],
    [
      [-0.75, 0.15, 0.64],
      [-0.35, 0.85, 0.4],
    ],
    {
      Head: [0.06, 0, 0],
      Spine2: [0.03, 0, 0],
    },
  ),
};

const DEFAULT_SIGN_KEYS = [
  [0, REST],
  [1.4, GREETING],
  [4.4, GREETING],
  [5.8, REST],
  [7.2, PRESENT],
  [10, PRESENT],
  [11.8, REST],
  [14, REST],
];

/**
 * Ambient background gesture sampling when no active translation is executing.
 */
export function sampleAvatarGesture(seconds, reduced = false) {
  const t = reduced
    ? 0
    : ((seconds % AVATAR_GESTURE_DURATION) + AVATAR_GESTURE_DURATION) % AVATAR_GESTURE_DURATION;
  const end = DEFAULT_SIGN_KEYS.findIndex(([time]) => time > t);
  const [startTime, from] = DEFAULT_SIGN_KEYS[Math.max(0, end - 1)];
  const [endTime, to] = DEFAULT_SIGN_KEYS[end < 0 ? DEFAULT_SIGN_KEYS.length - 1 : end];
  const progress = (t - startTime) / Math.max(endTime - startTime, 0.001);
  const blend = progress * progress * (3 - 2 * progress);
  const out = {};
  for (const name of [...AIM_JOINTS, ...OFFSET_JOINTS]) {
    const v = from[name].map((value, axis) => value + (to[name][axis] - value) * blend);
    out[name] = AIM_JOINTS.includes(name) ? normalize(v) : v;
  }
  if (!reduced) {
    const wave = t > 1.4 && t < 4.4 ? Math.sin((Math.PI * (t - 1.4)) / 3) ** 2 : 0;
    const swing = Math.sin((t - 1.4) * 8) * 0.4 * wave;
    const [x, y, z] = out.RightForeArm;
    out.RightForeArm = normalize([x + swing * y, y - swing * x, z]);
    out.Head[0] += Math.sin((t * Math.PI * 2) / 14) * 0.025;
    out.Spine2[0] += Math.sin((t * Math.PI * 4) / 14) * 0.012;
  }
  return out;
}

/**
 * Checks whether a gloss token has an explicit kinematic sign definition.
 */
export function isSupportedToken(token) {
  if (!token) return false;
  const normalizedKey = String(token)
    .toUpperCase()
    .trim()
    .replace(/^SIGN_/, "");
  return Boolean(ISL_KINEMATIC_POSES[`SIGN_${normalizedKey}`] || ISL_KINEMATIC_POSES[token]);
}

/**
 * Samples a specific ISL token gesture pose with full finger articulation.
 * Smoothly transitions from REST -> TARGET_SIGN -> REST using cubic hermite curve.
 * Returns { unsupported: true, token, pose: REST } when a gesture is not defined
 * instead of silently substituting the PRESENT pose.
 * @param {string} token - The gloss identifier or kinematicPose string.
 * @param {number} progress - 0.0 to 1.0 progress through this token's duration.
 */
export function sampleTokenSignPose(token, progress = 0.5) {
  const normalizedKey = String(token || "")
    .toUpperCase()
    .trim()
    .replace(/^SIGN_/, "");
  const canonicalKey = `SIGN_${normalizedKey}`;
  const poseTarget = ISL_KINEMATIC_POSES[canonicalKey] || ISL_KINEMATIC_POSES[token];

  if (!poseTarget) {
    return null;
  }

  // Apply registered hand shapes for this sign if present
  const handPair = DEFAULT_TOKEN_HANDSHAPES[canonicalKey];
  const leftHandOffsets = handPair ? buildHandOffsets("Left", handPair[0]) : null;
  const rightHandOffsets = handPair ? buildHandOffsets("Right", handPair[1]) : null;

  // Attack-Sustain-Decay (Ease-in, hold, ease-out)
  let weight = 1.0;
  if (progress < 0.25) {
    const p = progress / 0.25;
    weight = p * p * (3 - 2 * p);
  } else if (progress > 0.8) {
    const p = (progress - 0.8) / 0.2;
    weight = 1.0 - p * p * (3 - 2 * p);
  }

  const out = {};
  for (const name of [...AIM_JOINTS, ...OFFSET_JOINTS]) {
    const fromVal = REST[name] || ZERO_ROT;
    const targetOverride =
      (leftHandOffsets && leftHandOffsets[name]) ||
      (rightHandOffsets && rightHandOffsets[name]) ||
      poseTarget[name];
    const toVal = targetOverride || REST[name] || ZERO_ROT;
    const v = [
      fromVal[0] + (toVal[0] - fromVal[0]) * weight,
      fromVal[1] + (toVal[1] - fromVal[1]) * weight,
      fromVal[2] + (toVal[2] - fromVal[2]) * weight,
    ];
    out[name] = AIM_JOINTS.includes(name) ? normalize(v) : v;
  }

  // Micro-articulation bounce during the active sign
  if (weight > 0.8) {
    const pulse = Math.sin(progress * Math.PI * 4) * 0.02;
    out.RightForeArm[1] += pulse;
    out.LeftForeArm[1] += pulse;
  }

  return out;
}
