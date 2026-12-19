/**
 * Quaternion-based Retargeter
 * Applies temporal motion frames to a mapped anatomical bone rig
 * using pre-allocated scratch math objects (zero per-frame allocations).
 */

import * as THREE from "three";

export function createRetargeterScratch() {
  return {
    ref: new THREE.Quaternion(),
    parent: new THREE.Quaternion(),
    aim: new THREE.Quaternion(),
    offset: new THREE.Quaternion(),
    euler: new THREE.Euler(),
    dir: new THREE.Vector3(),
  };
}

/**
 * Interpolates between two timestamped motion frames using linear + smoothstep weighting.
 */
export function interpolateMotionFrames(frames, timeSeconds) {
  if (!Array.isArray(frames) || frames.length === 0) return null;
  if (frames.length === 1) return frames[0];

  const last = frames[frames.length - 1];
  const clamped = Math.max(frames[0].timestamp || 0, Math.min(timeSeconds, last.timestamp || 0));

  let idx = frames.findIndex((f) => (f.timestamp || 0) >= clamped);
  if (idx <= 0) return frames[0];

  const from = frames[idx - 1];
  const to = frames[idx];
  const span = Math.max((to.timestamp || 0) - (from.timestamp || 0), 0.0001);
  const t = (clamped - (from.timestamp || 0)) / span;
  const w = t * t * (3 - 2 * t);

  const pose = {};
  const fromPose = from.pose || {};
  const toPose = to.pose || {};
  const keys = new Set([...Object.keys(fromPose), ...Object.keys(toPose)]);

  for (const key of keys) {
    const a = fromPose[key] || [0, 0, 0];
    const b = toPose[key] || a;
    pose[key] = [
      a[0] + (b[0] - a[0]) * w,
      a[1] + (b[1] - a[1]) * w,
      a[2] + (b[2] - a[2]) * w,
    ];
  }

  return { timestamp: clamped, pose };
}

/**
 * Applies a pose dictionary to a cached rig array in place.
 */
export function applyPoseToRig(rigJoints, sceneRoot, pose, scratch) {
  if (!rigJoints || !sceneRoot || !pose || !scratch) return;

  sceneRoot.getWorldQuaternion(scratch.ref).invert();

  for (let i = 0; i < rigJoints.length; i++) {
    const joint = rigJoints[i];
    const { node, name, base } = joint;
    const target = pose[name];
    if (!target) continue;

    if (joint.aim && joint.bindDir && joint.bindQuat && node.parent) {
      node.parent.updateWorldMatrix(true, false);
      node.parent.getWorldQuaternion(scratch.parent).premultiply(scratch.ref);
      scratch.dir.set(target[0], target[1], target[2]).normalize();
      scratch.aim.setFromUnitVectors(joint.bindDir, scratch.dir).multiply(joint.bindQuat);
      node.quaternion.copy(scratch.parent.invert().multiply(scratch.aim));
    } else {
      scratch.euler.set(target[0], target[1], target[2]);
      scratch.offset.setFromEuler(scratch.euler);
      node.quaternion.copy(base).multiply(scratch.offset);
    }
  }
}
