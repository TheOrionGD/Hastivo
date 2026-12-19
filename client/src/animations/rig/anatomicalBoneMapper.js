/**
 * Anatomical Bone Mapper
 * Maps canonical anatomical controls to discovered skeleton bones across
 * Mixamo (x-bot.fbx / y-bot.fbx), Microsoft Rocketbox, and standard GLTF rigs.
 */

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

export const ARM_JOINTS = ["LeftArm", "RightArm", "LeftForeArm", "RightForeArm"];
export const HAND_JOINTS = ["LeftHand", "RightHand"];

export const CANONICAL_JOINTS = [
  ...ARM_JOINTS,
  ...HAND_JOINTS,
  ...UPPER_BODY_JOINTS,
  ...FINGER_JOINTS,
];

// Normalized lowercase aliases covering Mixamo, Rocketbox, and generic GLTF naming
const JOINT_ALIAS_TABLE = {
  // Arms & Forearms
  leftarm: "LeftArm",
  leftupperarm: "LeftArm",
  bip01lupperarm: "LeftArm",
  rightarm: "RightArm",
  rightupperarm: "RightArm",
  bip01rupperarm: "RightArm",
  leftforearm: "LeftForeArm",
  leftlowerarm: "LeftForeArm",
  bip01lforearm: "LeftForeArm",
  rightforearm: "RightForeArm",
  rightlowerarm: "RightForeArm",
  bip01rforearm: "RightForeArm",

  // Wrists / Hands
  lefthand: "LeftHand",
  bip01lhand: "LeftHand",
  righthand: "RightHand",
  bip01rhand: "RightHand",

  // Shoulders / Clavicles
  leftshoulder: "LeftShoulder",
  leftclavicle: "LeftShoulder",
  bip01lclavicle: "LeftShoulder",
  rightshoulder: "RightShoulder",
  rightclavicle: "RightShoulder",
  bip01rclavicle: "RightShoulder",

  // Spine, Neck & Head
  spine: "Spine",
  bip01spine: "Spine",
  spine1: "Spine1",
  bip01spine1: "Spine1",
  spine2: "Spine2",
  chest: "Spine2",
  bip01spine2: "Spine2",
  neck: "Neck",
  bip01neck: "Neck",
  head: "Head",
  bip01head: "Head",
};

// Register Mixamo & Rocketbox finger aliases dynamically
for (const side of ["Left", "Right"]) {
  const sShort = side === "Left" ? "l" : "r";
  for (const finger of FINGER_NAMES) {
    const fLower = finger.toLowerCase();
    for (let seg = 1; seg <= 3; seg++) {
      const canonical = `${side}Hand${finger}${seg}`;
      // Mixamo style: LeftHandIndex1
      JOINT_ALIAS_TABLE[canonical.toLowerCase()] = canonical;
      // Rocketbox / Biped style: Bip01LFinger0..4N -> handled via normalized key
      JOINT_ALIAS_TABLE[`bip01${sShort}${fLower}${seg}`] = canonical;
    }
  }
}

/**
 * Normalizes a raw bone name by stripping Mixamo prefixes and punctuation.
 */
export function normalizeBoneName(rawName) {
  if (!rawName) return "";
  return String(rawName)
    .replace(/^mixamorig\d*[:_]?/i, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toLowerCase();
}

/**
 * Resolves a raw bone name to a canonical anatomical joint name, or null.
 */
export function resolveCanonicalJoint(rawName) {
  const key = normalizeBoneName(rawName);
  return JOINT_ALIAS_TABLE[key] || null;
}

const mappingCache = new WeakMap();

/**
 * Discovers, maps, and caches all anatomical bones in a loaded Three.js object root.
 * Returns { bones: Map<string, Bone>, mapped: string[], missing: string[], totalDiscovered: number }.
 */
export function buildAnatomicalBoneMap(root) {
  if (!root) {
    return { bones: new Map(), mapped: [], missing: [...CANONICAL_JOINTS], totalDiscovered: 0 };
  }

  if (mappingCache.has(root)) {
    return mappingCache.get(root);
  }

  const bones = new Map();
  let totalDiscovered = 0;

  const visitBone = (node) => {
    if (!node || !node.name) return;
    totalDiscovered++;
    const canonical = resolveCanonicalJoint(node.name);
    if (canonical && !bones.has(canonical)) {
      bones.set(canonical, node);
    }
  };

  root.traverse((node) => {
    if (node.isBone) visitBone(node);
    if (node.isSkinnedMesh && node.skeleton?.bones) {
      for (const bone of node.skeleton.bones) {
        visitBone(bone);
      }
    }
  });

  const mapped = Array.from(bones.keys());
  const missing = CANONICAL_JOINTS.filter((name) => !bones.has(name));

  const result = { bones, mapped, missing, totalDiscovered };
  mappingCache.set(root, result);
  return result;
}
