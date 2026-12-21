/**
 * RoboticHandModel: High-detail procedural 3D mechanical hand model builder.
 * Strictly builds an independent robotic hand assembly (palm, sealed wrist cuff,
 * 3-segment index/middle/ring/little fingers, 2-segment opposable thumb).
 * Zero face, head, torso, shoulders, or full arm geometry.
 *
 * Local Coordinate Frame (upright, palm facing viewer +Z):
 *   +Y = Distal (wrist -> palm -> fingertips)
 *   +Z = Palmar (facing viewer forward)
 *   -Z = Dorsal (back of hand)
 *   thumbSideSign:
 *     Left Hand  (placed on viewer's LEFT, -X):  thumbSideSign = -1 (thumb on outer LEFT -X)
 *     Right Hand (placed on viewer's RIGHT, +X): thumbSideSign = +1 (thumb on outer RIGHT +X)
 *
 * Joint axes:
 *   Finger curl toward palm (+Z): positive rotation.x
 *   Finger splay away from palm center: rotation.z scaled by thumbSideSign
 */

import * as THREE from 'three';
import { FingerName, HandSide } from '../types';
import { RoboticHandMaterials } from '../materials';

export interface RoboticDigitRig {
  name: FingerName;
  baseGroup: THREE.Group; // CMC for thumb, MCP splay base for fingers
  proximalPivot: THREE.Group; // MCP flexion
  middlePivot: THREE.Group | null; // PIP flexion (null for thumb)
  distalPivot: THREE.Group; // DIP for fingers, IP for thumb
  segmentCount: number; // 2 for thumb, 3 for fingers
  segmentLengths: number[];
  totalLength: number;
  tipNode: THREE.Object3D;
}

export interface RoboticHandModelData {
  side: HandSide;
  thumbSideSign: number;
  /** Outer transform node controlled strictly by HandTransformController (keeps reference pose/tilt). */
  root: THREE.Group;
  /** Inner dynamic pose offset node for subtle sign trajectories without altering base reference tilt. */
  poseOffsetGroup: THREE.Group;
  wristHousing: THREE.Group;
  wristPivot: THREE.Group;
  palmGroup: THREE.Group;
  digits: Record<FingerName, RoboticDigitRig>;
  wristMarker: THREE.Object3D;
  geometries: THREE.BufferGeometry[];
  debugJoints: THREE.Object3D[];
}

function beveledPlate(
  widthBottom: number,
  widthTop: number,
  height: number,
  depth: number,
  bevelSize = 0.002,
  bevelThickness = 0.0022,
  topRound = 0.004,
): THREE.BufferGeometry {
  const hb = widthBottom * 0.5;
  const ht = widthTop * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hb, 0);
  shape.lineTo(hb, 0);
  shape.lineTo(ht, Math.max(0.002, height - topRound));
  shape.quadraticCurveTo(ht, height, Math.max(0.001, ht - topRound), height);
  shape.lineTo(-Math.max(0.001, ht - topRound), height);
  shape.quadraticCurveTo(-ht, height, -ht, Math.max(0.002, height - topRound));
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize,
    bevelThickness,
    steps: 1,
  });
  geo.translate(0, 0, -depth * 0.5);
  return geo;
}

function createPalmSilhouetteShape(thumbSideSign: number): THREE.Shape {
  const s = thumbSideSign;
  const shape = new THREE.Shape();
  // Positive s = thumb/index (radial) side; negative s = pinky (ulnar) side
  const pts: Array<[number, number]> = [
    [0.034 * s, 0.0],
    [-0.033 * s, 0.0],
    [-0.048 * s, 0.022], // hypothenar base (pinky side)
    [-0.056 * s, 0.070], // ulnar edge (pinky side)
    [-0.054 * s, 0.106], // pinky knuckle shoulder
    [-0.027 * s, 0.115], // ring knuckle
    [0.002 * s, 0.119], // middle knuckle peak
    [0.034 * s, 0.112], // index knuckle
    [0.055 * s, 0.089], // index web flare (thumb side)
    [0.055 * s, 0.046], // thenar shoulder (thumb side)
    [0.042 * s, 0.016], // radial wrist flare (thumb side)
  ];

  // Ensure consistent CCW winding regardless of handedness sign
  const ordered = s < 0 ? pts : [...pts].reverse();
  shape.moveTo(ordered[0][0], ordered[0][1]);
  for (let i = 1; i < ordered.length; i++) {
    shape.lineTo(ordered[i][0], ordered[i][1]);
  }
  shape.closePath();
  return shape;
}

