import * as THREE from "three";
import { RIG_COLORS, FOREARM_DIMENSIONS, PALM_DIMENSIONS, FINGER_SPECS } from "./rigConstants";

/**
 * Creates shared materials for the HASTIVO articulated hand rig.
 * Caller is responsible for disposing these materials on unmount.
 */
export function createRigMaterials() {
  return {
    surface: new THREE.MeshPhysicalMaterial({
      color: RIG_COLORS.surface,
      roughness: 0.18,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    }),
    joint: new THREE.MeshStandardMaterial({
      color: RIG_COLORS.joint,
      roughness: 0.28,
      metalness: 0.78,
    }),
    accentDark: new THREE.MeshStandardMaterial({
      color: RIG_COLORS.accentDark,
      roughness: 0.42,
      metalness: 0.6,
    }),
    accentChrome: new THREE.MeshStandardMaterial({
      color: RIG_COLORS.accentChrome,
      roughness: 0.22,
      metalness: 0.9,
    }),
  };
}

function createPhalanxSegment(length, radius, materials, isTip = false) {
  const pivot = new THREE.Group();

  // Dark gunmetal mechanical hinge cylinder + sphere
  const hingeMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.92, radius * 0.92, radius * 1.85, 14),
    materials.joint,
  );
  hingeMesh.rotation.z = Math.PI * 0.5;
  hingeMesh.castShadow = true;
  pivot.add(hingeMesh);

  const jointCore = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.96, 12, 12),
    materials.accentDark,
  );
  pivot.add(jointCore);

  // Tapered glossy white robotic phalanx shell
  const shellLen = Math.max(0.015, length - radius * 0.7);
  const boneGeo = isTip
    ? new THREE.CapsuleGeometry(radius * 0.88, shellLen * 0.72, 8, 12)
    : new THREE.CylinderGeometry(radius * 0.88, radius * 0.98, shellLen, 14);
  const boneMesh = new THREE.Mesh(boneGeo, materials.surface);
  boneMesh.position.y = length * 0.5 + radius * 0.15;
  boneMesh.castShadow = true;
  boneMesh.receiveShadow = true;
  pivot.add(boneMesh);

  // Subtle dark seam ring near the distal end of each phalanx
  if (!isTip) {
    const seamMesh = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.9, radius * 0.08, 8, 16),
      materials.accentDark,
    );
    seamMesh.rotation.x = Math.PI * 0.5;
    seamMesh.position.y = length * 0.86;
    pivot.add(seamMesh);
  }

  return pivot;
}

function createFingerChain(name, spec, mirrorSign, materials) {
  const base = new THREE.Group();
  base.name = `${name}Base`;
  base.position.set(spec.baseOffset.x * mirrorSign, spec.baseOffset.y, spec.baseOffset.z);

  if (name === "thumb") {
    base.rotation.z = -0.55 * mirrorSign;
    base.rotation.y = 0.35 * mirrorSign;
  }

  const proximal = createPhalanxSegment(spec.lengths[0], spec.radii[0], materials, false);
  proximal.name = `${name}Proximal`;
  base.add(proximal);

  const middle = createPhalanxSegment(spec.lengths[1], spec.radii[1], materials, false);
  middle.name = `${name}Middle`;
  middle.position.y = spec.lengths[0];
  proximal.add(middle);

  const distal = createPhalanxSegment(spec.lengths[2], spec.radii[2], materials, true);
  distal.name = `${name}Distal`;
  distal.position.y = spec.lengths[1];
  middle.add(distal);

  return { base, proximal, middle, distal };
}

/**
 * Builds an independent elbow-to-fingertips Three.js rig for "left" or "right".
 * Hierarchy:
 * HandRoot -> ElbowPivot -> Forearm -> WristPivot -> Palm -> [Thumb, Index, Middle, Ring, Little]
 */
