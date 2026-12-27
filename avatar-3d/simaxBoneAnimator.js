import * as THREE from "three";
import { handPoseToMixamoTargets } from "../client/src/avatar/SignAvatarMedium.js";

const FINGER_NAMES = ["Thumb", "Index", "Middle", "Ring", "Pinky"];
const FINGER_SEGMENTS = ["1", "2", "3"];

const _targetEuler = new THREE.Euler(0, 0, 0, "XYZ");
const _targetQuat = new THREE.Quaternion();
const _restQuat = new THREE.Quaternion();

function isFiniteTriple(arr) {
  return (
    Array.isArray(arr) &&
    arr.length === 3 &&
    Number.isFinite(arr[0]) &&
    Number.isFinite(arr[1]) &&
    Number.isFinite(arr[2])
  );
}

/**
 * Programmatic Mixamo-bone sign animator for simax_interpreter.glb.
 * Binds all 44 skeletal joints (upper body, arms, wrists, and 30 finger joints),
 * preserves GLB rest rotations, and uses quaternion SLERP without generic oscillation.
 */
export function createSimaxBoneAnimator(model) {
  const getBone = (name) => model?.getObjectByName(name) || null;

  const bones = {
    spine: getBone("mixamorigSpine"),
    spine1: getBone("mixamorigSpine1"),
    spine2: getBone("mixamorigSpine2"),
    head: getBone("mixamorigHead"),
    leftArm: getBone("mixamorigLeftArm"),
    leftForeArm: getBone("mixamorigLeftForeArm"),
    leftHand: getBone("mixamorigLeftHand"),
    rightArm: getBone("mixamorigRightArm"),
    rightForeArm: getBone("mixamorigRightForeArm"),
    rightHand: getBone("mixamorigRightHand"),
  };

  for (const side of ["Left", "Right"]) {
    const sideKey = side.toLowerCase();
    for (const finger of FINGER_NAMES) {
      for (const seg of FINGER_SEGMENTS) {
        const boneName = `mixamorig${side}Hand${finger}${seg}`;
        const key = `${sideKey}${finger}${seg}`;
        bones[key] = getBone(boneName);
      }
    }
  }

  const restQuats = {};
  for (const [key, bone] of Object.entries(bones)) {
    if (bone) {
      restQuats[key] = bone.quaternion.clone();
    }
  }

  // Collect morph target meshes for blinking and mouth movement
  const morphMeshes = [];
  model?.traverse((child) => {
    if (child.isMesh && child.morphTargetDictionary && child.morphTargetInfluences) {
      morphMeshes.push(child);
    }
  });

  let elapsed = 0;
  let nextBlinkTime = 2.5;
  let blinkProgress = -1;

  const setMorphByPattern = (patterns, value) => {
    for (const mesh of morphMeshes) {
      const dict = mesh.morphTargetDictionary;
      for (const [name, idx] of Object.entries(dict)) {
        const lower = name.toLowerCase();
        if (patterns.some((p) => lower.includes(p))) {
          mesh.morphTargetInfluences[idx] = value;
        }
      }
    }
  };

  const applyIdleAndFacial = (dt, isPlaying) => {
    elapsed += dt;
    // Subtle chest breathing
    const breath = Math.sin(elapsed * 1.6) * 0.015;
    if (bones.spine1 && restQuats.spine1) {
      _targetEuler.set(breath, 0, 0, "XYZ");
      _targetQuat.setFromEuler(_targetEuler).normalize();
      _restQuat.copy(restQuats.spine1).multiply(_targetQuat).normalize();
      bones.spine1.quaternion.slerp(_restQuat, 0.15);
    }

    // Periodic eye blinking
    if (blinkProgress < 0 && elapsed >= nextBlinkTime) {
      blinkProgress = 0;
      nextBlinkTime = elapsed + 2.8 + Math.random() * 2.5;
    }
    if (blinkProgress >= 0) {
      blinkProgress += dt * 7.5;
      const blinkVal = blinkProgress <= 1 ? Math.sin(blinkProgress * Math.PI) : 0;
      setMorphByPattern(["blink", "eyeclose", "eyelid"], Math.max(0, blinkVal));
      if (blinkProgress >= 1) {
        blinkProgress = -1;
        setMorphByPattern(["blink", "eyeclose", "eyelid"], 0);
      }
    }

    // Subtle mouth movement while signing
    const mouthVal = isPlaying ? (Math.sin(elapsed * 9.0) * 0.5 + 0.5) * 0.25 : 0;
    setMorphByPattern(["mouthopen", "jawopen", "viseme_aa"], mouthVal);
  };

  const slerpBoneOffset = (key, offsetEuler, alpha) => {
    const bone = bones[key];
    const rest = restQuats[key];
    if (!bone || !rest) return;

    if (!isFiniteTriple(offsetEuler)) {
      bone.quaternion.slerp(rest, alpha);
      return;
    }

    _targetEuler.set(offsetEuler[0], offsetEuler[1], offsetEuler[2], "XYZ");
    _targetQuat.setFromEuler(_targetEuler).normalize();
    _restQuat.copy(rest).multiply(_targetQuat).normalize();
    bone.quaternion.slerp(_restQuat, alpha);
  };

  const resetAllToRest = (alpha) => {
    for (const [key, bone] of Object.entries(bones)) {
      const rest = restQuats[key];
      if (bone && rest) {
        bone.quaternion.slerp(rest, alpha);
      }
    }
  };

  return {
    bones,
    restQuats,
    update(delta, isPlaying = false, poseInput = null) {
      const dt = Number.isFinite(delta) ? Math.min(Math.max(delta, 0), 0.1) : 0.016;
      const alpha = Math.min(dt * 12, 0.45);

      if (!isPlaying || !poseInput) {
        resetAllToRest(alpha);
        applyIdleAndFacial(dt, false);
        return;
      }

      // Support structured { left, right } pose from PlaybackController / SignAvatarMedium
      const targets =
        poseInput.left !== undefined || poseInput.right !== undefined
          ? handPoseToMixamoTargets(poseInput)
          : null;

      if (!targets) {
        resetAllToRest(alpha);
        applyIdleAndFacial(dt, false);
        return;
      }

      for (const [key, offset] of Object.entries(targets)) {
        slerpBoneOffset(key, offset, alpha);
      }
      applyIdleAndFacial(dt, true);
    },
  };
}
