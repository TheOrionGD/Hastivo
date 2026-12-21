/**
 * Procedural PBR metallic materials for Hastivo's robotic half-body and dual hands.
 * Maps are generated as neutral luminance textures so `material.color` applies
 * exact true-to-reference tints without double-darkening multiplication.
 */

import * as THREE from 'three';
import { AccentFinishPreset } from './types';

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Neutral luminance brushed metal texture (centered ~240/255) paired with bump & roughness maps.
 * Multiply cleanly by material.color so brushed gunmetal titanium never double-darkens to black.
 */
function makeBrushedMetalMaps(
  streakStrength: number,
  maxAnisotropy: number,
  seed: number,
  size = 512,
  roughBase = 92,
) {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  cCtx.fillStyle = '#efefef';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = `rgb(${roughBase},${roughBase},${roughBase})`;
  rCtx.fillRect(0, 0, size, size);

  const rand = seededRand(seed);

  // Subtle broad machined sheen bands
  for (let i = 0; i < 24; i++) {
    const bandY = rand() * size;
    const bandH = 6 + rand() * 28;
    const shift = (rand() - 0.5) * 10;
    cCtx.fillStyle =
      shift > 0 ? `rgba(255,255,255,${shift * 0.008})` : `rgba(0,0,0,${-shift * 0.008})`;
    cCtx.fillRect(0, bandY, size, bandH);

    const rv = THREE.MathUtils.clamp(Math.round(roughBase - shift * 1.4), 52, 165);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.28)`;
    rCtx.fillRect(0, bandY, size, bandH);
  }

  // Fine horizontal anisotropic brushing streaks
  for (let y = 0; y < size; y++) {
    const delta = (rand() - 0.5) * streakStrength;
    const lum = THREE.MathUtils.clamp(Math.round(238 + delta), 205, 255);
    cCtx.fillStyle = `rgb(${lum},${lum},${lum})`;
    cCtx.fillRect(0, y, size, 1);

    const bv = THREE.MathUtils.clamp(Math.round(128 + delta * 2.0), 84, 174);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, size, 1);

    const rv = THREE.MathUtils.clamp(Math.round(roughBase - delta * 1.4), 48, 178);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y, size, 1);
  }

  // Subtle bead-blast micro-grain
  for (let i = 0; i < 2200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 1 + rand() * 5;
    const light = rand() > 0.5 ? 255 : 0;
    cCtx.fillStyle = `rgba(${light},${light},${light},0.025)`;
    cCtx.fillRect(x, y, w, 1);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, bumpMap, roughnessMap };
}

function makeCarbonWeaveMaps(maxAnisotropy: number) {
  const size = 128;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  cCtx.fillStyle = '#b0b6be';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#606060';
  bCtx.fillRect(0, 0, size, size);

  const cell = 8;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const diag = ((x / cell) + (y / cell)) % 2 === 0;
      const g = cCtx.createLinearGradient(x, y, diag ? x + cell : x, diag ? y : y + cell);
      g.addColorStop(0, '#808892');
      g.addColorStop(0.5, diag ? '#dce2ea' : '#b2b9c2');
      g.addColorStop(1, '#68707a');
      cCtx.fillStyle = g;
      cCtx.fillRect(x, y, cell - 1, cell - 1);

      bCtx.fillStyle = diag ? '#b4b4b4' : '#707070';
      bCtx.fillRect(x, y, cell - 1, cell - 1);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

function makeGripPadBump(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#6c6c6c';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#ababab';
  ctx.lineWidth = 2;
  for (let i = -size; i < size * 2; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }
  ctx.strokeStyle = '#4e4e4e';
  ctx.lineWidth = 1;
  for (let y = 0; y < size; y += 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function makeGlowSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  grad.addColorStop(0.16, 'rgba(180,242,255,0.85)');
  grad.addColorStop(0.42, 'rgba(30,175,255,0.34)');
  grad.addColorStop(0.74, 'rgba(0,110,255,0.08)');
  grad.addColorStop(1.0, 'rgba(0,80,255,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface RoboticHandMaterials {
  shell: THREE.MeshPhysicalMaterial;
  shellInner: THREE.MeshPhysicalMaterial;
  cyanPanel: THREE.MeshPhysicalMaterial;
  cyanTrim: THREE.MeshPhysicalMaterial;
  graphite: THREE.MeshStandardMaterial;
  graphiteDark: THREE.MeshStandardMaterial;
  carbonWeave: THREE.MeshPhysicalMaterial;
  chrome: THREE.MeshStandardMaterial;
  gripPad: THREE.MeshStandardMaterial;
  opticalAccent: THREE.MeshStandardMaterial;
  amberGlow: THREE.MeshStandardMaterial;
  lensGlass: THREE.MeshPhysicalMaterial;
  visorFace: THREE.MeshPhysicalMaterial;
  eyeCore: THREE.MeshBasicMaterial;
  eyeHalo: THREE.MeshBasicMaterial;
  applyPreset: (preset: AccentFinishPreset) => void;
  dispose: () => void;
}

export function createRoboticHandMaterials(
  initialPreset: AccentFinishPreset,
  maxAnisotropy: number,
): RoboticHandMaterials {
  // Neutral luminance textures so material.color renders exact gunmetal titanium (zero double-darkening!)
  const shellMaps = makeBrushedMetalMaps(18, maxAnisotropy, 107, 512, 90);
  const innerMaps = makeBrushedMetalMaps(16, maxAnisotropy, 179, 256, 104);
  const cyanMaps = makeBrushedMetalMaps(14, maxAnisotropy, 211, 256, 82);
  const graphiteMaps = makeBrushedMetalMaps(14, maxAnisotropy, 313, 256, 118);
  const carbonMaps = makeCarbonWeaveMaps(maxAnisotropy);
  const gripBump = makeGripPadBump(maxAnisotropy);
  const glowTex = makeGlowSpriteTexture();

  // Silky brushed satin gunmetal titanium outer coat (true luminance matching reference photo!)
  const shell = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialPreset.shellHex),
    map: shellMaps.map,
    bumpMap: shellMaps.bumpMap,
    bumpScale: 0.0009,
    roughnessMap: shellMaps.roughnessMap,
    metalness: 0.86,
    roughness: 0.92,
    clearcoat: 0.24,
    clearcoatRoughness: 0.34,
    envMapIntensity: 1.5,
  });

  // Deeper machined gunmetal secondary armor, collar wings, and back carapace
  const shellInner = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#4a5562'),
    map: innerMaps.map,
    bumpMap: innerMaps.bumpMap,
    bumpScale: 0.0008,
    roughnessMap: innerMaps.roughnessMap,
    metalness: 0.86,
    roughness: 0.94,
    clearcoat: 0.18,
    clearcoatRoughness: 0.36,
    envMapIntensity: 1.32,
  });

  // Smoked steel-blue anodized mechanical inset panels
  const cyanPanel = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialPreset.panelHex),
    map: cyanMaps.map,
    bumpMap: cyanMaps.bumpMap,
    bumpScale: 0.00065,
    roughnessMap: cyanMaps.roughnessMap,
    metalness: 0.84,
    roughness: 0.90,
    clearcoat: 0.28,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.38,
  });

  // Dark slate anodized collar & hinge trim rings
  const cyanTrim = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(initialPreset.trimHex),
    metalness: 0.86,
    roughness: 0.26,
    clearcoat: 0.28,
    clearcoatRoughness: 0.26,
    envMapIntensity: 1.38,
  });

  // Satin carbon-black titanium structural skeleton & joints
  const graphite = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#28303b'),
    map: graphiteMaps.map,
    bumpMap: graphiteMaps.bumpMap,
    bumpScale: 0.00085,
    roughnessMap: graphiteMaps.roughnessMap,
    metalness: 0.82,
    roughness: 0.94,
    envMapIntensity: 1.15,
  });

  // Deep recessed mechanical dark chassis core
  const graphiteDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#131920'),
    metalness: 0.78,
    roughness: 0.44,
    envMapIntensity: 0.95,
  });

  // Woven carbon-fiber exoskeleton used across spine, neck, abdomen & inner limb joints
  const carbonWeave = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#242c37'),
    map: carbonMaps.map,
    bumpMap: carbonMaps.bumpMap,
    bumpScale: 0.0014,
    metalness: 0.48,
    roughness: 0.38,
    clearcoat: 0.24,
    clearcoatRoughness: 0.32,
    envMapIntensity: 1.22,
  });

  // High-polish titanium chrome axles, hydraulic dampers, and medallion bezels
  const chrome = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dce4ec'),
    metalness: 0.96,
    roughness: 0.14,
    envMapIntensity: 1.62,
  });

  // Dark matte charcoal elastomer grip pads
  const gripPad = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#20272f'),
    bumpMap: gripBump,
    bumpScale: 0.0013,
    metalness: 0.08,
    roughness: 0.86,
  });

  // Rich electric blue optical accents (eyes, ear arcs, chin slit, chest reactor) — calibrated to avoid white blowout
  const opticalAccent = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2cb8ff'),
    emissive: new THREE.Color(initialPreset.glowHex),
    emissiveIntensity: 1.65,
    metalness: 0.08,
    roughness: 0.18,
  });

  // Rich luminous warm amber orange vents — calibrated so vents read vivid orange instead of pale cream/white
  const amberGlow = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ff8c26'),
    emissive: new THREE.Color('#ff5e00'),
    emissiveIntensity: 1.55,
    metalness: 0.06,
    roughness: 0.22,
  });

  // Crisp glossy optical lens cover over eyes and chest reactor
  const lensGlass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#cceeff'),
    metalness: 0.08,
    roughness: 0.06,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
    clearcoat: 0.9,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.6,
  });

  // Sleek dark obsidian-titanium visor faceplate matching the reference portrait
  const visorFace = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#222c38'),
    map: innerMaps.map,
    bumpMap: innerMaps.bumpMap,
    bumpScale: 0.00035,
    metalness: 0.78,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.48,
  });

  // Incandescent cyan-white pinpoint eye core
  const eyeCore = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#eafbff'),
  });

  // Soft additive radial halo radiating around pinpoint eyes, ear arcs, and chin slit
  const eyeHalo = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: new THREE.Color(initialPreset.glowHex),
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const applyPreset = (preset: AccentFinishPreset) => {
    shell.color.set(preset.shellHex);
    cyanPanel.color.set(preset.panelHex);
    cyanTrim.color.set(preset.trimHex);
    opticalAccent.color.set(preset.glowHex);
    opticalAccent.emissive.set(preset.glowHex);
    eyeHalo.color.set(preset.glowHex);
  };

  const dispose = () => {
    shellMaps.map.dispose();
    shellMaps.bumpMap.dispose();
    shellMaps.roughnessMap.dispose();
    innerMaps.map.dispose();
    innerMaps.bumpMap.dispose();
    innerMaps.roughnessMap.dispose();
    cyanMaps.map.dispose();
    cyanMaps.bumpMap.dispose();
    cyanMaps.roughnessMap.dispose();
    graphiteMaps.map.dispose();
    graphiteMaps.bumpMap.dispose();
    graphiteMaps.roughnessMap.dispose();
    carbonMaps.map.dispose();
    carbonMaps.bumpMap.dispose();
    gripBump.dispose();
    glowTex.dispose();
    [
      shell,
      shellInner,
      cyanPanel,
      cyanTrim,
      graphite,
      graphiteDark,
      carbonWeave,
      chrome,
      gripPad,
      opticalAccent,
      amberGlow,
      lensGlass,
      visorFace,
      eyeCore,
      eyeHalo,
    ].forEach((m) => m.dispose());
  };

  return {
    shell,
    shellInner,
    cyanPanel,
    cyanTrim,
    graphite,
    graphiteDark,
    carbonWeave,
    chrome,
    gripPad,
    opticalAccent,
    amberGlow,
    lensGlass,
    visorFace,
    eyeCore,
    eyeHalo,
    applyPreset,
    dispose,
  };
}
