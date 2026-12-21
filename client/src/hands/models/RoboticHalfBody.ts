/**
 * RoboticHalfBody: High-craft sculpted brushed-gunmetal humanoid upper body
 * modeled after the dark titanium reference aesthetic:
 *   - Multi-plate sculpted helmet with brow ridge, tapered V-chin, carbon-weave
 *     temple chassis, glowing electric-blue eyes behind glossy glass domes,
 *     glowing blue chin vent, layered ear-hub headsets with stacked blue LED arcs,
 *     and angled warm-amber jaw vents.
 *   - Articulated carbon-weave cervical spine with hydraulic chrome damper rods
 *     and curved high-collar armor wings cradling recessed warm-amber vents.
 *   - Two-tier hexagonal brushed-titanium chest carapace with chamfered flanks,
 *     concentric chrome sternum medallion, recessed heatsink cavity, glowing
 *     electric-blue hex reactor core behind glass, triple blue micro-dots,
 *     and shrouded warm-amber side-torso turbine vents.
 *   - Sculpted dorsal armor carapace and glowing spine vents for 360° orbit views.
 *   - Segmented carbon-weave waist with overlapping abdominal ribs, lateral piston
 *     struts, oblique armor plates, and subtle amber core glow.
 *   - Layered arched shoulder pauldrons, articulated rotary sockets, sculpted bicep
 *     shells, and LIVE forearms with wrist coupling collars merging cleanly into
 *     both signing hands.
 */

import * as THREE from "three";
import { RoboticHandMaterials } from "../materials";

export interface RoboticHalfBodyData {
  root: THREE.Group;
  headPivot: THREE.Group;
  geometries: THREE.BufferGeometry[];
  update: (
    timeSec: number,
    reducedMotion: boolean,
    leftWristWorld: THREE.Vector3,
    rightWristWorld: THREE.Vector3,
    leftScale?: number,
    rightScale?: number,
  ) => void;
}

const DOWN_AXIS = new THREE.Vector3(0, -1, 0);
const _wLocal = new THREE.Vector3();
const _toW = new THREE.Vector3();
const _u = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _v = new THREE.Vector3();
const _eLocal = new THREE.Vector3();
const _sToE = new THREE.Vector3();
const _eToW = new THREE.Vector3();
const _invQ = new THREE.Quaternion();
const _shQ = new THREE.Quaternion();
const _elQ = new THREE.Quaternion();

const UPPER_ARM_LEN = 0.24;
const FOREARM_LEN = 0.212;

function makeHexShape(wBottom: number, wMid: number, wTop: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-wBottom * 0.5, 0);
  s.lineTo(wBottom * 0.5, 0);
  s.lineTo(wMid * 0.5, h * 0.46);
  s.lineTo(wTop * 0.5, h);
  s.lineTo(-wTop * 0.5, h);
  s.lineTo(-wMid * 0.5, h * 0.46);
  s.closePath();
  return s;
}

interface TorsoStation {
  y: number;
  rx: number;
  rzf: number;
  rzb: number;
  sq: number;
}

// Sculpted athletic humanoid upper torso profile (waist cap -> abdomen -> ribcage -> broad chest -> clavicle -> neck)
const TORSO_STATIONS: TorsoStation[] = [
  { y: -0.186, rx: 0.048, rzf: 0.036, rzb: 0.036, sq: 2.0 },
  { y: -0.145, rx: 0.064, rzf: 0.046, rzb: 0.044, sq: 2.1 },
  { y: -0.095, rx: 0.08, rzf: 0.056, rzb: 0.052, sq: 2.22 },
  { y: -0.038, rx: 0.102, rzf: 0.068, rzb: 0.06, sq: 2.34 },
  { y: 0.025, rx: 0.132, rzf: 0.084, rzb: 0.07, sq: 2.52 },
  { y: 0.088, rx: 0.15, rzf: 0.09, rzb: 0.076, sq: 2.58 },
  { y: 0.142, rx: 0.142, rzf: 0.076, rzb: 0.069, sq: 2.48 },
  { y: 0.174, rx: 0.096, rzf: 0.058, rzb: 0.056, sq: 2.25 },
  { y: 0.188, rx: 0.058, rzf: 0.044, rzb: 0.044, sq: 2.05 },
];

function sampleTorsoStation(yRaw: number): TorsoStation {
  const y0 = TORSO_STATIONS[0].y;
  const y1 = TORSO_STATIONS[TORSO_STATIONS.length - 1].y;
  const y = THREE.MathUtils.clamp(yRaw, y0, y1);
  let i = 0;
  while (i < TORSO_STATIONS.length - 2 && TORSO_STATIONS[i + 1].y < y) i++;
  const a = TORSO_STATIONS[i];
  const b = TORSO_STATIONS[i + 1];
  const u = THREE.MathUtils.clamp((y - a.y) / (b.y - a.y || 1), 0, 1);
  const s = u * u * (3 - 2 * u);
  const w = u * 0.55 + s * 0.45;
  return {
    y,
    rx: a.rx + (b.rx - a.rx) * w,
    rzf: a.rzf + (b.rzf - a.rzf) * w,
    rzb: a.rzb + (b.rzb - a.rzb) * w,
    sq: a.sq + (b.sq - a.sq) * w,
  };
}

function evalTorsoBase(y: number, theta: number, out: THREE.Vector3): THREE.Vector3 {
  const st = sampleTorsoStation(y);
  const sTh = Math.sin(theta);
  const cTh = Math.cos(theta);
  // Subtle superellipse angularity for crisp armored pectoral/back planes
  const exp = 2 / st.sq;
  const sx = Math.sign(sTh) * Math.pow(Math.abs(sTh), exp);
  const cz = Math.sign(cTh) * Math.pow(Math.abs(cTh), exp);
  const rz = cTh >= 0 ? st.rzf : st.rzb;

  let x = st.rx * sx;
  let z = rz * cz;

  const front = Math.max(0, cTh);
  // Crisp flat-faceted heroic pectoral ridge + subtle center sternum chamfer
  const pecBand = smoothBand(y, 0.04, 0.105) * (1 - smoothBand(y, 0.145, 0.178));
  z += front * Math.pow(Math.abs(sTh), 0.7) * pecBand * 0.008;
  // Slight central pectoral slope down toward reactor recess
  z -= Math.pow(front, 4) * smoothBand(y, -0.02, 0.02) * (1 - smoothBand(y, 0.08, 0.115)) * 0.006;

  // Sculpted trapezius shoulder crest flare
  const trapMask =
    Math.pow(Math.abs(sTh), 1.4) * smoothBand(y, 0.11, 0.155) * (1 - smoothBand(y, 0.172, 0.188));
  x += Math.sign(sTh) * trapMask * 0.012;

  return out.set(x, y, z);
}

function evalTorsoNormal(y: number, theta: number, out: THREE.Vector3): THREE.Vector3 {
  const epsY = 0.004;
  const epsTh = 0.012;
  const y0 = Math.max(TORSO_STATIONS[0].y, y - epsY);
  const y1 = Math.min(TORSO_STATIONS[TORSO_STATIONS.length - 1].y, y + epsY);
  const p0 = evalTorsoBase(y, theta - epsTh, new THREE.Vector3());
  const p1 = evalTorsoBase(y, theta + epsTh, new THREE.Vector3());
  const q0 = evalTorsoBase(y0, theta, new THREE.Vector3());
  const q1 = evalTorsoBase(y1, theta, new THREE.Vector3());
  const dTh = p1.sub(p0);
  const dY = q1.sub(q0);
  out.crossVectors(dTh, dY);
  if (out.lengthSq() < 1e-10) out.set(Math.sin(theta), 0, Math.cos(theta));
  return out.normalize();
}

function evalTorsoOffset(
  y: number,
  theta: number,
  offset: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  evalTorsoBase(y, theta, out);
  if (offset !== 0) {
    const n = evalTorsoNormal(y, theta, new THREE.Vector3());
    out.addScaledVector(n, offset);
  }
  return out;
}

function buildTorsoPatchGeometry(
  uSegs: number,
  vSegs: number,
  yRange: [number, number],
  thetaRange: (y: number, vNorm: number) => [number, number],
  offsetFn: (y: number, theta: number, uNorm: number, vNorm: number) => number,
  wrapSeam = false,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();

  for (let iv = 0; iv <= vSegs; iv++) {
    const vNorm = iv / vSegs;
    const y = yRange[0] + (yRange[1] - yRange[0]) * vNorm;
    const [th0, th1] = thetaRange(y, vNorm);
    for (let iu = 0; iu <= uSegs; iu++) {
      const uNorm = iu / uSegs;
      const theta = wrapSeam && iu === uSegs ? th0 + Math.PI * 2 : th0 + (th1 - th0) * uNorm;
      evalTorsoOffset(y, theta, offsetFn(y, theta, uNorm, vNorm), p);
      positions.push(p.x, p.y, p.z);
      uvs.push(uNorm, vNorm);
    }
  }

  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function makeTorsoSurfaceTube(
  samples: Array<[number, number, number]>,
  radius: number,
  tubularSegs: number,
  radialSegs = 8,
  closed = false,
): THREE.TubeGeometry {
  const pts = samples.map(([y, th, off]) => evalTorsoOffset(y, th, off, new THREE.Vector3()));
  const curve = new THREE.CatmullRomCurve3(pts, closed);
  return new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, closed);
}

