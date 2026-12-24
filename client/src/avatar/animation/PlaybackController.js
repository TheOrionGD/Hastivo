import * as THREE from "three";

const _qA = new THREE.Quaternion();
const _qB = new THREE.Quaternion();
const _qOut = new THREE.Quaternion();
const _eulerA = new THREE.Euler();
const _eulerB = new THREE.Euler();
const _upVec = new THREE.Vector3(0, 1, 0);
const _aimVec = new THREE.Vector3();

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function slerpEuler(eA, eB, t) {
  _eulerA.set(eA.x || 0, eA.y || 0, eA.z || 0, "XYZ");
  _eulerB.set(eB.x || 0, eB.y || 0, eB.z || 0, "XYZ");
  _qA.setFromEuler(_eulerA);
  _qB.setFromEuler(_eulerB);
  _qOut.slerpQuaternions(_qA, _qB, t);
  return _qOut.clone();
}

function interpolateHandPose(pA, pB, t) {
  if (!pA && !pB) return null;
  if (!pA) return pB;
  if (!pB) return pA;

  const fingers = {};
  for (const name of ["thumb", "index", "middle", "ring", "little"]) {
    const fA = pA.fingers[name];
    const fB = pB.fingers[name];
    fingers[name] = {
      proximal: lerp(fA.proximal, fB.proximal, t),
      middle: lerp(fA.middle, fB.middle, t),
      distal: lerp(fA.distal, fB.distal, t),
      spread: lerp(fA.spread, fB.spread, t),
      opposition: lerp(fA.opposition ?? 0, fB.opposition ?? 0, t),
    };
  }

  let forearmAim = null;
  if (Array.isArray(pA.forearmAim) && Array.isArray(pB.forearmAim)) {
    forearmAim = [
      lerp(pA.forearmAim[0], pB.forearmAim[0], t),
      lerp(pA.forearmAim[1], pB.forearmAim[1], t),
      lerp(pA.forearmAim[2], pB.forearmAim[2], t),
    ];
  } else {
    forearmAim = pA.forearmAim || pB.forearmAim || null;
  }

  return {
    elbowFlex: lerp(pA.elbowFlex ?? 0, pB.elbowFlex ?? 0, t),
    forearmPronation: lerp(pA.forearmPronation ?? 0, pB.forearmPronation ?? 0, t),
    forearmAim,
    wristQuat: slerpEuler(pA.wrist, pB.wrist, t),
    palmQuat: slerpEuler(
      { x: pA.palm.x * 0.25, y: pA.palm.y * 0.25, z: pA.palm.z * 0.25 },
      { x: pB.palm.x * 0.25, y: pB.palm.y * 0.25, z: pB.palm.z * 0.25 },
      t,
    ),
    wrist: {
      x: lerp(pA.wrist.x, pB.wrist.x, t),
      y: lerp(pA.wrist.y, pB.wrist.y, t),
      z: lerp(pA.wrist.z, pB.wrist.z, t),
    },
    palm: {
      x: lerp(pA.palm.x, pB.palm.x, t),
      y: lerp(pA.palm.y, pB.palm.y, t),
      z: lerp(pA.palm.z, pB.palm.z, t),
    },
    fingers,
  };
}

export function applyHandPoseToRig(rig, pose) {
  if (!rig) return;
  if (!pose) {
    rig.elbowPivot.rotation.set(0, 0, 0);
    rig.wristPivot.rotation.set(0, 0, 0);
    rig.palm.rotation.set(0, 0, 0);
    for (const name of ["thumb", "index", "middle", "ring", "little"]) {
      const f = rig.fingers[name];
      f.proximal.rotation.set(0.08, 0, 0);
      f.middle.rotation.set(0.1, 0, 0);
      f.distal.rotation.set(0.08, 0, 0);
    }
    return;
  }

  if (Array.isArray(pose.forearmAim) && pose.forearmAim.length === 3) {
    _aimVec.set(pose.forearmAim[0], pose.forearmAim[1], pose.forearmAim[2]);
    if (_aimVec.lengthSq() > 1e-6) {
      _aimVec.normalize();
      _qOut.setFromUnitVectors(_upVec, _aimVec);
      rig.elbowPivot.quaternion.slerp(_qOut, 0.35);
    }
  } else {
    rig.elbowPivot.rotation.set(pose.elbowFlex ?? 0, pose.forearmPronation ?? 0, 0);
  }

  if (pose.wristQuat) {
    rig.wristPivot.quaternion.slerp(pose.wristQuat, 0.35);
  } else {
    rig.wristPivot.rotation.set(pose.wrist.x, pose.wrist.y, pose.wrist.z);
  }

  if (pose.palmQuat) {
    rig.palm.quaternion.slerp(pose.palmQuat, 0.35);
  } else {
    rig.palm.rotation.set(pose.palm.x * 0.25, pose.palm.y * 0.25, pose.palm.z * 0.25);
  }

  for (const name of ["thumb", "index", "middle", "ring", "little"]) {
    const f = rig.fingers[name];
    const target = pose.fingers[name];
    if (!f || !target) continue;
    if (name === "thumb" && f.base) {
      const mirrorSign = rig.side === "left" ? 1 : -1;
      f.base.rotation.y = (0.35 + (target.opposition ?? 0)) * mirrorSign;
    }
    f.proximal.rotation.set(target.proximal, 0, target.spread);
    f.middle.rotation.set(target.middle, 0, 0);
    f.distal.rotation.set(target.distal, 0, 0);
  }
}

/**
 * Deterministic delta-time playback controller with Quaternion SLERP.
 */
