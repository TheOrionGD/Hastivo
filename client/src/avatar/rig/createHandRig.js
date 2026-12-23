import * as THREE from "three";
import { RIG_COLORS, FOREARM_DIMENSIONS, PALM_DIMENSIONS, FINGER_SPECS } from "./rigConstants";

/**
 * Creates shared materials for the HASTIVO articulated hand rig.
 * Caller is responsible for disposing these materials on unmount.
 */
export function createRigMaterials() {
  return {
    surface: new THREE.MeshStandardMaterial({
      color: RIG_COLORS.surface,
      roughness: 0.55,
      metalness: 0.15,
    }),
    joint: new THREE.MeshStandardMaterial({
      color: RIG_COLORS.joint,
      roughness: 0.35,
      metalness: 0.3,
    }),
    accentOrange: new THREE.MeshStandardMaterial({
      color: RIG_COLORS.accentOrange,
      roughness: 0.35,
      metalness: 0.2,
    }),
    accentBlue: new THREE.MeshStandardMaterial({
      color: RIG_COLORS.accentBlue,
      roughness: 0.4,
      metalness: 0.25,
    }),
    accentViolet: new THREE.MeshStandardMaterial({
      color: RIG_COLORS.accentViolet,
      roughness: 0.4,
      metalness: 0.25,
    }),
  };
}

function createPhalanxSegment(length, radius, materials, isTip = false) {
  const pivot = new THREE.Group();

  const jointMesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.08, 12, 12),
    materials.joint,
  );
  jointMesh.castShadow = true;
  pivot.add(jointMesh);

  const boneGeo = new THREE.CapsuleGeometry(radius * 0.85, Math.max(0.01, length - radius), 6, 10);
  const boneMesh = new THREE.Mesh(boneGeo, materials.surface);
  boneMesh.position.y = length * 0.5;
  boneMesh.castShadow = true;
  boneMesh.receiveShadow = true;
  pivot.add(boneMesh);

  if (isTip) {
    const tipMesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.92, 12, 12),
      materials.accentOrange,
    );
    tipMesh.position.y = length;
    tipMesh.castShadow = true;
    pivot.add(tipMesh);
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
  const mirrorSign = side === "left" ? -1 : 1;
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

  // Blue accent band on forearm
  const bandGeo = new THREE.CylinderGeometry(
    FOREARM_DIMENSIONS.wristRadius * 1.03,
    FOREARM_DIMENSIONS.wristRadius * 1.06,
    0.06,
    16,
  );
  const bandMesh = new THREE.Mesh(bandGeo, materials.accentBlue);
  bandMesh.position.y = FOREARM_DIMENSIONS.length * 0.78;
  elbowPivot.add(bandMesh);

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

  // Violet knuckle trim
  const trimGeo = new THREE.BoxGeometry(
    PALM_DIMENSIONS.width * 0.92,
    0.024,
    PALM_DIMENSIONS.depth * 1.08,
  );
  const trimMesh = new THREE.Mesh(trimGeo, materials.accentViolet);
  trimMesh.position.y = PALM_DIMENSIONS.height * 0.92;
  palm.add(trimMesh);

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