function buildHingeDrum(
  radius: number,
  width: number,
  materials: RoboticHandMaterials,
  geos: THREE.BufferGeometry[],
): THREE.Group {
  const g = new THREE.Group();

  // Dark graphite main bearing drum
  const drumGeo = new THREE.CylinderGeometry(radius, radius, width, 20);
  drumGeo.rotateZ(Math.PI / 2);
  geos.push(drumGeo);
  const drum = new THREE.Mesh(drumGeo, materials.graphite);
  drum.castShadow = true;
  drum.receiveShadow = true;
  g.add(drum);

  // Recessed machined darker center groove ring
  const grooveGeo = new THREE.CylinderGeometry(radius * 1.015, radius * 1.015, width * 0.22, 20);
  grooveGeo.rotateZ(Math.PI / 2);
  geos.push(grooveGeo);
  const groove = new THREE.Mesh(grooveGeo, materials.graphiteDark);
  g.add(groove);

  // Polished stainless through-axle pin
  const pinGeo = new THREE.CylinderGeometry(radius * 0.42, radius * 0.42, width + 0.0052, 14);
  pinGeo.rotateZ(Math.PI / 2);
  geos.push(pinGeo);
  const pin = new THREE.Mesh(pinGeo, materials.chrome);
  g.add(pin);

  // Pale cyan anodized collar rings flanking the bearing drum
  const ringGeo = new THREE.CylinderGeometry(radius * 0.80, radius * 0.80, 0.0024, 18);
  ringGeo.rotateZ(Math.PI / 2);
  geos.push(ringGeo);
  ([-1, 1] as const).forEach((side) => {
    const ring = new THREE.Mesh(ringGeo, materials.cyanTrim);
    ring.position.x = side * (width * 0.5 + 0.0009);
    g.add(ring);
  });

  return g;
}