export class PlaybackController {
  constructor({ leftRig, rightRig, onStateChange, onComplete }) {
    this.leftRig = leftRig;
    this.rightRig = rightRig;
    this.onStateChange = onStateChange;
    this.onComplete = onComplete;

    this.timeline = { segments: [], totalDurationMs: 0 };
    this.elapsedMs = 0;
    this.speed = 1.0;
    this.state = "idle"; // idle | playing | paused | completed
    this.lastFrameTime = null;
    this.lastLeftPose = null;
    this.lastRightPose = null;
    this.simaxMode = false;
  }

  setSimaxMode(enabled) {
    this.simaxMode = Boolean(enabled);
  }

  getActivePose() {
    if (this.state !== "playing") return null;
    if (!this.lastLeftPose && !this.lastRightPose) return null;
    return {
      left: this.lastLeftPose,
      right: this.lastRightPose,
    };
  }

  loadTimeline(timeline) {
    this.timeline = timeline || { segments: [], totalDurationMs: 0 };
    this.elapsedMs = 0;
    this.state = "idle";
    this.lastFrameTime = null;
    this.lastLeftPose = null;
    this.lastRightPose = null;
    if (!this.simaxMode) {
      applyHandPoseToRig(this.leftRig, null);
      applyHandPoseToRig(this.rightRig, null);
    }
    this.emitState(null);
  }

  play() {
    if (!this.timeline?.segments?.length) return;
    if (this.state === "completed") {
      this.elapsedMs = 0;
    }
    this.state = "playing";
    this.lastFrameTime = performance.now();
    this.emitState();
  }

  pause() {
    if (this.state !== "playing") return;
    this.state = "paused";
    this.lastFrameTime = null;
    this.emitState();
  }

  resume() {
    if (this.state !== "paused") return;
    this.state = "playing";
    this.lastFrameTime = performance.now();
    this.emitState();
  }

  replay() {
    if (!this.timeline.segments.length) return;
    this.elapsedMs = 0;
    this.state = "playing";
    this.lastFrameTime = performance.now();
    if (!this.simaxMode) {
      applyHandPoseToRig(this.leftRig, null);
      applyHandPoseToRig(this.rightRig, null);
    }
    this.emitState();
  }

  setSpeed(newSpeed) {
    this.speed = Math.max(0.25, Math.min(3.0, Number(newSpeed) || 1.0));
  }

  update(nowMs) {
    if (this.state !== "playing") return;
    if (this.lastFrameTime === null) {
      this.lastFrameTime = nowMs;
      return;
    }

    const deltaMs = Math.min(100, Math.max(0, nowMs - this.lastFrameTime));
    this.lastFrameTime = nowMs;
    this.elapsedMs += deltaMs * this.speed;

    if (this.elapsedMs >= this.timeline.totalDurationMs) {
      this.elapsedMs = this.timeline.totalDurationMs;
      this.state = "completed";
      this.lastFrameTime = null;
      this.lastLeftPose = null;
      this.lastRightPose = null;
      applyHandPoseToRig(this.leftRig, null);
      applyHandPoseToRig(this.rightRig, null);
      this.emitState(null);
      this.onComplete?.();
      return;
    }

    const activeSeg = this.timeline.segments.find(
      (s) => this.elapsedMs >= s.startMs && this.elapsedMs < s.transitionEndMs,
    );

    if (!activeSeg) return;

    if (activeSeg.resolutionStatus === "resolved" && activeSeg.keyframes.length > 0) {
      const localT = Math.min(
        1,
        Math.max(0, (this.elapsedMs - activeSeg.startMs) / Math.max(1, activeSeg.durationMs)),
      );
      const kfs = activeSeg.keyframes;
      let kfA = kfs[0];
      let kfB = kfs[kfs.length - 1];
      let segT = 0;

      for (let i = 0; i < kfs.length - 1; i++) {
        if (localT >= kfs[i].t && localT <= kfs[i + 1].t) {
          kfA = kfs[i];
          kfB = kfs[i + 1];
          const span = Math.max(0.0001, kfB.t - kfA.t);
          const rawT = Math.min(1, Math.max(0, (localT - kfA.t) / span));
          segT = rawT * rawT * (3 - 2 * rawT);
          break;
        }
      }

      const leftPose =
        activeSeg.hand === "R" ? null : interpolateHandPose(kfA.left, kfB.left, segT);
      const rightPose =
        activeSeg.hand === "L" ? null : interpolateHandPose(kfA.right, kfB.right, segT);

      this.lastLeftPose = leftPose;
      this.lastRightPose = rightPose;
      if (!this.simaxMode) {
        applyHandPoseToRig(this.leftRig, leftPose);
        applyHandPoseToRig(this.rightRig, rightPose);
      }
    } else {
      this.lastLeftPose = null;
      this.lastRightPose = null;
      if (!this.simaxMode) {
        applyHandPoseToRig(this.leftRig, null);
        applyHandPoseToRig(this.rightRig, null);
      }
    }

    this.emitState(activeSeg);
  }

  emitState(activeSeg) {
    this.onStateChange?.({
      state: this.state,
      elapsedMs: Math.round(this.elapsedMs),
      totalDurationMs: this.timeline.totalDurationMs,
      activeGloss: activeSeg?.gloss || null,
      resolutionStatus: activeSeg?.resolutionStatus || null,
      sourceTier: activeSeg?.sourceTier || null,
      leftWrist: this.lastLeftPose?.wrist || null,
      rightWrist: this.lastRightPose?.wrist || null,
    });
  }
}
