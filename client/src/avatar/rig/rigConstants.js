/**
 * Anatomical constants, HASTIVO material palette, and joint limits
 * for the elbow-to-fingertips Three.js hand avatar rig.
 */

export const RIG_COLORS = {
  surface: 0x6b7280, // Grey overcoat-like forearm & hand surface
  joint: 0x111827, // Black joint pivots
  accentOrange: 0xf97316, // Orange accent (fingertips & wrist collar)
  accentBlue: 0x3b82f6, // Blue accent (forearm stripe)
  accentViolet: 0x8b5cf6, // Violet accent (palm & knuckle trim)
};

export const FOREARM_DIMENSIONS = {
  length: 0.95,
  elbowRadius: 0.13,
  wristRadius: 0.095,
};

export const PALM_DIMENSIONS = {
  width: 0.24,
  height: 0.27,
  depth: 0.075,
};

export const FINGER_SPECS = {
  thumb: {
    lengths: [0.1, 0.085, 0.065],
    radii: [0.032, 0.028, 0.024],
    baseOffset: { x: 0.135, y: 0.05, z: 0.02 },
  },
  index: {
    lengths: [0.115, 0.08, 0.06],
    radii: [0.025, 0.022, 0.019],
    baseOffset: { x: 0.085, y: 0.26, z: 0.0 },
  },
  middle: {
    lengths: [0.128, 0.09, 0.065],
    radii: [0.026, 0.023, 0.02],
    baseOffset: { x: 0.028, y: 0.27, z: 0.0 },
  },
  ring: {
    lengths: [0.118, 0.082, 0.06],
    radii: [0.024, 0.021, 0.018],
    baseOffset: { x: -0.028, y: 0.262, z: 0.0 },
  },
  little: {
    lengths: [0.095, 0.065, 0.052],
    radii: [0.021, 0.018, 0.016],
    baseOffset: { x: -0.082, y: 0.245, z: 0.0 },
  },
};

export const JOINT_LIMITS = {
  elbowFlexMin: -0.35,
  elbowFlexMax: 2.1,
  wristFlexMin: -1.1,
  wristFlexMax: 1.1,
  wristDevMin: -0.5,
  wristDevMax: 0.5,
  fingerFlexMin: -0.15,
  fingerFlexMax: 1.65,
  fingerSpreadMax: 0.35,
  thumbOppMin: -0.4,
  thumbOppMax: 1.35,
};
