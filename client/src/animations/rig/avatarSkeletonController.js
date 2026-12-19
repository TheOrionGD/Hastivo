/**
 * Avatar Skeleton Controller
 * Owns procedural bone transformations for a loaded Mixamo/Rocketbox/GLTF avatar.
 * Caches bone references and bind transforms once per model load, avoids per-frame
 * allocations, and supports clean neutral-pose restoration and self-testing.
 */

import * as THREE from "three";
import { buildAnatomicalBoneMap, ARM_JOINTS, CANONICAL_JOINTS } from "./anatomicalBoneMapper.js";
import { createRetargeterScratch, applyPoseToRig } from "./retargeter.js";

export function createAvatarSkeletonController(sceneRoot) {
  const scratch = createRetargeterScratch();
  const mapping = buildAnatomicalBoneMap(sceneRoot);
  const joints = [];

  sceneRoot.updateMatrixWorld(true);
  const refInv = sceneRoot.getWorldQuaternion(new THREE.Quaternion()).invert();
  const refMatInv = sceneRoot.matrixWorld.clone().invert();

  for (const name of CANONICAL_JOINTS) {
    const node = mapping.bones.get(name);
    if (!node) continue;

    const joint = {
      node,
      name,
      base: node.quaternion.clone(),
      aim: ARM_JOINTS.includes(name),
      bindDir: null,
      bindQuat: null,
    };

    if (joint.aim) {
      const child = node.children.find((c) => c.isBone);
      if (child) {
        const from = node.getWorldPosition(new THREE.Vector3()).applyMatrix4(refMatInv);
        const to = child.getWorldPosition(new THREE.Vector3()).applyMatrix4(refMatInv);
        joint.bindDir = to.sub(from).normalize();
        joint.bindQuat = refInv.clone().multiply(node.getWorldQuaternion(new THREE.Quaternion()));
      }
    }

    joints.push(joint);
  }

  return {
    joints,
    mapped: mapping.mapped,
    missing: mapping.missing,
    totalDiscovered: mapping.totalDiscovered,

    applyPose(pose) {
      if (!pose || joints.length === 0) return;
      sceneRoot.updateMatrixWorld(true);
      applyPoseToRig(joints, sceneRoot, pose, scratch);
    },

    restoreNeutralPose() {
      for (let i = 0; i < joints.length; i++) {
        joints[i].node.quaternion.copy(joints[i].base);
      }
      sceneRoot.updateMatrixWorld(true);
    },

    getDiagnostics() {
      return {
        mappedCount: joints.length,
        missingCount: mapping.missing.length,
        aimJointsReady: joints.filter((j) => j.aim && j.bindDir && j.bindQuat).map((j) => j.name),
      };
    },
  };
}