function buildMechanicalSegment(
  length: number,
  widthBase: number,
  widthTip: number,
  thick: number,
  isDistal: boolean,
  materials: RoboticHandMaterials,
  geos: THREE.BufferGeometry[],
): THREE.Group {
  const seg = new THREE.Group();

  // 1. Dark graphite inner structural frame & fork rails
  const coreGeo = beveledPlate(
    widthBase * 0.72,
    widthTip * 0.68,
    length * 0.90,
    thick * 0.70,
    0.0012,
    0.0012,
    0.0022,
  );
  geos.push(coreGeo);
  const core = new THREE.Mesh(coreGeo, materials.graphite);
  core.position.set(0, length * 0.05, 0);
  core.castShadow = true;
  core.receiveShadow = true;
  seg.add(core);

  // 2. Twin lateral brushed chrome micro-actuator rods visible along flanks
  const rodGeo = new THREE.CylinderGeometry(0.0015, 0.0015, length * 0.74, 8);
  geos.push(rodGeo);
  const collarGeo = new THREE.CylinderGeometry(0.0024, 0.0024, length * 0.24, 8);
  geos.push(collarGeo);
  ([-1, 1] as const).forEach((side) => {
    const rod = new THREE.Mesh(rodGeo, materials.chrome);
    rod.position.set(side * (widthBase * 0.39), length * 0.49, -thick * 0.03);
    seg.add(rod);

    const collar = new THREE.Mesh(collarGeo, materials.graphiteDark);
    collar.position.set(side * (widthBase * 0.39), length * 0.28, -thick * 0.03);
    seg.add(collar);
  });

  // 3. Silver-white chamfered outer dorsal protective armor shell (-Z)
  const dorsalGeo = beveledPlate(
    widthBase * 0.90,
    widthTip * (isDistal ? 0.86 : 0.88),
    isDistal ? length * 0.92 : length * 0.74,
    thick * 0.40,
    0.0014,
    0.0015,
    isDistal ? widthTip * 0.42 : 0.003,
  );
  geos.push(dorsalGeo);
  const dorsalShell = new THREE.Mesh(dorsalGeo, materials.shell);
  dorsalShell.position.set(0, isDistal ? length * 0.06 : length * 0.13, -thick * 0.31);
  dorsalShell.castShadow = true;
  dorsalShell.receiveShadow = true;
  seg.add(dorsalShell);

  // 4. Recessed pale cyan metallic dorsal mechanical panel (-Z)
  const cyanGeo = beveledPlate(
    widthBase * 0.54,
    widthTip * 0.48,
    isDistal ? length * 0.44 : length * 0.46,
    0.0022,
    0.0007,
    0.0007,
    isDistal ? 0.0032 : 0.002,
  );
  geos.push(cyanGeo);
  const cyanPlate = new THREE.Mesh(cyanGeo, materials.cyanPanel);
  cyanPlate.position.set(0, isDistal ? length * 0.25 : length * 0.29, -thick * 0.54);
  seg.add(cyanPlate);

  // 5. Silver-white palmar armor shell plate (+Z facing viewer)
  const palmPlateGeo = beveledPlate(
    widthBase * 0.86,
    widthTip * (isDistal ? 0.82 : 0.84),
    isDistal ? length * 0.90 : length * 0.72,
    thick * 0.36,
    0.0013,
    0.0013,
    isDistal ? widthTip * 0.42 : 0.0028,
  );
  geos.push(palmPlateGeo);
  const palmPlate = new THREE.Mesh(palmPlateGeo, materials.shell);
  palmPlate.position.set(0, isDistal ? length * 0.06 : length * 0.14, thick * 0.29);
  palmPlate.castShadow = true;
  palmPlate.receiveShadow = true;
  seg.add(palmPlate);

  // 6. Tactile matte elastomer palmar grip pad (+Z)
  const padGeo = beveledPlate(
    widthBase * 0.62,
    widthTip * (isDistal ? 0.64 : 0.60),
    isDistal ? length * 0.58 : length * 0.46,
    0.0025,
    0.001,
    0.001,
    isDistal ? widthTip * 0.30 : 0.0025,
  );
  geos.push(padGeo);
  const grip = new THREE.Mesh(padGeo, materials.gripPad);
  grip.position.set(0, isDistal ? length * 0.28 : length * 0.27, thick * 0.51);
  seg.add(grip);

  // Pale cyan mechanical panel strip on mid/proximal palmar bevel; fingertip crown dome on distal
  if (!isDistal) {
    const stripGeo = new THREE.BoxGeometry(widthBase * 0.50, 0.0026, 0.0019);
    geos.push(stripGeo);
    const strip = new THREE.Mesh(stripGeo, materials.cyanTrim);
    strip.position.set(0, length * 0.155, thick * 0.505);
    seg.add(strip);
  } else {
    const capGeo = new THREE.SphereGeometry(widthTip * 0.45, 16, 12);
    capGeo.scale(1.02, 0.90, (thick * 0.56) / Math.max(0.001, widthTip * 0.45));
    geos.push(capGeo);
    const cap = new THREE.Mesh(capGeo, materials.shell);
    cap.position.set(0, length * 0.90, 0);
    cap.castShadow = true;
    seg.add(cap);

    // Subtle pale cyan arc groove on distal fingertip pad
    const rimGeo = new THREE.TorusGeometry(widthTip * 0.32, 0.0009, 6, 16, Math.PI);
    geos.push(rimGeo);
    const rim = new THREE.Mesh(rimGeo, materials.opticalAccent);
    rim.position.set(0, length * 0.72, thick * 0.445);
    rim.rotation.z = Math.PI;
    seg.add(rim);
  }

  return seg;
}