export function createHandRig(side = "right", materials) {
  const mirrorSign = side === "left" ? 1 : -1;
  const root = new THREE.Group();
  root.name = `${side}HandRoot`;

  const elbowPivot = new THREE.Group();
  elbowPivot.name = `${side}ElbowPivot`;
  root.add(elbowPivot);

  // Elbow joint sphere
  const elbowJoint = new THREE.Mesh(
    new THREE.SphereGeometry(FOREARM_DIMENSIONS.elbowRadius * 0.95, 16, 16),
    materials.joint,
  );
  elbowJoint.castShadow = true;
  elbowPivot.add(elbowJoint);

  // Forearm cylinder
  const forearmGeo = new THREE.CylinderGeometry(
    FOREARM_DIMENSIONS.wristRadius,
    FOREARM_DIMENSIONS.elbowRadius,
    FOREARM_DIMENSIONS.length,
    16,
  );
  const forearmMesh = new THREE.Mesh(forearmGeo, materials.surface);
  forearmMesh.position.y = FOREARM_DIMENSIONS.length * 0.5;
  forearmMesh.castShadow = true;
  forearmMesh.receiveShadow = true;
  elbowPivot.add(forearmMesh);

  // Dark seam ring near wrist collar
  const bandGeo = new THREE.CylinderGeometry(
    FOREARM_DIMENSIONS.wristRadius * 1.02,
    FOREARM_DIMENSIONS.wristRadius * 1.04,
    0.018,
    20,
  );
  const bandMesh = new THREE.Mesh(bandGeo, materials.accentDark);
  bandMesh.position.y = FOREARM_DIMENSIONS.length * 0.88;
  elbowPivot.add(bandMesh);

  // Small mechanical latch/port detail on forearm
  const portMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.02, 12),
    materials.accentChrome,
  );
  portMesh.rotation.x = Math.PI * 0.5;
  portMesh.position.set(0, FOREARM_DIMENSIONS.length * 0.68, FOREARM_DIMENSIONS.wristRadius * 1.02);
  elbowPivot.add(portMesh);

  // Wrist pivot
  const wristPivot = new THREE.Group();
  wristPivot.name = `${side}WristPivot`;
  wristPivot.position.y = FOREARM_DIMENSIONS.length;
  elbowPivot.add(wristPivot);

  const wristJoint = new THREE.Mesh(
    new THREE.SphereGeometry(FOREARM_DIMENSIONS.wristRadius * 0.92, 14, 14),
    materials.joint,
  );
  wristJoint.castShadow = true;
  wristPivot.add(wristJoint);

  // Palm
  const palm = new THREE.Group();
  palm.name = `${side}Palm`;
  wristPivot.add(palm);

  const palmGeo = new THREE.BoxGeometry(
    PALM_DIMENSIONS.width,
    PALM_DIMENSIONS.height,
    PALM_DIMENSIONS.depth,
  );
  const palmMesh = new THREE.Mesh(palmGeo, materials.surface);
  palmMesh.position.y = PALM_DIMENSIONS.height * 0.5;
  palmMesh.castShadow = true;
  palmMesh.receiveShadow = true;
  palm.add(palmMesh);

  // Dark recessed inner palm pad
  const padGeo = new THREE.CylinderGeometry(
    PALM_DIMENSIONS.width * 0.36,
    PALM_DIMENSIONS.width * 0.32,
    PALM_DIMENSIONS.depth * 0.25,
    18,
  );
  const padMesh = new THREE.Mesh(padGeo, materials.accentDark);
  padMesh.rotation.x = Math.PI * 0.5;
  padMesh.position.set(0, PALM_DIMENSIONS.height * 0.52, PALM_DIMENSIONS.depth * 0.45);
  palm.add(padMesh);

  // Five individually articulated fingers
  const fingers = {
    thumb: createFingerChain("thumb", FINGER_SPECS.thumb, mirrorSign, materials),
    index: createFingerChain("index", FINGER_SPECS.index, mirrorSign, materials),
    middle: createFingerChain("middle", FINGER_SPECS.middle, mirrorSign, materials),
    ring: createFingerChain("ring", FINGER_SPECS.ring, mirrorSign, materials),
    little: createFingerChain("little", FINGER_SPECS.little, mirrorSign, materials),
  };

  Object.values(fingers).forEach((f) => palm.add(f.base));

  return {
    side,
    root,
    elbowPivot,
    wristPivot,
    palm,
    fingers,
  };
}