function buildSolidShellGeo(
  uSegs: number,
  vSegs: number,
  evalOuter: (u: number, v: number, out: THREE.Vector3) => THREE.Vector3,
  thickness: number,
): THREE.BufferGeometry {
  const cols = uSegs + 1;
  const rows = vSegs + 1;
  const nVerts = cols * rows;
  const outerPts: THREE.Vector3[] = new Array(nVerts);

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      outerPts[iv * cols + iu] = evalOuter(u, v, new THREE.Vector3());
    }
  }

  // Smooth vertex normals computed via central differences on outer grid (dP/du × dP/dv points outward)
  const positions: number[] = new Array(nVerts * 2 * 3);
  const uvs: number[] = new Array(nVerts * 2 * 2);
  const tU = new THREE.Vector3();
  const tV = new THREE.Vector3();
  const n = new THREE.Vector3();
  const innerP = new THREE.Vector3();

  for (let iv = 0; iv <= vSegs; iv++) {
    const iv0 = Math.max(0, iv - 1);
    const iv1 = Math.min(vSegs, iv + 1);
    for (let iu = 0; iu <= uSegs; iu++) {
      const iu0 = Math.max(0, iu - 1);
      const iu1 = Math.min(uSegs, iu + 1);
      const idx = iv * cols + iu;
      const p = outerPts[idx];

      tU.subVectors(outerPts[iv * cols + iu1], outerPts[iv * cols + iu0]);
      tV.subVectors(outerPts[iv1 * cols + iu], outerPts[iv0 * cols + iu]);
      n.crossVectors(tU, tV);
      if (n.lengthSq() < 1e-12) n.set(0, 1, 0);
      n.normalize();

      const o3 = idx * 3;
      positions[o3] = p.x;
      positions[o3 + 1] = p.y;
      positions[o3 + 2] = p.z;
      uvs[idx * 2] = iu / uSegs;
      uvs[idx * 2 + 1] = iv / vSegs;

      innerP.copy(p).addScaledVector(n, -thickness);
      const iIdx = nVerts + idx;
      const i3 = iIdx * 3;
      positions[i3] = innerP.x;
      positions[i3 + 1] = innerP.y;
      positions[i3 + 2] = innerP.z;
      uvs[iIdx * 2] = iu / uSegs;
      uvs[iIdx * 2 + 1] = iv / vSegs;
    }
  }

  const indices: number[] = [];
  // Outer face (outward) and inner face (reversed outward)
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * cols + iu;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
      indices.push(nVerts + a, nVerts + d, nVerts + b, nVerts + a, nVerts + c, nVerts + d);
    }
  }
  // Stitch all 4 rim boundaries so shell is completely watertight from every viewing angle
  for (let iu = 0; iu < uSegs; iu++) {
    // Bottom rim (v = 0)
    const o0 = iu;
    const o1 = iu + 1;
    indices.push(o0, nVerts + o0, nVerts + o1, o0, nVerts + o1, o1);
    // Top rim (v = vSegs)
    const t0 = vSegs * cols + iu;
    const t1 = t0 + 1;
    indices.push(t0, t1, nVerts + t1, t0, nVerts + t1, nVerts + t0);
  }
  for (let iv = 0; iv < vSegs; iv++) {
    // Left rim (u = 0)
    const l0 = iv * cols;
    const l1 = l0 + cols;
    indices.push(l0, l1, nVerts + l1, l0, nVerts + l1, nVerts + l0);
    // Right rim (u = uSegs)
    const r0 = iv * cols + uSegs;
    const r1 = r0 + cols;
    indices.push(r0, nVerts + r0, nVerts + r1, r0, nVerts + r1, r1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildPauldronDomeGeo(side: -1 | 1): THREE.BufferGeometry {
  // Watertight multi-faceted curved titanium shoulder pauldron hugging the deltoid ball
  // Guaranteed outward winding on both left (-1) and right (+1) sides with zero negative scaling
  return buildSolidShellGeo(
    22,
    14,
    (u, v, out) => {
      const elev = -0.32 + v * 1.48;
      // Right (+1): az sweeps front->back so dP/du × dP/dv points +X (outward)
      // Left (-1): az sweeps back->front so dP/du × dP/dv points -X (outward)
      const az = side === 1 ? (0.5 - u) * 1.95 : (u - 0.5) * 1.95;
      const rLat = 0.056 + Math.sin(v * Math.PI) * 0.008;
      const bevel = Math.sin(u * Math.PI) * Math.pow(v, 1.5) * 0.005;
      const x = side * (Math.cos(elev) * Math.cos(az) * rLat + bevel * 0.4);
      const y = Math.sin(elev) * 0.06 + 0.012 + bevel;
      const z = Math.cos(elev) * Math.sin(az) * 0.068;
      return out.set(x, y, z);
    },
    0.0065,
  );
}

function buildCollarWingGeo(side: -1 | 1): THREE.BufferGeometry {
  // Symmetric sculpted watertight high V-collar blade cradling side & back of cervical spine
  // Keeps front throat open for chin guard & warm-amber throat glint
  const thStart = side === 1 ? 0.56 : -2.6;
  const thEnd = side === 1 ? 2.6 : -0.56;
  return buildSolidShellGeo(
    18,
    10,
    (u, v, out) => {
      const th = thStart + (thEnd - thStart) * u;
      // Distance from front edge (0 = front V-cutout, 1 = rear nape)
      const fromFront = side === 1 ? u : 1 - u;
      const h = 0.036 + Math.pow(Math.sin(fromFront * Math.PI * 0.72), 0.85) * 0.044;
      const yBase = 0.002 + (1 - fromFront) * 0.006;
      const y = yBase + v * h;
      const flare = Math.pow(v, 1.15) * 0.019;
      const rX = 0.056 + flare + Math.sin(fromFront * Math.PI) * 0.006;
      const rZ = 0.05 + flare * 0.85;
      return out.set(Math.sin(th) * rX, y, Math.cos(th) * rZ);
    },
    0.0065,
  );
}

const HEAD_HEIGHT = 0.204;

interface HeadStation {
  t: number;
  rx: number;
  rzf: number;
  rzb: number;
}

// Anatomical humanoid helmet silhouette: pointed V-chin -> sculpted jaw -> high brow -> domed cranium
const HEAD_STATIONS: HeadStation[] = [
  { t: 0.0, rx: 0.0, rzf: 0.0, rzb: 0.0 },
  { t: 0.025, rx: 0.011, rzf: 0.017, rzb: 0.012 },
  { t: 0.065, rx: 0.019, rzf: 0.03, rzb: 0.023 },
  { t: 0.14, rx: 0.03, rzf: 0.044, rzb: 0.036 },
  { t: 0.25, rx: 0.042, rzf: 0.056, rzb: 0.05 },
  { t: 0.39, rx: 0.053, rzf: 0.065, rzb: 0.064 },
  { t: 0.54, rx: 0.062, rzf: 0.072, rzb: 0.077 },
  { t: 0.69, rx: 0.067, rzf: 0.074, rzb: 0.086 },
  { t: 0.82, rx: 0.064, rzf: 0.066, rzb: 0.084 },
  { t: 0.92, rx: 0.049, rzf: 0.048, rzb: 0.065 },
  { t: 0.975, rx: 0.025, rzf: 0.024, rzb: 0.034 },
  { t: 1.0, rx: 0.0, rzf: 0.0, rzb: 0.0 },
];

function smoothBand(x: number, e0: number, e1: number): number {
  const u = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
  return u * u * (3 - 2 * u);
}

function sampleHeadRadii(tRaw: number): { rx: number; rzf: number; rzb: number } {
  const t = THREE.MathUtils.clamp(tRaw, 0, 1);
  let i = 0;
  while (i < HEAD_STATIONS.length - 2 && HEAD_STATIONS[i + 1].t < t) i++;
  const a = HEAD_STATIONS[i];
  const b = HEAD_STATIONS[i + 1];
  const u = THREE.MathUtils.clamp((t - a.t) / (b.t - a.t || 1), 0, 1);
  // Smoothstep blend avoids linear facet kinks while never overshooting
  const s = u * u * (3 - 2 * u);
  const w = u * 0.65 + s * 0.35;
  return {
    rx: a.rx + (b.rx - a.rx) * w,
    rzf: a.rzf + (b.rzf - a.rzf) * w,
    rzb: a.rzb + (b.rzb - a.rzb) * w,
  };
}

// Shield-shaped half-angle defining the sleek dark obsidian visor faceplate contour
function visorHalfAngle(t: number): number {
  const u = THREE.MathUtils.clamp((t - 0.145) / (0.815 - 0.145), 0, 1);
  const pts: Array<[number, number]> = [
    [0.0, 0.22],
    [0.18, 0.44],
    [0.42, 0.66],
    [0.68, 0.8],
    [0.86, 0.72],
    [1.0, 0.38],
  ];
  let idx = 0;
  while (idx < pts.length - 2 && pts[idx + 1][0] < u) idx++;
  const [u0, v0] = pts[idx];
  const [u1, v1] = pts[idx + 1];
  const f = THREE.MathUtils.clamp((u - u0) / (u1 - u0 || 1), 0, 1);
  const fs = f * f * (3 - 2 * f);
  return v0 + (v1 - v0) * fs;
}

function evalHeadBase(t: number, theta: number, out: THREE.Vector3): THREE.Vector3 {
  const { rx, rzf, rzb } = sampleHeadRadii(t);
  const st = Math.sin(theta);
  const ct = Math.cos(theta);
  const rz = ct >= 0 ? rzf : rzb;
  let x = rx * st;
  let y = t * HEAD_HEIGHT;
  let z = rz * ct;

  const front = Math.max(0, ct);
  const midMask = smoothBand(t, 0.08, 0.28) * (1 - smoothBand(t, 0.8, 0.96));

  // Subtle central brow-to-nose spine ridge so studio key light splits cleanly down the visor
  const ridge = Math.pow(front, 5) * smoothBand(t, 0.26, 0.44) * (1 - smoothBand(t, 0.72, 0.9));
  z += ridge * 0.002;

  // Sculpted angular cheekbone fullness just under temples
  const cheek = Math.sin(Math.min(1, Math.abs(theta) / 1.0) * Math.PI) * front;
  const cheekBand = smoothBand(t, 0.28, 0.44) * (1 - smoothBand(t, 0.56, 0.7));
  x += Math.sign(st) * cheek * cheekBand * 0.0022;
  z += cheek * cheekBand * 0.0018;

  // Slight crisp jaw tuck on lower back skull for athletic silhouette
  const jawBack = Math.max(0, -ct) * (1 - smoothBand(t, 0.14, 0.36));
  z += jawBack * 0.0038;

  // Subtle crown flatness across the very top edge
  y -= (1 - midMask) * smoothBand(t, 0.92, 1.0) * 0.0012;

  return out.set(x, y, z);
}

function evalHeadNormal(t: number, theta: number, out: THREE.Vector3): THREE.Vector3 {
  const epsT = 0.004;
  const epsTh = 0.008;
  const t0 = Math.max(0.002, t - epsT);
  const t1 = Math.min(0.998, t + epsT);
  const p0 = evalHeadBase(t, theta - epsTh, new THREE.Vector3());
  const p1 = evalHeadBase(t, theta + epsTh, new THREE.Vector3());
  const q0 = evalHeadBase(t0, theta, new THREE.Vector3());
  const q1 = evalHeadBase(t1, theta, new THREE.Vector3());
  const dTh = p1.sub(p0);
  const dT = q1.sub(q0);
  // (dP/dTheta) x (dP/dT) points outward on front (+X x +Y = +Z) and wraps cleanly 360°
  out.crossVectors(dTh, dT);
  if (out.lengthSq() < 1e-10) {
    out.set(Math.sin(theta), t > 0.5 ? 1 : -1, Math.cos(theta));
  }
  return out.normalize();
}

function evalHeadOffset(
  t: number,
  theta: number,
  offset: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  evalHeadBase(t, theta, out);
  if (offset !== 0) {
    const n = evalHeadNormal(t, theta, new THREE.Vector3());
    out.addScaledVector(n, offset);
  }
  return out;
}

function buildHeadPatchGeometry(
  uSegs: number,
  vSegs: number,
  vRange: [number, number],
  thetaRange: (t: number, vNorm: number) => [number, number],
  offsetFn: (t: number, theta: number, uNorm: number, vNorm: number) => number,
  wrapSeam = false,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();

  for (let iv = 0; iv <= vSegs; iv++) {
    const vNorm = iv / vSegs;
    const t = vRange[0] + (vRange[1] - vRange[0]) * vNorm;
    const [th0, th1] = thetaRange(t, vNorm);
    for (let iu = 0; iu <= uSegs; iu++) {
      const uNorm = iu / uSegs;
      const theta = wrapSeam && iu === uSegs ? th0 + Math.PI * 2 : th0 + (th1 - th0) * uNorm;
      evalHeadOffset(t, theta, offsetFn(t, theta, uNorm, vNorm), p);
      positions.push(p.x, p.y, p.z);
      uvs.push(uNorm, vNorm);
    }
  }

  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function makeSurfaceTube(
  samples: Array<[number, number, number]>,
  radius: number,
  tubularSegs: number,
  radialSegs = 8,
  closed = false,
): THREE.TubeGeometry {
  const pts = samples.map(([t, th, off]) => evalHeadOffset(t, th, off, new THREE.Vector3()));
  const curve = new THREE.CatmullRomCurve3(pts, closed);
  return new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, closed);
}

export function buildRoboticHalfBody(materials: RoboticHandMaterials): RoboticHalfBodyData {
  const geos: THREE.BufferGeometry[] = [];
  const root = new THREE.Group();
  root.name = "Hastivo_HalfBodyRobot";

  // Framed cleanly behind foreground signing hands so forearms rise smoothly at ~42° upward
  const basePosY = -0.06;
  const basePosZ = -0.22;
  root.position.set(0, basePosY, basePosZ);

  // Dynamic glow materials/handles cloned only for subtle alive breathing pulse
  const reactorGlowMat = materials.opticalAccent;
  const coreLight = new THREE.PointLight("#0ea5ff", 0.52, 0.52, 2);
  const amberLightLeft = new THREE.PointLight("#ff6e00", 0.28, 0.38, 2);
  const amberLightRight = new THREE.PointLight("#ff6e00", 0.28, 0.38, 2);
  const eyeLight = new THREE.PointLight("#22b8ff", 0.09, 0.28, 2);

  // =========================================================================
  // 1. RECONSTRUCTED TAPERED CARBON-WEAVE ABDOMEN & PISTON WAIST
  // =========================================================================
  const waistGroup = new THREE.Group();
  root.add(waistGroup);

  const FWD_Z_TORSO = new THREE.Vector3(0, 0, 1);

  // Continuous closed parametric carbon-weave inner torso chassis (y = -0.186 .. +0.188)
  const coreChassisGeo = buildTorsoPatchGeometry(
    48,
    28,
    [-0.186, 0.188],
    () => [-Math.PI, Math.PI],
    () => -0.0025,
    true,
  );
  geos.push(coreChassisGeo);
  const coreChassis = new THREE.Mesh(coreChassisGeo, materials.carbonWeave);
  coreChassis.castShadow = true;
  coreChassis.receiveShadow = true;
  waistGroup.add(coreChassis);

  // Sculpted overlapping curved abdominal armor bands hugging the waist taper
  [-0.068, -0.104, -0.138].forEach((yy, idx) => {
    const abBandGeo = buildTorsoPatchGeometry(
      24,
      6,
      [yy - 0.011, yy + 0.011],
      () => [-0.88, 0.88],
      (_y, _th, uNorm, vNorm) => {
        const edgeU = Math.sin(uNorm * Math.PI);
        const edgeV = Math.sin(vNorm * Math.PI);
        return 0.001 + edgeU * edgeV * (0.0065 - idx * 0.0008);
      },
    );
    geos.push(abBandGeo);
    const band = new THREE.Mesh(abBandGeo, idx === 0 ? materials.shellInner : materials.graphite);
    band.castShadow = true;
    band.receiveShadow = true;
    waistGroup.add(band);
  });

  // Recessed glowing warm-amber sternum-to-waist spine conduits
  ([-1, 1] as const).forEach((s) => {
    const spinePts: Array<[number, number, number]> = [
      [-0.138, s * 0.24, 0.0038],
      [-0.095, s * 0.21, 0.004],
      [-0.048, s * 0.19, 0.0038],
    ];
    const spineGeo = makeTorsoSurfaceTube(spinePts, 0.0024, 16, 6, false);
    geos.push(spineGeo);
    waistGroup.add(new THREE.Mesh(spineGeo, materials.amberGlow));
  });

  // Sculpted curved oblique flank armor blades + chrome hydraulic piston struts
  const waistPistonGeo = new THREE.CylinderGeometry(0.0048, 0.0048, 0.126, 12);
  geos.push(waistPistonGeo);
  const waistSleeveGeo = new THREE.CylinderGeometry(0.0076, 0.0076, 0.052, 12);
  geos.push(waistSleeveGeo);

  ([-1, 1] as const).forEach((s) => {
    const obGeo = buildTorsoPatchGeometry(
      12,
      14,
      [-0.156, -0.022],
      () => (s > 0 ? [0.68, 1.56] : [-1.56, -0.68]),
      (_y, _th, uNorm, vNorm) => {
        const edgeU = Math.sin(uNorm * Math.PI);
        const edgeV = smoothBand(vNorm, 0, 0.18) * (1 - smoothBand(vNorm, 0.82, 1.0));
        return 0.0005 + edgeU * edgeV * 0.0085;
      },
    );
    geos.push(obGeo);
    const plate = new THREE.Mesh(obGeo, materials.shellInner);
    plate.castShadow = true;
    plate.receiveShadow = true;
    waistGroup.add(plate);

    // Subtle warm-amber oblique seam accent hugging the waist-to-ribcage curve
    const wVentPts: Array<[number, number, number]> = [
      [-0.125, s * 0.64, 0.0042],
      [-0.088, s * 0.62, 0.0046],
      [-0.052, s * 0.6, 0.0044],
    ];
    const wVentGeo = makeTorsoSurfaceTube(wVentPts, 0.002, 12, 6, false);
    geos.push(wVentGeo);
    waistGroup.add(new THREE.Mesh(wVentGeo, materials.amberGlow));

    const piston = new THREE.Mesh(waistPistonGeo, materials.chrome);
    piston.position.set(s * 0.058, -0.1, 0.036);
    piston.rotation.z = s * 0.18;
    waistGroup.add(piston);

    const sleeve = new THREE.Mesh(waistSleeveGeo, materials.graphiteDark);
    sleeve.position.set(s * 0.052, -0.126, 0.036);
    sleeve.rotation.z = s * 0.18;
    waistGroup.add(sleeve);
  });

  // Sealed machined waist collar cap with bright chrome trim ring
  const waistCapGeo = new THREE.CylinderGeometry(0.056, 0.044, 0.022, 28);
  waistCapGeo.scale(1.18, 1, 0.78);
  geos.push(waistCapGeo);
  const waistCap = new THREE.Mesh(waistCapGeo, materials.graphiteDark);
  waistCap.position.set(0, -0.19, 0);
  waistGroup.add(waistCap);

  const waistTrimGeo = new THREE.TorusGeometry(0.049, 0.0034, 10, 32);
  waistTrimGeo.rotateX(Math.PI / 2);
  waistTrimGeo.scale(1.18, 1, 0.78);
  geos.push(waistTrimGeo);
  const waistTrim = new THREE.Mesh(waistTrimGeo, materials.chrome);
  waistTrim.position.set(0, -0.18, 0);
  waistGroup.add(waistTrim);

  // =========================================================================
  // 2. RECONSTRUCTED SCULPTED CHEST CARAPACE, REACTOR CORE & DORSAL ARMOR
  // =========================================================================
  const torsoGroup = new THREE.Group();
  root.add(torsoGroup);

  // 2a. Single curved brushed-titanium front chest carapace sculpted around the torso
  //     with recessed hexagonal thoracic cavity carved cleanly into the center
  const frontCarapaceGeo = buildTorsoPatchGeometry(
    42,
    26,
    [-0.032, 0.168],
    (y) => {
      const span = 0.88 + smoothBand(y, -0.032, 0.08) * 0.36;
      return [-span, span];
    },
    (y, theta, uNorm, vNorm) => {
      const edgeU = smoothBand(uNorm, 0, 0.1) * (1 - smoothBand(uNorm, 0.9, 1.0));
      const edgeV = smoothBand(vNorm, 0, 0.1) * (1 - smoothBand(vNorm, 0.88, 1.0));
      // Smooth recessed hexagonal thoracic reactor aperture in lower-mid chest
      const inY = smoothBand(y, -0.018, 0.008) * (1 - smoothBand(y, 0.072, 0.098));
      const maxTh = 0.42 + smoothBand(y, -0.018, 0.045) * 0.1 - smoothBand(y, 0.055, 0.095) * 0.08;
      const inTh = 1 - smoothBand(Math.abs(theta), maxTh - 0.12, maxTh);
      const cavityRecess = inY * inTh;
      const raisedArmor = 0.0085 * edgeU * edgeV;
      return -0.001 + raisedArmor - cavityRecess * 0.014;
    },
  );
  geos.push(frontCarapaceGeo);
  const frontCarapace = new THREE.Mesh(frontCarapaceGeo, materials.shell);
  frontCarapace.castShadow = true;
  frontCarapace.receiveShadow = true;
  torsoGroup.add(frontCarapace);

  // Crisp angled outer chamfer seam lines framing the pectoral plates
  const boltGeo = new THREE.CylinderGeometry(0.003, 0.003, 0.006, 6);
  boltGeo.rotateX(Math.PI / 2);
  geos.push(boltGeo);

  ([-1, 1] as const).forEach((s) => {
    const chestSeamPts: Array<[number, number, number]> = [
      [0.155, s * 0.44, 0.008],
      [0.122, s * 0.62, 0.0084],
      [0.072, s * 0.66, 0.0082],
      [0.016, s * 0.56, 0.0074],
    ];
    const chestSeamGeo = makeTorsoSurfaceTube(chestSeamPts, 0.0012, 22, 6, false);
    geos.push(chestSeamGeo);
    torsoGroup.add(new THREE.Mesh(chestSeamGeo, materials.graphiteDark));

    // Machined hex rivets anchoring upper pectoral panels
    [
      [0.128, s * 0.56],
      [0.076, s * 0.72],
    ].forEach(([by, bth]) => {
      const bPos = evalTorsoOffset(by, bth, 0.0078, new THREE.Vector3());
      const bNorm = evalTorsoNormal(by, bth, new THREE.Vector3());
      const bolt = new THREE.Mesh(boltGeo, materials.chrome);
      bolt.position.copy(bPos);
      bolt.quaternion.setFromUnitVectors(FWD_Z_TORSO, bNorm);
      torsoGroup.add(bolt);
    });
  });

  // 2b. Contoured dorsal back carapace + segmented spine armor fins + dorsal power node
  const backCarapaceGeo = buildTorsoPatchGeometry(
    36,
    24,
    [-0.032, 0.168],
    (y) => {
      const span = 0.9 + smoothBand(y, -0.032, 0.08) * 0.3;
      return [Math.PI - span, Math.PI + span];
    },
    (_y, _th, uNorm, vNorm) => {
      const edgeU = smoothBand(uNorm, 0, 0.1) * (1 - smoothBand(uNorm, 0.9, 1.0));
      const edgeV = smoothBand(vNorm, 0, 0.1) * (1 - smoothBand(vNorm, 0.88, 1.0));
      return -0.001 + 0.0085 * edgeU * edgeV;
    },
  );
  geos.push(backCarapaceGeo);
  const backCarapace = new THREE.Mesh(backCarapaceGeo, materials.shellInner);
  backCarapace.castShadow = true;
  backCarapace.receiveShadow = true;
  torsoGroup.add(backCarapace);

  const spineFinGeo = new THREE.BoxGeometry(0.036, 0.015, 0.016);
  geos.push(spineFinGeo);
  [0.14, 0.104, 0.068, 0.032].forEach((yy, idx) => {
    const finPos = evalTorsoOffset(yy, Math.PI, 0.009, new THREE.Vector3());
    const fin = new THREE.Mesh(spineFinGeo, idx === 0 ? materials.chrome : materials.graphite);
    fin.position.copy(finPos);
    fin.scale.x = 1 - idx * 0.08;
    torsoGroup.add(fin);
  });

  const backCoreGeo = new THREE.CylinderGeometry(0.014, 0.016, 0.01, 6);
  backCoreGeo.rotateX(Math.PI / 2);
  geos.push(backCoreGeo);
  const backCorePos = evalTorsoOffset(0.118, Math.PI, 0.012, new THREE.Vector3());
  const backCore = new THREE.Mesh(backCoreGeo, reactorGlowMat);
  backCore.position.copy(backCorePos);
  torsoGroup.add(backCore);

  // Subtle dorsal shoulder-blade warm-amber vents for 360° orbit inspection
  ([-1, 1] as const).forEach((s) => {
    const dVentPts: Array<[number, number, number]> = [
      [0.068, Math.PI + s * 0.56, 0.0086],
      [0.104, Math.PI + s * 0.64, 0.0086],
      [0.132, Math.PI + s * 0.58, 0.0086],
    ];
    const dVentGeo = makeTorsoSurfaceTube(dVentPts, 0.0022, 14, 6, false);
    geos.push(dVentGeo);
    torsoGroup.add(new THREE.Mesh(dVentGeo, materials.amberGlow));
  });

  // 2c. Iconic concentric chrome upper-sternum medallion tangent-aligned to chest slope
  const medPos = evalTorsoOffset(0.128, 0, 0.0076, new THREE.Vector3());
  const medNorm = evalTorsoNormal(0.128, 0, new THREE.Vector3());
  const medGroup = new THREE.Group();
  medGroup.position.copy(medPos);
  medGroup.quaternion.setFromUnitVectors(FWD_Z_TORSO, medNorm);
  torsoGroup.add(medGroup);

  const medBaseGeo = new THREE.CylinderGeometry(0.032, 0.035, 0.008, 32);
  medBaseGeo.rotateX(Math.PI / 2);
  geos.push(medBaseGeo);
  medGroup.add(new THREE.Mesh(medBaseGeo, materials.graphiteDark));

  const medOuterGeo = new THREE.TorusGeometry(0.029, 0.0046, 12, 36);
  geos.push(medOuterGeo);
  const medOuter = new THREE.Mesh(medOuterGeo, materials.chrome);
  medOuter.position.z = 0.0035;
  medGroup.add(medOuter);

  const medRingGeo = new THREE.TorusGeometry(0.019, 0.003, 10, 28);
  geos.push(medRingGeo);
  const medRing = new THREE.Mesh(medRingGeo, materials.shellInner);
  medRing.position.z = 0.0052;
  medGroup.add(medRing);

  const medCenterGeo = new THREE.CylinderGeometry(0.011, 0.012, 0.008, 24);
  medCenterGeo.rotateX(Math.PI / 2);
  geos.push(medCenterGeo);
  const medCenter = new THREE.Mesh(medCenterGeo, materials.graphite);
  medCenter.position.z = 0.0032;
  medGroup.add(medCenter);

  const medGlowGeo = new THREE.TorusGeometry(0.0135, 0.0013, 8, 28);
  geos.push(medGlowGeo);
  const medGlow = new THREE.Mesh(medGlowGeo, reactorGlowMat);
  medGlow.position.z = 0.0062;
  medGroup.add(medGlow);

  // 2d. Recessed thoracic hex reactor housing + electric-blue core + soft radial glow halo
  const cavityShape = makeHexShape(0.08, 0.118, 0.094, 0.09);
  const cavityGeo = new THREE.ExtrudeGeometry(cavityShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.007,
    bevelThickness: 0.005,
    steps: 1,
  });
  cavityGeo.translate(0, -0.045, -0.004);
  geos.push(cavityGeo);

  const reactorPos = evalTorsoOffset(0.036, 0, -0.0025, new THREE.Vector3());
  const reactorNorm = evalTorsoNormal(0.036, 0, new THREE.Vector3());
  const reactorGroup = new THREE.Group();
  reactorGroup.position.copy(reactorPos);
  reactorGroup.quaternion.setFromUnitVectors(FWD_Z_TORSO, reactorNorm);
  torsoGroup.add(reactorGroup);

  reactorGroup.add(new THREE.Mesh(cavityGeo, materials.graphiteDark));

  // Crisp machined chrome hex bezel framing glowing core
  const bezelHexShape = makeHexShape(0.056, 0.082, 0.068, 0.056);
  const bezelHexGeo = new THREE.ExtrudeGeometry(bezelHexShape, {
    depth: 0.006,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.003,
    bevelThickness: 0.0025,
  });
  bezelHexGeo.translate(0, -0.028, 0.01);
  geos.push(bezelHexGeo);
  reactorGroup.add(new THREE.Mesh(bezelHexGeo, materials.chrome));

  // Electric-blue hexagonal core reactor module
  const coreHexShape = makeHexShape(0.046, 0.068, 0.056, 0.046);
  const coreHexGeo = new THREE.ExtrudeGeometry(coreHexShape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.0025,
    bevelThickness: 0.002,
  });
  coreHexGeo.translate(0, -0.023, 0.012);
  geos.push(coreHexGeo);
  reactorGroup.add(new THREE.Mesh(coreHexGeo, materials.cyanTrim));

  const mainLensGeo = new THREE.CylinderGeometry(0.012, 0.013, 0.008, 24);
  mainLensGeo.rotateX(Math.PI / 2);
  geos.push(mainLensGeo);
  const mainLens = new THREE.Mesh(mainLensGeo, reactorGlowMat);
  mainLens.position.set(0, 0, 0.02);
  reactorGroup.add(mainLens);

  const mainCoreDotGeo = new THREE.SphereGeometry(0.0052, 14, 10);
  geos.push(mainCoreDotGeo);
  const mainCoreDot = new THREE.Mesh(mainCoreDotGeo, materials.eyeCore);
  mainCoreDot.scale.set(1, 1, 0.45);
  mainCoreDot.position.set(0, 0, 0.024);
  reactorGroup.add(mainCoreDot);

  const coreHaloGeo = new THREE.TorusGeometry(0.0165, 0.0017, 8, 24);
  geos.push(coreHaloGeo);
  const coreHalo = new THREE.Mesh(coreHaloGeo, reactorGlowMat);
  coreHalo.position.set(0, 0, 0.022);
  reactorGroup.add(coreHalo);

  // Soft additive radial cyan glow halo echoing reference reactor bloom
  const reactorHaloGeo = new THREE.PlaneGeometry(0.095, 0.088);
  geos.push(reactorHaloGeo);
  const reactorHalo = new THREE.Mesh(reactorHaloGeo, materials.eyeHalo);
  reactorHalo.position.set(0, 0, 0.025);
  reactorGroup.add(reactorHalo);

  // Glossy curved protective dome over reactor core
  const reactorGlassGeo = new THREE.SphereGeometry(0.019, 20, 14);
  reactorGlassGeo.scale(1.22, 1.0, 0.4);
  geos.push(reactorGlassGeo);
  const reactorGlass = new THREE.Mesh(reactorGlassGeo, materials.lensGlass);
  reactorGlass.position.set(0, 0, 0.023);
  reactorGroup.add(reactorGlass);

  const subLensGeo = new THREE.CylinderGeometry(0.0048, 0.0048, 0.008, 16);
  subLensGeo.rotateX(Math.PI / 2);
  geos.push(subLensGeo);
  ([-1, 1] as const).forEach((s) => {
    const sl = new THREE.Mesh(subLensGeo, reactorGlowMat);
    sl.position.set(s * 0.021, 0.002, 0.019);
    reactorGroup.add(sl);
  });

  // Layered warm-amber internal radiator ribs inside the lower thoracic cavity
  const amberRibGeo = new THREE.BoxGeometry(0.0052, 0.04, 0.008);
  geos.push(amberRibGeo);
  ([-1, 1] as const).forEach((s) => {
    const rOuter = new THREE.Mesh(amberRibGeo, materials.amberGlow);
    rOuter.position.set(s * 0.046, -0.028, 0.01);
    rOuter.rotation.z = s * 0.44;
    reactorGroup.add(rOuter);

    const rInner = new THREE.Mesh(amberRibGeo, materials.amberGlow);
    rInner.position.set(s * 0.036, -0.036, 0.01);
    rInner.rotation.z = s * 0.44;
    rInner.scale.y = 0.72;
    reactorGroup.add(rInner);
  });

  // Triple glowing electric-blue micro-dots below reactor core
  const microDotGeo = new THREE.SphereGeometry(0.0032, 12, 12);
  geos.push(microDotGeo);
  [-0.013, 0, 0.013].forEach((dx) => {
    const dot = new THREE.Mesh(microDotGeo, reactorGlowMat);
    dot.position.set(dx, -0.056, 0.011);
    reactorGroup.add(dot);
  });

  // 2e. Hexagonal angled side-torso warm-amber turbine vents mounted flush on ribcage curve
  const sideVentShroudShape = makeHexShape(0.026, 0.036, 0.028, 0.056);
  const sideVentShroudGeo = new THREE.ExtrudeGeometry(sideVentShroudShape, {
    depth: 0.012,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.003,
    bevelThickness: 0.003,
  });
  sideVentShroudGeo.translate(0, -0.028, -0.006);
  geos.push(sideVentShroudGeo);

  const sideVentCoreGeo = new THREE.BoxGeometry(0.018, 0.042, 0.01);
  geos.push(sideVentCoreGeo);
  const louverGeo = new THREE.BoxGeometry(0.024, 0.0028, 0.014);
  geos.push(louverGeo);

  ([-1, 1] as const).forEach((s) => {
    const vPos = evalTorsoOffset(0.044, s * 1.04, 0.0065, new THREE.Vector3());
    const vNorm = evalTorsoNormal(0.044, s * 1.04, new THREE.Vector3());
    const sideGroup = new THREE.Group();
    sideGroup.position.copy(vPos);
    sideGroup.quaternion.setFromUnitVectors(FWD_Z_TORSO, vNorm);
    sideGroup.rotation.z += s * -0.18;
    torsoGroup.add(sideGroup);

    sideGroup.add(new THREE.Mesh(sideVentShroudGeo, materials.graphiteDark));
    const sVent = new THREE.Mesh(sideVentCoreGeo, materials.amberGlow);
    sVent.position.z = 0.0025;
    sideGroup.add(sVent);

    [-0.014, -0.004, 0.006, 0.016].forEach((ly) => {
      const lv = new THREE.Mesh(louverGeo, materials.shellInner);
      lv.position.set(0, ly, 0.0045);
      sideGroup.add(lv);
    });
  });

  // Calibrated internal point lights reflecting blue reactor & warm amber vents across titanium
  coreLight.position.set(0, 0.036, 0.13);
  torsoGroup.add(coreLight);
  amberLightLeft.position.set(-0.14, 0.045, 0.09);
  torsoGroup.add(amberLightLeft);
  amberLightRight.position.set(0.14, 0.045, 0.09);
  torsoGroup.add(amberLightRight);

  // 2f. Sculpted curved clavicle armor bridges + recessed warm-amber collar vents
  ([-1, 1] as const).forEach((s) => {
    const clavPatchGeo = buildTorsoPatchGeometry(
      14,
      8,
      [0.142, 0.178],
      () => (s > 0 ? [0.22, 1.48] : [-1.48, -0.22]),
      (_y, _th, uNorm, vNorm) => {
        const edgeU = Math.sin(uNorm * Math.PI);
        const edgeV = smoothBand(vNorm, 0, 0.25) * (1 - smoothBand(vNorm, 0.78, 1.0));
        return 0.001 + edgeU * edgeV * 0.009;
      },
    );
    geos.push(clavPatchGeo);
    const cPlate = new THREE.Mesh(clavPatchGeo, materials.shell);
    cPlate.castShadow = true;
    cPlate.receiveShadow = true;
    torsoGroup.add(cPlate);

    const clavAmberPts: Array<[number, number, number]> = [
      [0.156, s * 0.42, 0.0065],
      [0.168, s * 0.62, 0.0068],
    ];
    const clavAmberGeo = makeTorsoSurfaceTube(clavAmberPts, 0.0032, 10, 6, false);
    geos.push(clavAmberGeo);
    torsoGroup.add(new THREE.Mesh(clavAmberGeo, materials.amberGlow));
  });

  // =========================================================================
  // 3. CARBON-WEAVE CERVICAL NECK, DAMPERS & SCULPTED HIGH V-COLLAR WINGS
  //    (Mounted under torsoGroup so neck & head follow torso lean organically)
  // =========================================================================
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 0.176, -0.004);
  torsoGroup.add(neckGroup);

  const neckColGeo = new THREE.CylinderGeometry(0.034, 0.044, 0.122, 24);
  geos.push(neckColGeo);
  const neckCol = new THREE.Mesh(neckColGeo, materials.carbonWeave);
  neckCol.position.set(0, 0.059, 0);
  neckCol.castShadow = true;
  neckGroup.add(neckCol);

  // Stacked machined cervical rings wrapping neck core
  const neckRingGeo = new THREE.TorusGeometry(0.039, 0.0034, 8, 24);
  neckRingGeo.rotateX(Math.PI / 2);
  geos.push(neckRingGeo);
  [0.022, 0.05, 0.078].forEach((ny, idx) => {
    const r = new THREE.Mesh(neckRingGeo, materials.graphiteDark);
    r.position.set(0, ny, 0);
    r.scale.setScalar(1 - idx * 0.07);
    neckGroup.add(r);
  });

  // Symmetric watertight curved high-collar armor blades cradling the sides & nape
  const pistonRodGeo = new THREE.CylinderGeometry(0.0042, 0.0042, 0.114, 12);
  geos.push(pistonRodGeo);
  const pistonCollarGeo = new THREE.CylinderGeometry(0.0072, 0.0072, 0.03, 12);
  geos.push(pistonCollarGeo);

  ([-1, 1] as const).forEach((s) => {
    const wingGeo = buildCollarWingGeo(s);
    geos.push(wingGeo);
    const wing = new THREE.Mesh(wingGeo, materials.shellInner);
    wing.position.set(0, 0.002, -0.004);
    wing.castShadow = true;
    wing.receiveShadow = true;
    neckGroup.add(wing);

    // Sculpted chrome-titanium upper rim tracing each collar blade edge
    const rimPts: THREE.Vector3[] = [];
    const thStart = s === 1 ? 0.56 : -2.6;
    const thEnd = s === 1 ? 2.6 : -0.56;
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const th = thStart + (thEnd - thStart) * u;
      const fromFront = s === 1 ? u : 1 - u;
      const h = 0.036 + Math.pow(Math.sin(fromFront * Math.PI * 0.72), 0.85) * 0.044;
      const yBase = 0.002 + (1 - fromFront) * 0.006;
      const rX = 0.056 + 0.019 + Math.sin(fromFront * Math.PI) * 0.006 - 0.002;
      const rZ = 0.05 + 0.019 * 0.85 - 0.002;
      rimPts.push(
        new THREE.Vector3(Math.sin(th) * rX, yBase + h + 0.001, Math.cos(th) * rZ - 0.004),
      );
    }
    const rimGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(rimPts, false),
      22,
      0.0032,
      8,
      false,
    );
    geos.push(rimGeo);
    neckGroup.add(new THREE.Mesh(rimGeo, materials.shell));

    // Recessed warm-amber side collar vent strip tucked cleanly inside upper flare
    const cVentPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 5; i++) {
      const fromFront = 0.24 + (0.62 - 0.24) * (i / 5);
      const u = s === 1 ? fromFront : 1 - fromFront;
      const th = thStart + (thEnd - thStart) * u;
      const h = 0.036 + Math.pow(Math.sin(fromFront * Math.PI * 0.72), 0.85) * 0.044;
      const yBase = 0.002 + (1 - fromFront) * 0.006;
      const rX = 0.056 + 0.01 + Math.sin(fromFront * Math.PI) * 0.006;
      const rZ = 0.05 + 0.0085;
      cVentPts.push(
        new THREE.Vector3(Math.sin(th) * rX, yBase + h * 0.56, Math.cos(th) * rZ - 0.004),
      );
    }
    const cVentGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(cVentPts, false),
      12,
      0.0018,
      6,
      false,
    );
    geos.push(cVentGeo);
    neckGroup.add(new THREE.Mesh(cVentGeo, materials.amberGlow));

    const rod = new THREE.Mesh(pistonRodGeo, materials.chrome);
    rod.position.set(s * 0.029, 0.056, 0.022);
    rod.rotation.z = s * -0.14;
    neckGroup.add(rod);

    const col = new THREE.Mesh(pistonCollarGeo, materials.graphiteDark);
    col.position.set(s * 0.032, 0.03, 0.022);
    col.rotation.z = s * -0.14;
    neckGroup.add(col);
  });

  // Articulated upper neck joint carrying the head
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.024, 0);
  neckGroup.add(neckPivot);

  // =========================================================================
  // 4. RECONSTRUCTED SCULPTED TITANIUM HEAD & DARK OBSIDIAN VISOR FACEPLATE
  //    (Built from unified parametric surface so visor, cheek blades, jaw vents,
  //    chin guard, eyes & ear pods lock flush with zero gaps or floating parts)
  // =========================================================================
  const headPivot = new THREE.Group();
  headPivot.name = "HalfBodyRobot_HeadPivot";
  headPivot.position.set(0, 0.076, 0.008);
  neckPivot.add(headPivot);

  const FWD_Z = new THREE.Vector3(0, 0, 1);

  // 4a. Primary 360° brushed-titanium outer helmet shell (recessed across visor aperture)
  const headShellGeo = buildHeadPatchGeometry(
    64,
    40,
    [0.004, 0.996],
    () => [-Math.PI, Math.PI],
    (t, theta) => {
      if (t >= 0.145 && t <= 0.815) {
        const edge = visorHalfAngle(t);
        const insideTh = 1 - smoothBand(Math.abs(theta), edge - 0.08, edge + 0.02);
        const insideT = smoothBand(t, 0.145, 0.175) * (1 - smoothBand(t, 0.785, 0.815));
        const visorRecess = insideTh * insideT;
        return -0.0028 * visorRecess;
      }
      return 0;
    },
    true,
  );
  geos.push(headShellGeo);
  const headShell = new THREE.Mesh(headShellGeo, materials.shell);
  headShell.castShadow = true;
  headShell.receiveShadow = true;
  headPivot.add(headShell);

  // 4b. Sleek dark obsidian-titanium shield visor faceplate seated flush inside helmet recess
  const visorGeo = buildHeadPatchGeometry(
    36,
    36,
    [0.145, 0.815],
    (t) => {
      const ha = visorHalfAngle(t);
      return [-ha, ha];
    },
    (_t, _th, uNorm, vNorm) => {
      // Gently beveled raised dome falling cleanly into the perimeter seam
      const edgeU = 1 - Math.abs(uNorm * 2 - 1);
      const edgeV = Math.min(vNorm, 1 - vNorm) * 2;
      const bevel = Math.min(smoothBand(edgeU, 0, 0.16), smoothBand(edgeV, 0, 0.12));
      return -0.0012 + bevel * 0.0028;
    },
  );
  geos.push(visorGeo);
  const visorMesh = new THREE.Mesh(visorGeo, materials.visorFace);
  visorMesh.castShadow = true;
  visorMesh.receiveShadow = true;
  headPivot.add(visorMesh);

  // 4c. Crisp dark recessed perimeter bezel tracing the exact visor shield contour
  const bezelPts: Array<[number, number, number]> = [];
  const bezelSteps = 18;
  for (let i = 0; i <= bezelSteps; i++) {
    const t = 0.145 + (0.815 - 0.145) * (i / bezelSteps);
    bezelPts.push([t, visorHalfAngle(t), 0.0005]);
  }
  for (let i = bezelSteps; i >= 0; i--) {
    const t = 0.145 + (0.815 - 0.145) * (i / bezelSteps);
    bezelPts.push([t, -visorHalfAngle(t), 0.0005]);
  }
  const bezelGeo = makeSurfaceTube(bezelPts, 0.0017, 64, 8, true);
  geos.push(bezelGeo);
  headPivot.add(new THREE.Mesh(bezelGeo, materials.graphiteDark));

  // 4d. Forehead crown notch + subtle symmetrical cranium seam lines sweeping toward occiput
  const crownNotchGeo = new THREE.BoxGeometry(0.022, 0.0046, 0.014);
  geos.push(crownNotchGeo);
  const crownPos = evalHeadOffset(0.945, 0.0, 0.0002, new THREE.Vector3());
  const crownNorm = evalHeadNormal(0.945, 0.0, new THREE.Vector3());
  const crownNotch = new THREE.Mesh(crownNotchGeo, materials.graphiteDark);
  crownNotch.position.copy(crownPos);
  crownNotch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), crownNorm);
  headPivot.add(crownNotch);

  ([-1, 1] as const).forEach((s) => {
    const seamPts: Array<[number, number, number]> = [
      [0.73, s * 0.72, 0.0003],
      [0.8, s * 0.86, 0.0003],
      [0.87, s * 0.98, 0.0003],
      [0.92, s * 1.18, 0.0003],
      [0.88, s * 1.56, 0.0003],
    ];
    const seamGeo = makeSurfaceTube(seamPts, 0.0009, 28, 6, false);
    geos.push(seamGeo);
    headPivot.add(new THREE.Mesh(seamGeo, materials.graphiteDark));

    // Tiny subtle forehead sensor rivets matching reference portrait
    const rivetGeo = new THREE.SphereGeometry(0.0014, 10, 8);
    geos.push(rivetGeo);
    const rPos = evalHeadOffset(0.84, s * 0.56, 0.0002, new THREE.Vector3());
    const rivet = new THREE.Mesh(rivetGeo, materials.graphiteDark);
    rivet.position.copy(rPos);
    headPivot.add(rivet);
  });

  // 4e. Sculpted angular cheekbone / jawline armor blades + slim warm-amber jaw vents
  ([-1, 1] as const).forEach((s) => {
    const cheekBladeGeo = buildHeadPatchGeometry(
      10,
      20,
      [0.145, 0.56],
      (t) => {
        const inner = visorHalfAngle(t) + 0.035;
        const flare = smoothBand(t, 0.145, 0.44) * 0.18 + 0.16;
        const outer = inner + flare;
        return s > 0 ? [inner, outer] : [-outer, -inner];
      },
      (_t, _th, uNorm, vNorm) => {
        const innerEdge = s > 0 ? uNorm : 1 - uNorm;
        const vFade = smoothBand(vNorm, 0, 0.14) * (1 - smoothBand(vNorm, 0.84, 1.0));
        const ridge = Math.sin(innerEdge * Math.PI) * 0.0032;
        return 0.0006 + ridge * vFade;
      },
    );
    geos.push(cheekBladeGeo);
    const cheekBlade = new THREE.Mesh(cheekBladeGeo, materials.shell);
    cheekBlade.castShadow = true;
    cheekBlade.receiveShadow = true;
    headPivot.add(cheekBlade);

    // Subtle dark inner jaw recess groove between visor edge and cheek armor blade
    const ventPts: Array<[number, number, number]> = [];
    for (let i = 0; i <= 6; i++) {
      const t = 0.21 + (0.37 - 0.21) * (i / 6);
      ventPts.push([t, s * (visorHalfAngle(t) + 0.042), 0.0005]);
    }
    const ventFrameGeo = makeSurfaceTube(ventPts, 0.0022, 16, 6, false);
    geos.push(ventFrameGeo);
    headPivot.add(new THREE.Mesh(ventFrameGeo, materials.graphiteDark));

    const amberSlitPts: Array<[number, number, number]> = [];
    for (let i = 0; i <= 6; i++) {
      const t = 0.22 + (0.36 - 0.22) * (i / 6);
      amberSlitPts.push([t, s * (visorHalfAngle(t) + 0.042), 0.0022]);
    }
    const amberSlitGeo = makeSurfaceTube(amberSlitPts, 0.0011, 16, 8, false);
    geos.push(amberSlitGeo);
    headPivot.add(new THREE.Mesh(amberSlitGeo, materials.amberGlow));
  });

  // 4f. Sculpted multi-faceted brushed-titanium chin guard + horizontal electric-blue slit
  const chinGuardGeo = buildHeadPatchGeometry(
    20,
    12,
    [0.018, 0.158],
    (t) => {
      const span = 0.56 + smoothBand(t, 0.018, 0.158) * 0.42;
      return [-span, span];
    },
    (_t, _th, uNorm, vNorm) => {
      const uFade = Math.sin(uNorm * Math.PI);
      const vFade = smoothBand(vNorm, 0, 0.2) * (1 - smoothBand(vNorm, 0.78, 1.0));
      return 0.0006 + uFade * vFade * 0.0032;
    },
  );
  geos.push(chinGuardGeo);
  const chinGuard = new THREE.Mesh(chinGuardGeo, materials.shell);
  chinGuard.castShadow = true;
  chinGuard.receiveShadow = true;
  headPivot.add(chinGuard);

  // Dark horizontal slot + glowing electric-blue chin slit + micro cyan halo
  const chinPos = evalHeadOffset(0.088, 0, 0.004, new THREE.Vector3());
  const chinNorm = evalHeadNormal(0.088, 0, new THREE.Vector3());
  const chinSlotGroup = new THREE.Group();
  chinSlotGroup.position.copy(chinPos);
  chinSlotGroup.quaternion.setFromUnitVectors(FWD_Z, chinNorm);
  headPivot.add(chinSlotGroup);

  const chinBezelGeo = new THREE.BoxGeometry(0.02, 0.0046, 0.0022);
  geos.push(chinBezelGeo);
  chinSlotGroup.add(new THREE.Mesh(chinBezelGeo, materials.graphiteDark));

  const chinLedGeo = new THREE.BoxGeometry(0.012, 0.002, 0.0026);
  geos.push(chinLedGeo);
  const chinLed = new THREE.Mesh(chinLedGeo, reactorGlowMat);
  chinLed.position.z = 0.0004;
  chinSlotGroup.add(chinLed);

  const chinHaloGeo = new THREE.PlaneGeometry(0.026, 0.011);
  geos.push(chinHaloGeo);
  const chinHalo = new THREE.Mesh(chinHaloGeo, materials.eyeHalo);
  chinHalo.position.z = 0.0021;
  chinSlotGroup.add(chinHalo);

  // 4g. Mechanical jaw struts & subtle central warm-amber throat glint under chin
  const jawStrutGeo = new THREE.CylinderGeometry(0.0032, 0.004, 0.056, 10);
  geos.push(jawStrutGeo);
  ([-1, 1] as const).forEach((s) => {
    const jStrut = new THREE.Mesh(jawStrutGeo, materials.graphiteDark);
    jStrut.position.set(s * 0.032, 0.018, -0.006);
    jStrut.rotation.set(-0.24, 0, s * 0.36);
    headPivot.add(jStrut);
  });

  const throatAmberGeo = new THREE.BoxGeometry(0.0042, 0.014, 0.006);
  geos.push(throatAmberGeo);
  const throatAmber = new THREE.Mesh(throatAmberGeo, materials.amberGlow);
  throatAmber.position.set(0, -0.006, 0.032);
  throatAmber.rotation.x = 0.12;
  headPivot.add(throatAmber);

  // 4h. Pinpoint luminous cyan-blue eyes with soft additive radial halos flush on visor
  const eyeSocketGeo = new THREE.CircleGeometry(0.0068, 24);
  geos.push(eyeSocketGeo);
  const eyeIrisGeo = new THREE.SphereGeometry(0.0042, 16, 12);
  geos.push(eyeIrisGeo);
  const eyeCoreGeo = new THREE.SphereGeometry(0.0022, 12, 10);
  geos.push(eyeCoreGeo);
  const eyeHaloGeo = new THREE.PlaneGeometry(0.038, 0.032);
  geos.push(eyeHaloGeo);
  const eyeGlassGeo = new THREE.SphereGeometry(0.0064, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
  eyeGlassGeo.rotateX(Math.PI / 2);
  geos.push(eyeGlassGeo);

  ([-1, 1] as const).forEach((s) => {
    const eyeT = 0.525;
    const eyeTh = s * 0.415;
    const ePos = evalHeadOffset(eyeT, eyeTh, 0.0021, new THREE.Vector3());
    const eNorm = evalHeadNormal(eyeT, eyeTh, new THREE.Vector3());

    const eyeGroup = new THREE.Group();
    eyeGroup.position.copy(ePos);
    eyeGroup.quaternion.setFromUnitVectors(FWD_Z, eNorm);
    headPivot.add(eyeGroup);

    const recess = new THREE.Mesh(eyeSocketGeo, materials.graphiteDark);
    recess.position.z = -0.0002;
    eyeGroup.add(recess);

    const iris = new THREE.Mesh(eyeIrisGeo, reactorGlowMat);
    iris.scale.set(1.05, 0.9, 0.36);
    iris.position.z = 0.0004;
    eyeGroup.add(iris);

    const core = new THREE.Mesh(eyeCoreGeo, materials.eyeCore);
    core.scale.set(1.05, 0.92, 0.48);
    core.position.z = 0.0011;
    eyeGroup.add(core);

    const cornea = new THREE.Mesh(eyeGlassGeo, materials.lensGlass);
    cornea.scale.set(1.0, 0.88, 0.42);
    cornea.position.z = 0.0006;
    eyeGroup.add(cornea);

    const halo = new THREE.Mesh(eyeHaloGeo, materials.eyeHalo);
    halo.position.z = 0.0024;
    eyeGroup.add(halo);
  });

  // 4i. Sleek layered ear-pod headsets with stacked electric-blue outer arc lights
  const earBaseGeo = new THREE.CylinderGeometry(0.032, 0.034, 0.015, 32);
  earBaseGeo.rotateZ(Math.PI / 2);
  geos.push(earBaseGeo);
  const earArcMainGeo = new THREE.TorusGeometry(0.0335, 0.0022, 10, 32, Math.PI * 1.15);
  earArcMainGeo.rotateY(Math.PI / 2);
  geos.push(earArcMainGeo);
  const earArcInnerGeo = new THREE.TorusGeometry(0.0285, 0.0014, 8, 28, Math.PI * 1.0);
  earArcInnerGeo.rotateY(Math.PI / 2);
  geos.push(earArcInnerGeo);
  const earShellGeo = new THREE.CylinderGeometry(0.022, 0.025, 0.018, 28);
  earShellGeo.rotateZ(Math.PI / 2);
  geos.push(earShellGeo);
  const earRingGeo = new THREE.TorusGeometry(0.015, 0.0017, 8, 24);
  earRingGeo.rotateY(Math.PI / 2);
  geos.push(earRingGeo);
  const earGlowGeo = new THREE.PlaneGeometry(0.026, 0.078);
  earGlowGeo.rotateY(Math.PI / 2);
  geos.push(earGlowGeo);

  ([-1, 1] as const).forEach((s) => {
    const temple = evalHeadOffset(0.515, s * Math.PI * 0.5, -0.002, new THREE.Vector3());
    const ear = new THREE.Group();
    ear.position.set(temple.x, temple.y, -0.004);
    ear.rotation.z = s * -0.07;
    headPivot.add(ear);

    ear.add(new THREE.Mesh(earBaseGeo, materials.graphiteDark));

    const outerArc = new THREE.Mesh(earArcMainGeo, reactorGlowMat);
    outerArc.position.x = s * 0.0065;
    outerArc.rotation.x = Math.PI * 0.92;
    ear.add(outerArc);

    const innerArc = new THREE.Mesh(earArcInnerGeo, reactorGlowMat);
    innerArc.position.x = s * 0.0115;
    innerArc.rotation.x = Math.PI * 1.0;
    ear.add(innerArc);

    const shellCap = new THREE.Mesh(earShellGeo, materials.shell);
    shellCap.position.x = s * 0.005;
    shellCap.castShadow = true;
    ear.add(shellCap);

    const hubRing = new THREE.Mesh(earRingGeo, materials.chrome);
    hubRing.position.x = s * 0.0145;
    ear.add(hubRing);

    const rimHalo = new THREE.Mesh(earGlowGeo, materials.eyeHalo);
    rimHalo.position.set(s * 0.016, -0.006, 0.004);
    ear.add(rimHalo);
  });

  // Gentle localized eye fill light casting faint cyan bounce across lower cheek bevels
  eyeLight.position.set(0, 0.108, 0.16);
  headPivot.add(eyeLight);

  // =========================================================================
  // 5. RIGID 2-BONE ANALYTICAL IK ARMS (SHOULDER -> ELBOW -> WRIST SOCKET)
  //    Zero rubber-band stretching: fixed anatomical bone lengths driven live!
  // =========================================================================
  const pauldronDomeGeoLeft = buildPauldronDomeGeo(-1);
  const pauldronDomeGeoRight = buildPauldronDomeGeo(1);
  geos.push(pauldronDomeGeoLeft, pauldronDomeGeoRight);

  const pauldronHubGeo = new THREE.CylinderGeometry(0.022, 0.024, 0.012, 24);
  pauldronHubGeo.rotateZ(Math.PI / 2);
  geos.push(pauldronHubGeo);

  const jointBallGeo = new THREE.SphereGeometry(0.043, 24, 20);
  geos.push(jointBallGeo);
  const shRingGeo = new THREE.TorusGeometry(0.026, 0.004, 10, 28);
  shRingGeo.rotateY(Math.PI / 2);
  geos.push(shRingGeo);
  const shCapRingGeo = new THREE.TorusGeometry(0.015, 0.0022, 8, 24);
  shCapRingGeo.rotateY(Math.PI / 2);
  geos.push(shCapRingGeo);

  // Fixed-length upper arm bone along -Y (0 .. -UPPER_ARM_LEN)
  const bicepCoreGeo = new THREE.CylinderGeometry(0.028, 0.025, UPPER_ARM_LEN, 22);
  bicepCoreGeo.translate(0, -UPPER_ARM_LEN * 0.5, 0);
  geos.push(bicepCoreGeo);

  const bicepShellGeo = new THREE.CylinderGeometry(
    0.036,
    0.031,
    UPPER_ARM_LEN * 0.72,
    28,
    1,
    false,
    -Math.PI * 0.65,
    Math.PI * 1.3,
  );
  bicepShellGeo.translate(0, -UPPER_ARM_LEN * 0.49, 0);
  geos.push(bicepShellGeo);

  const bicepRodGeo = new THREE.CylinderGeometry(0.004, 0.004, UPPER_ARM_LEN * 0.76, 10);
  bicepRodGeo.translate(0, -UPPER_ARM_LEN * 0.48, 0);
  geos.push(bicepRodGeo);

  const bicepAmberGeo = new THREE.BoxGeometry(0.01, 0.056, 0.014);
  geos.push(bicepAmberGeo);

  // Elbow hinge assembly
  const elbowBallGeo = new THREE.SphereGeometry(0.032, 22, 18);
  geos.push(elbowBallGeo);
  const elbowPinGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.072, 16);
  elbowPinGeo.rotateZ(Math.PI / 2);
  geos.push(elbowPinGeo);
  const elbowCollarGeo = new THREE.TorusGeometry(0.031, 0.0042, 10, 24);
  elbowCollarGeo.rotateX(Math.PI / 2);
  geos.push(elbowCollarGeo);

  // Fixed-length forearm bone along -Y (0 .. -FOREARM_LEN) tapering seamlessly into scaled wrist socket ball
  const forearmCoreGeo = new THREE.CylinderGeometry(0.028, 0.015, FOREARM_LEN, 24);
  forearmCoreGeo.translate(0, -FOREARM_LEN * 0.5, 0);
  geos.push(forearmCoreGeo);

  const forearmShellProfile = [
    new THREE.Vector2(0.017, -0.18),
    new THREE.Vector2(0.024, -0.16),
    new THREE.Vector2(0.031, -0.118),
    new THREE.Vector2(0.036, -0.056),
    new THREE.Vector2(0.0355, -0.02),
    new THREE.Vector2(0.026, 0.0),
  ];
  const forearmShellGeo = new THREE.LatheGeometry(forearmShellProfile, 32);
  forearmShellGeo.translate(0, -0.016, 0);
  geos.push(forearmShellGeo);

  const forearmCouplerGeo = new THREE.CylinderGeometry(0.0185, 0.0145, 0.038, 28);
  forearmCouplerGeo.translate(0, -FOREARM_LEN + 0.019, 0);
  geos.push(forearmCouplerGeo);

  const forearmAmberGeo = new THREE.BoxGeometry(0.0055, 0.068, 0.011);
  geos.push(forearmAmberGeo);

  const makeArm = (side: -1 | 1) => {
    // Fixed anatomical mount attached to torsoGroup
    const shMount = new THREE.Group();
    shMount.position.set(side * 0.188, 0.118, -0.004);
    torsoGroup.add(shMount);

    const pauldronGroup = new THREE.Group();
    pauldronGroup.position.set(side * 0.014, 0.008, 0);
    shMount.add(pauldronGroup);

    const pauldron = new THREE.Mesh(
      side === -1 ? pauldronDomeGeoLeft : pauldronDomeGeoRight,
      materials.shell,
    );
    pauldron.rotation.z = side * -0.14;
    pauldron.castShadow = true;
    pauldron.receiveShadow = true;
    pauldronGroup.add(pauldron);

    const hub = new THREE.Mesh(pauldronHubGeo, materials.graphiteDark);
    hub.position.set(side * 0.052, 0.004, 0);
    pauldronGroup.add(hub);

    const ring = new THREE.Mesh(shRingGeo, materials.chrome);
    ring.position.set(side * 0.056, 0.004, 0);
    pauldronGroup.add(ring);

    const innerRing = new THREE.Mesh(shCapRingGeo, materials.shellInner);
    innerRing.position.set(side * 0.058, 0.004, 0);
    pauldronGroup.add(innerRing);

    // Shoulder IK ball pivot (rigidly owns upperArm)
    const shoulderPivot = new THREE.Group();
    shoulderPivot.name = side === -1 ? "Robot_LeftShoulderPivot" : "Robot_RightShoulderPivot";
    shoulderPivot.position.set(side * 0.188, 0.118, -0.004);
    torsoGroup.add(shoulderPivot);

    const ball = new THREE.Mesh(jointBallGeo, materials.carbonWeave);
    ball.castShadow = true;
    shoulderPivot.add(ball);

    const bCore = new THREE.Mesh(bicepCoreGeo, materials.carbonWeave);
    bCore.castShadow = true;
    shoulderPivot.add(bCore);

    const bShell = new THREE.Mesh(bicepShellGeo, materials.shell);
    bShell.rotation.y = side === -1 ? -Math.PI * 0.45 : Math.PI * 0.45;
    bShell.castShadow = true;
    bShell.receiveShadow = true;
    shoulderPivot.add(bShell);

    const bRod = new THREE.Mesh(bicepRodGeo, materials.chrome);
    bRod.position.set(side * -0.026, 0, -0.012);
    shoulderPivot.add(bRod);

    const bGlow = new THREE.Mesh(bicepAmberGeo, materials.amberGlow);
    bGlow.position.set(side * -0.02, -0.068, 0.024);
    shoulderPivot.add(bGlow);

    // Elbow IK hinge pivot at exact distal tip of rigid upper arm
    const elbowPivot = new THREE.Group();
    elbowPivot.name = side === -1 ? "Robot_LeftElbowPivot" : "Robot_RightElbowPivot";
    elbowPivot.position.set(0, -UPPER_ARM_LEN, 0);
    shoulderPivot.add(elbowPivot);

    const elbowBall = new THREE.Mesh(elbowBallGeo, materials.graphite);
    elbowBall.castShadow = true;
    elbowPivot.add(elbowBall);

    const elbowPin = new THREE.Mesh(elbowPinGeo, materials.chrome);
    elbowPivot.add(elbowPin);

    const fCore = new THREE.Mesh(forearmCoreGeo, materials.carbonWeave);
    fCore.castShadow = true;
    elbowPivot.add(fCore);

    const fShell = new THREE.Mesh(forearmShellGeo, materials.shell);
    fShell.castShadow = true;
    fShell.receiveShadow = true;
    elbowPivot.add(fShell);

    const eCollar = new THREE.Mesh(elbowCollarGeo, materials.chrome);
    eCollar.position.y = -0.028;
    elbowPivot.add(eCollar);

    const wCoupler = new THREE.Mesh(forearmCouplerGeo, materials.graphiteDark);
    elbowPivot.add(wCoupler);

    const fVent = new THREE.Mesh(forearmAmberGeo, materials.amberGlow);
    fVent.position.set(side * 0.0335, -0.102, 0);
    fVent.rotation.z = side * -0.056;
    elbowPivot.add(fVent);

    return { side, shoulderPivot, elbowPivot, pauldron, wCoupler };
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const solveTwoBoneArmIK = (
    arm: {
      side: -1 | 1;
      shoulderPivot: THREE.Group;
      elbowPivot: THREE.Group;
      pauldron: THREE.Mesh;
      wCoupler: THREE.Mesh;
    },
    wristWorld: THREE.Vector3,
    handScale: number,
  ) => {
    // Match wrist coupling collar radius to live hand scale (default calibrated at 0.78)
    const couplerFactor = THREE.MathUtils.clamp(handScale / 0.78, 0.72, 1.45);
    arm.wCoupler.scale.set(couplerFactor, 1, couplerFactor);

    // Solve cleanly in torsoGroup local space so torso lean/breath never introduces lag
    _wLocal.copy(wristWorld);
    torsoGroup.worldToLocal(_wLocal);

    const sPos = arm.shoulderPivot.position;
    _toW.subVectors(_wLocal, sPos);
    const rawDist = _toW.length();
    if (rawDist < 0.001) return;

    const minReach = Math.abs(UPPER_ARM_LEN - FOREARM_LEN) + 0.04;
    const maxReach = UPPER_ARM_LEN + FOREARM_LEN - 0.004;
    const d = THREE.MathUtils.clamp(rawDist, minReach, maxReach);
    _u.copy(_toW).divideScalar(rawDist);

    // Adaptive pole vector: gently opens elbows outward when hands move near midline
    // (Namaste / Help / Friend / Please) so forearms stay completely clear of the torso
    const inwardPull = THREE.MathUtils.clamp((0.16 - arm.side * _wLocal.x) / 0.16, 0, 1);
    _pole.set(arm.side * (0.28 + inwardPull * 0.24), -0.88, 0.38 - inwardPull * 0.12).normalize();
    const dot = _pole.dot(_u);
    _v.copy(_pole).addScaledVector(_u, -dot);
    if (_v.lengthSq() < 1e-5) {
      _v.set(arm.side, -0.8, -0.2);
    }
    _v.normalize();

    // Law of cosines for exact rigid-length elbow joint placement
    const a = (UPPER_ARM_LEN * UPPER_ARM_LEN - FOREARM_LEN * FOREARM_LEN + d * d) / (2 * d);
    const hSq = Math.max(0, UPPER_ARM_LEN * UPPER_ARM_LEN - a * a);
    const h = Math.sqrt(hSq);

    _eLocal.copy(sPos).addScaledVector(_u, a).addScaledVector(_v, h);

    // Orient shoulderPivot so its -Y axis points exactly from shoulder to elbow
    _sToE.subVectors(_eLocal, sPos).normalize();
    _shQ.setFromUnitVectors(DOWN_AXIS, _sToE);
    arm.shoulderPivot.quaternion.copy(_shQ);

    // Orient elbowPivot in shoulderPivot's local space so its -Y axis hits the exact wrist socket
    _eToW.subVectors(_wLocal, _eLocal).normalize();
    _invQ.copy(_shQ).invert();
    _eToW.applyQuaternion(_invQ);
    _elQ.setFromUnitVectors(DOWN_AXIS, _eToW);
    arm.elbowPivot.quaternion.copy(_elQ);

    // Subtle organic pauldron tilt tracking shoulder elevation without clipping clavicle
    arm.pauldron.rotation.x = THREE.MathUtils.clamp(_sToE.z * -0.18, -0.14, 0.14);
  };

  const update = (
    timeSec: number,
    reducedMotion: boolean,
    leftWristWorld: THREE.Vector3,
    rightWristWorld: THREE.Vector3,
    leftScale = 0.78,
    rightScale = 0.78,
  ) => {
    if (reducedMotion) {
      root.position.y = basePosY;
      torsoGroup.rotation.set(0, 0, 0);
      neckPivot.rotation.set(0.01, 0, 0);
      headPivot.rotation.set(0.02, 0, 0);
      coreLight.intensity = 0.52;
      amberLightLeft.intensity = 0.28;
      amberLightRight.intensity = 0.28;
      eyeLight.intensity = 0.09;
    } else {
      const breath = Math.sin(timeSec * 1.15);
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 2.1);

      // Gentle torso counter-tilt & pitch responding to average live hand displacement
      const avgHandX = (leftWristWorld.x + rightWristWorld.x) * 0.5;
      const avgHandY = (leftWristWorld.y + rightWristWorld.y) * 0.5 + 0.12;
      const headYaw =
        Math.sin(timeSec * 0.46) * 0.036 + THREE.MathUtils.clamp(avgHandX * 0.35, -0.06, 0.06);
      const headPitch =
        0.03 +
        Math.sin(timeSec * 0.8) * 0.014 -
        THREE.MathUtils.clamp(avgHandY * 0.25, -0.04, 0.05);

      root.position.y = basePosY + breath * 0.0038;
      torsoGroup.rotation.x = THREE.MathUtils.clamp(-avgHandY * 0.18, -0.045, 0.045);
      torsoGroup.rotation.y = THREE.MathUtils.clamp(avgHandX * 0.28, -0.055, 0.055);
      torsoGroup.rotation.z = THREE.MathUtils.clamp(-avgHandX * 0.12, -0.025, 0.025);

      // Cervical neck carries 35% of head rotation for natural spine articulation
      neckPivot.rotation.set(headPitch * 0.35, headYaw * 0.35, 0);
      headPivot.rotation.set(headPitch * 0.65, headYaw * 0.65, 0);

      coreLight.intensity = 0.48 + pulse * 0.16;
      amberLightLeft.intensity = 0.24 + (1 - pulse) * 0.1;
      amberLightRight.intensity = 0.24 + (1 - pulse) * 0.1;
      eyeLight.intensity = 0.08 + pulse * 0.04;
    }

    root.updateMatrixWorld(true);
    solveTwoBoneArmIK(leftArm, leftWristWorld, leftScale);
    solveTwoBoneArmIK(rightArm, rightWristWorld, rightScale);
  };

  return {
    root,
    headPivot,
    geometries: geos,
    update,
  };
}