function buildWristAssembly(
  materials: RoboticHandMaterials,
  geos: THREE.BufferGeometry[],
): THREE.Group {
  const wrist = new THREE.Group();
  wrist.name = 'WristHousing';

  // Sleek, plain straight-tapered brushed-titanium wrist sleeve (y = -0.088 .. -0.020)
  const cuffProfile = [
    new THREE.Vector2(0.0245, -0.088),
    new THREE.Vector2(0.0278, -0.084),
    new THREE.Vector2(0.0308, -0.072),
    new THREE.Vector2(0.0318, -0.054),
    new THREE.Vector2(0.0306, -0.036),
    new THREE.Vector2(0.0282, -0.024),
    new THREE.Vector2(0.0240, -0.020),
  ];
  const cuffGeo = new THREE.LatheGeometry(cuffProfile, 48);
  cuffGeo.scale(1.06, 1, 0.78);
  geos.push(cuffGeo);
  const cuff = new THREE.Mesh(cuffGeo, materials.shell);
  cuff.castShadow = true;
  cuff.receiveShadow = true;
  wrist.add(cuff);

  // Tight chamfered dark lower socket bezel hugging the rotary ball joint cleanly
  const lowerBezelGeo = new THREE.TorusGeometry(0.0252, 0.0028, 12, 36);
  lowerBezelGeo.rotateX(Math.PI / 2);
  lowerBezelGeo.scale(1.06, 1, 0.80);
  geos.push(lowerBezelGeo);
  const lowerBezel = new THREE.Mesh(lowerBezelGeo, materials.graphiteDark);
  lowerBezel.position.set(0, -0.086, 0);
  wrist.add(lowerBezel);

  // Recessed spherical rotary wrist ball joint centered at y = -0.084 (tucked cleanly inside cuff)
  const socketBallGeo = new THREE.SphereGeometry(0.0225, 28, 22);
  geos.push(socketBallGeo);
  const socketBall = new THREE.Mesh(socketBallGeo, materials.carbonWeave);
  socketBall.position.set(0, -0.084, 0);
  socketBall.castShadow = true;
  wrist.add(socketBall);

  // Slim machined upper lip ring seamlessly transitioning into the wrist gimbal yoke
  const upperRimGeo = new THREE.TorusGeometry(0.0265, 0.0024, 10, 36);
  upperRimGeo.rotateX(Math.PI / 2);
  upperRimGeo.scale(1.06, 1, 0.78);
  geos.push(upperRimGeo);
  const upperRim = new THREE.Mesh(upperRimGeo, materials.graphiteDark);
  upperRim.position.set(0, -0.023, 0);
  wrist.add(upperRim);

  // Tapered sculpted dark titanium inner wrist gimbal neck bridging sleeve to palm base (y = -0.030 .. 0.002)
  const neckProfile = [
    new THREE.Vector2(0.0245, -0.030),
    new THREE.Vector2(0.0240, -0.020),
    new THREE.Vector2(0.0222, -0.010),
    new THREE.Vector2(0.0200, -0.002),
    new THREE.Vector2(0.0001, 0.002),
  ];
  const neckGeo = new THREE.LatheGeometry(neckProfile, 36);
  neckGeo.scale(1.08, 1, 0.74);
  geos.push(neckGeo);
  const neck = new THREE.Mesh(neckGeo, materials.graphite);
  neck.castShadow = true;
  wrist.add(neck);

  // Flush compact wrist axle hinge nested neatly inside palm base (no oversized protruding ears)
  const wristDrum = buildHingeDrum(0.0112, 0.056, materials, geos);
  wristDrum.position.set(0, -0.003, 0);
  wrist.add(wristDrum);

  return wrist;
}

function buildPalmAssembly(
  thumbSideSign: number,
  materials: RoboticHandMaterials,
  geos: THREE.BufferGeometry[],
): THREE.Group {
  const palm = new THREE.Group();
  palm.name = 'PalmAssembly';

  // 1. Dark graphite inner structural chassis
  const shape = createPalmSilhouetteShape(thumbSideSign);
  const coreGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.020,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.002,
    bevelThickness: 0.0025,
  });
  coreGeo.translate(0, 0, -0.010);
  geos.push(coreGeo);
  const core = new THREE.Mesh(coreGeo, materials.graphite);
  core.castShadow = true;
  core.receiveShadow = true;
  palm.add(core);

  // 2. Layered brushed gunmetal outer dorsal armor plate (-Z, back of palm)
  const dorsalGeo = beveledPlate(0.068, 0.102, 0.106, 0.0085, 0.0028, 0.0028, 0.009);
  geos.push(dorsalGeo);
  const dorsal = new THREE.Mesh(dorsalGeo, materials.shell);
  dorsal.position.set(0, 0.008, -0.0125);
  dorsal.castShadow = true;
  dorsal.receiveShadow = true;
  palm.add(dorsal);

  // Recessed steel-blue anodized dorsal mechanical panel (-Z)
  const dCyanGeo = beveledPlate(0.044, 0.064, 0.058, 0.0032, 0.0014, 0.0014, 0.006);
  geos.push(dCyanGeo);
  const dCyan = new THREE.Mesh(dCyanGeo, materials.cyanPanel);
  dCyan.position.set(0, 0.029, -0.0192);
  palm.add(dCyan);

  // 4 visible chrome linear dorsal tendon pistons running cleanly outside back plate up to knuckles (-Z)
  const tendonGeo = new THREE.CylinderGeometry(0.0020, 0.0020, 0.089, 10);
  geos.push(tendonGeo);
  const sleeveGeo = new THREE.CylinderGeometry(0.0034, 0.0034, 0.029, 10);
  geos.push(sleeveGeo);
  [-0.040, -0.014, 0.014, 0.041].forEach((xVal, idx) => {
    const tRod = new THREE.Mesh(tendonGeo, materials.chrome);
    tRod.position.set(thumbSideSign * xVal * 0.88, 0.058, -0.0218);
    tRod.rotation.z = thumbSideSign * (idx - 1.5) * -0.10;
    palm.add(tRod);

    const tSleeve = new THREE.Mesh(sleeveGeo, materials.graphiteDark);
    tSleeve.position.set(thumbSideSign * xVal * 0.72, 0.024, -0.0215);
    tSleeve.rotation.z = thumbSideSign * (idx - 1.5) * -0.10;
    palm.add(tSleeve);
  });

  // 3. Clean, plain beveled brushed gunmetal palmar face plate (+Z, front of palm facing viewer)
  const palmPlateGeo = beveledPlate(0.066, 0.098, 0.099, 0.0082, 0.0028, 0.003, 0.0085);
  geos.push(palmPlateGeo);
  const palmPlate = new THREE.Mesh(palmPlateGeo, materials.shell);
  palmPlate.position.set(0, 0.011, 0.0125);
  palmPlate.castShadow = true;
  palmPlate.receiveShadow = true;
  palm.add(palmPlate);

  // Machined hex fasteners at dorsal palm plate corners (-Z)
  const hexGeo = new THREE.CylinderGeometry(0.0028, 0.0028, 0.004, 6);
  hexGeo.rotateX(Math.PI / 2);
  geos.push(hexGeo);
  [
    [-0.026, 0.016],
    [0.026, 0.016],
    [-0.032, 0.078],
    [0.032, 0.078],
  ].forEach(([bx, by]) => {
    const b = new THREE.Mesh(hexGeo, materials.chrome);
    b.position.set(bx, by, -0.0205);
    palm.add(b);
  });

  // Prominent dark graphite knuckle guard bridge across the upper dorsal ridge (-Z)
  const kBarGeo = beveledPlate(0.109, 0.107, 0.016, 0.010, 0.0022, 0.0022, 0.004);
  geos.push(kBarGeo);
  const kBar = new THREE.Mesh(kBarGeo, materials.graphiteDark);
  kBar.position.set(0, 0.104, -0.014);
  palm.add(kBar);

  return palm;
}

export function buildRoboticHandModel(
  side: HandSide,
  materials: RoboticHandMaterials,
): RoboticHandModelData {
  // With palms facing forward (+Z) and fingers pointing up (+Y):
  //   Left hand (viewer's LEFT, -X):  thumbSideSign = -1 (thumb on outer LEFT -X)
  //   Right hand (viewer's RIGHT, +X): thumbSideSign = +1 (thumb on outer RIGHT +X)
  const thumbSideSign = side === HandSide.Left ? -1 : 1;
  const geos: THREE.BufferGeometry[] = [];
  const debugJoints: THREE.Object3D[] = [];

  const root = new THREE.Group();
  root.name = `Hastivo_${side}_RoboticHand`;

  const poseOffsetGroup = new THREE.Group();
  poseOffsetGroup.name = `${side}_PoseOffset`;
  root.add(poseOffsetGroup);

  const wristHousing = buildWristAssembly(materials, geos);
  poseOffsetGroup.add(wristHousing);

  const wristPivot = new THREE.Group();
  wristPivot.name = `${side}_WristPivot`;
  wristPivot.position.set(0, 0, 0);
  poseOffsetGroup.add(wristPivot);
  debugJoints.push(wristPivot);

  const wristMarker = new THREE.Object3D();
  wristMarker.name = `${side}_WristConnected`;
  wristPivot.add(wristMarker);

  const palmGroup = buildPalmAssembly(thumbSideSign, materials, geos);
  wristPivot.add(palmGroup);

  const buildFinger = (
    name: Exclude<FingerName, FingerName.Thumb>,
    xOff: number,
    yOff: number,
    splayZ: number,
    segs: [number, number, number],
    widths: [number, number, number, number],
    thick: number,
  ): RoboticDigitRig => {
    const [lenP, lenM, lenD] = segs;
    const [w0, w1, w2, w3] = widths;

    const baseGroup = new THREE.Group();
    baseGroup.name = `${side}_${name}_MCP_Base`;
    baseGroup.position.set(xOff, yOff, 0);
    baseGroup.rotation.z = splayZ;
    palmGroup.add(baseGroup);
    debugJoints.push(baseGroup);

    const mcpDrum = buildHingeDrum(w0 * 0.54, w0 * 1.04, materials, geos);
    baseGroup.add(mcpDrum);

    const proximalPivot = new THREE.Group();
    proximalPivot.name = `${side}_${name}_Proximal`;
    baseGroup.add(proximalPivot);

    const proxSeg = buildMechanicalSegment(lenP, w0, w1, thick, false, materials, geos);
    proximalPivot.add(proxSeg);

    const middlePivot = new THREE.Group();
    middlePivot.name = `${side}_${name}_Middle`;
    middlePivot.position.set(0, lenP, 0);
    proximalPivot.add(middlePivot);
    debugJoints.push(middlePivot);

    const pipDrum = buildHingeDrum(w1 * 0.52, w1 * 1.04, materials, geos);
    middlePivot.add(pipDrum);

    const midSeg = buildMechanicalSegment(lenM, w1, w2, thick * 0.90, false, materials, geos);
    middlePivot.add(midSeg);

    const distalPivot = new THREE.Group();
    distalPivot.name = `${side}_${name}_Distal`;
    distalPivot.position.set(0, lenM, 0);
    middlePivot.add(distalPivot);
    debugJoints.push(distalPivot);

    const dipDrum = buildHingeDrum(w2 * 0.48, w2 * 1.04, materials, geos);
    distalPivot.add(dipDrum);

    const distSeg = buildMechanicalSegment(lenD, w2, w3, thick * 0.80, true, materials, geos);
    distalPivot.add(distSeg);

    const tipNode = new THREE.Object3D();
    tipNode.name = `${side}_${name}_Tip`;
    tipNode.position.set(0, lenD, 0);
    distalPivot.add(tipNode);
    debugJoints.push(tipNode);

    return {
      name,
      baseGroup,
      proximalPivot,
      middlePivot,
      distalPivot,
      segmentCount: 3,
      segmentLengths: [lenP, lenM, lenD],
      totalLength: lenP + lenM + lenD,
      tipNode,
    };
  };

  // Clear, non-overlapping anatomical spacing with balanced fan angles around the middle digit
  const index = buildFinger(
    FingerName.Index,
    thumbSideSign * 0.0435,
    0.112,
    -thumbSideSign * 0.112,
    [0.043, 0.030, 0.025],
    [0.0168, 0.0154, 0.0138, 0.0120],
    0.0172,
  );
  const middle = buildFinger(
    FingerName.Middle,
    thumbSideSign * 0.0150,
    0.119,
    -thumbSideSign * 0.018,
    [0.049, 0.034, 0.029],
    [0.0176, 0.0162, 0.0146, 0.0126],
    0.0182,
  );
  const ring = buildFinger(
    FingerName.Ring,
    thumbSideSign * -0.0135,
    0.1145,
    thumbSideSign * 0.058,
    [0.045, 0.031, 0.027],
    [0.0165, 0.0152, 0.0136, 0.0118],
    0.0170,
  );
  const little = buildFinger(
    FingerName.Little,
    thumbSideSign * -0.0405,
    0.1045,
    thumbSideSign * 0.145,
    [0.036, 0.025, 0.021],
    [0.0142, 0.0130, 0.0116, 0.0102],
    0.0150,
  );

  // Opposable 2-segment robotic thumb with inward-facing palmar pad & clean palm socket
  const thumbBase = new THREE.Group();
  thumbBase.name = `${side}_thumb_CMC_Base`;
  thumbBase.position.set(thumbSideSign * 0.055, 0.034, 0.0115);
  thumbBase.rotation.set(0.16, -thumbSideSign * 0.42, -thumbSideSign * 0.72);
  palmGroup.add(thumbBase);
  debugJoints.push(thumbBase);

  const gimbalGeo = new THREE.SphereGeometry(0.0144, 18, 14);
  geos.push(gimbalGeo);
  const gimbal = new THREE.Mesh(gimbalGeo, materials.graphite);
  gimbal.castShadow = true;
  thumbBase.add(gimbal);

  const gCollarGeo = new THREE.TorusGeometry(0.0152, 0.0022, 8, 20);
  gCollarGeo.rotateX(Math.PI / 2);
  geos.push(gCollarGeo);
  const gCollar = new THREE.Mesh(gCollarGeo, materials.cyanTrim);
  gCollar.position.y = 0.006;
  thumbBase.add(gCollar);

  const metaLen = 0.036;
  const metaSeg = buildMechanicalSegment(metaLen, 0.0215, 0.0195, 0.019, false, materials, geos);
  thumbBase.add(metaSeg);

  const tProxLen = 0.039;
  const thumbProx = new THREE.Group();
  thumbProx.name = `${side}_thumb_Proximal`;
  thumbProx.position.set(0, metaLen, 0);
  // Subtle inward roll so the distal thumb pad faces the fingertips during opposition
  thumbProx.rotation.y = -thumbSideSign * 0.18;
  thumbBase.add(thumbProx);
  debugJoints.push(thumbProx);

  const tMcpDrum = buildHingeDrum(0.0116, 0.022, materials, geos);
  thumbProx.add(tMcpDrum);

  const tProxSeg = buildMechanicalSegment(tProxLen, 0.0205, 0.0185, 0.018, false, materials, geos);
  thumbProx.add(tProxSeg);

  const tDistLen = 0.032;
  const thumbDist = new THREE.Group();
  thumbDist.name = `${side}_thumb_Distal`;
  thumbDist.position.set(0, tProxLen, 0);
  thumbProx.add(thumbDist);
  debugJoints.push(thumbDist);

  const tIpDrum = buildHingeDrum(0.0102, 0.020, materials, geos);
  thumbDist.add(tIpDrum);

  const tDistSeg = buildMechanicalSegment(tDistLen, 0.0182, 0.0158, 0.0162, true, materials, geos);
  thumbDist.add(tDistSeg);

  const thumbTip = new THREE.Object3D();
  thumbTip.name = `${side}_thumb_Tip`;
  thumbTip.position.set(0, tDistLen, 0);
  thumbDist.add(thumbTip);
  debugJoints.push(thumbTip);

  const thumb: RoboticDigitRig = {
    name: FingerName.Thumb,
    baseGroup: thumbBase,
    proximalPivot: thumbProx,
    middlePivot: null,
    distalPivot: thumbDist,
    segmentCount: 2,
    segmentLengths: [tProxLen, tDistLen],
    totalLength: tProxLen + tDistLen,
    tipNode: thumbTip,
  };

  return {
    side,
    thumbSideSign,
    root,
    poseOffsetGroup,
    wristHousing,
    wristPivot,
    palmGroup,
    digits: {
      [FingerName.Thumb]: thumb,
      [FingerName.Index]: index,
      [FingerName.Middle]: middle,
      [FingerName.Ring]: ring,
      [FingerName.Little]: little,
    },
    wristMarker,
    geometries: geos,
    debugJoints,
  };
}
