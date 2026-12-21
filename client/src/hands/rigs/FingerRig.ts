/**
 * FingerRig & ThumbRig: Independent articulated digit controllers with
 * per-joint radian limits, shell-clearance abduction clamping, and smooth
 * exponential damping on every joint (including explicit MCP/PIP/DIP/IP overrides).
 */

import * as THREE from "three";
import { FingerJointAngles, FingerName, MECHANICAL_LIMITS, ThumbJointAngles } from "../types";
import { RoboticDigitRig } from "../models/RoboticHandModel";

const RAD_TO_DEG = 180 / Math.PI;

export class FingerRig {
  private readonly digit: RoboticDigitRig;
  private readonly thumbSideSign: number;
  private readonly restBaseZ: number;

  private currentCurl: number;
  private currentSpread: number;
  private currentMcp: number;
  private currentPip: number;
  private currentDip: number;

  private target: FingerJointAngles;

  constructor(digit: RoboticDigitRig, thumbSideSign: number, initial: FingerJointAngles) {
    this.digit = digit;
    this.thumbSideSign = thumbSideSign;
    this.restBaseZ = digit.baseGroup.rotation.z;
    this.target = { ...initial };

    this.currentCurl = initial.curl;
    this.currentSpread = initial.spread;
    this.currentMcp = initial.mcpRad ?? initial.curl * 1.44;
    this.currentPip = initial.pipRad ?? initial.curl * 1.66;
    this.currentDip = initial.dipRad ?? initial.curl * 1.18;
  }

  public getName(): FingerName {
    return this.digit.name;
  }

  public getTarget(): FingerJointAngles {
    return { ...this.target };
  }

  public setTarget(next: Partial<FingerJointAngles>): void {
    if (next.curl !== undefined) {
      this.target.curl = THREE.MathUtils.clamp(next.curl, -0.08, 1);
    }
    if (next.spread !== undefined) {
      this.target.spread = THREE.MathUtils.clamp(next.spread, -1, 1);
    }
    if ("mcpRad" in next) this.target.mcpRad = next.mcpRad;
    if ("pipRad" in next) this.target.pipRad = next.pipRad;
    if ("dipRad" in next) this.target.dipRad = next.dipRad;
  }

  public applyImmediate(next: FingerJointAngles): void {
    this.setTarget(next);
    const L = MECHANICAL_LIMITS.finger;
    this.currentCurl = this.target.curl;
    this.currentSpread = this.target.spread;
    this.currentMcp = THREE.MathUtils.clamp(
      this.target.mcpRad ?? this.currentCurl * 1.44,
      L.mcpMin,
      L.mcpMax,
    );
    this.currentPip = THREE.MathUtils.clamp(
      this.target.pipRad ?? this.currentCurl * 1.66,
      L.pipMin,
      L.pipMax,
    );
    this.currentDip = THREE.MathUtils.clamp(
      this.target.dipRad ?? this.currentCurl * 1.18,
      L.dipMin,
      L.dipMax,
    );
    this.writeTransforms();
  }

  public update(deltaSec: number, dampingLambda = 11): void {
    const L = MECHANICAL_LIMITS.finger;
    const goalMcp = THREE.MathUtils.clamp(
      this.target.mcpRad ?? this.target.curl * 1.44,
      L.mcpMin,
      L.mcpMax,
    );
    const goalPip = THREE.MathUtils.clamp(
      this.target.pipRad ?? this.target.curl * 1.66,
      L.pipMin,
      L.pipMax,
    );
    const goalDip = THREE.MathUtils.clamp(
      this.target.dipRad ?? this.target.curl * 1.18,
      L.dipMin,
      L.dipMax,
    );

    this.currentCurl = THREE.MathUtils.damp(
      this.currentCurl,
      this.target.curl,
      dampingLambda,
      deltaSec,
    );
    this.currentSpread = THREE.MathUtils.damp(
      this.currentSpread,
      this.target.spread,
      dampingLambda,
      deltaSec,
    );
    this.currentMcp = THREE.MathUtils.damp(this.currentMcp, goalMcp, dampingLambda, deltaSec);
    this.currentPip = THREE.MathUtils.damp(this.currentPip, goalPip, dampingLambda, deltaSec);
    this.currentDip = THREE.MathUtils.damp(this.currentDip, goalDip, dampingLambda, deltaSec);

    this.writeTransforms();
  }

  private writeTransforms(): void {
    const L = MECHANICAL_LIMITS.finger;
    this.digit.proximalPivot.rotation.x = THREE.MathUtils.clamp(
      this.currentMcp,
      L.mcpMin,
      L.mcpMax,
    );
    if (this.digit.middlePivot) {
      this.digit.middlePivot.rotation.x = THREE.MathUtils.clamp(
        this.currentPip,
        L.pipMin,
        L.pipMax,
      );
    }
    this.digit.distalPivot.rotation.x = THREE.MathUtils.clamp(this.currentDip, L.dipMin, L.dipMax);

    // Abduction fans outward away from the palm midline; damp spread smoothly as fingers curl into fist
    let spreadDir = 0;
    if (this.digit.name === FingerName.Index) spreadDir = 1.0 * this.thumbSideSign;
    else if (this.digit.name === FingerName.Middle) spreadDir = 0.16 * this.thumbSideSign;
    else if (this.digit.name === FingerName.Ring) spreadDir = -0.52 * this.thumbSideSign;
    else if (this.digit.name === FingerName.Little) spreadDir = -1.0 * this.thumbSideSign;

    const curlNorm = Math.max(0, this.currentMcp / L.mcpMax);
    const clearance = 1 - Math.min(0.86, curlNorm * 0.86);
    this.digit.baseGroup.rotation.z =
      this.restBaseZ - this.currentSpread * L.spreadMax * spreadDir * clearance;
  }

  public getTelemetry() {
    return {
      curl: Number(this.currentCurl.toFixed(2)),
      spread: Number(this.currentSpread.toFixed(2)),
      mcpDeg: Math.round(this.currentMcp * RAD_TO_DEG),
      pipDeg: Math.round(this.currentPip * RAD_TO_DEG),
      dipDeg: Math.round(this.currentDip * RAD_TO_DEG),
    };
  }
}

export class ThumbRig {
  private readonly digit: RoboticDigitRig;
  private readonly thumbSideSign: number;
  private readonly restX: number;
  private readonly restY: number;
  private readonly restZ: number;

  private currentOpp: number;
  private currentCurl: number;
  private currentSpread: number;
  private currentRot: number;
  private currentMcp: number;
  private currentIp: number;

  private target: ThumbJointAngles;

  constructor(digit: RoboticDigitRig, thumbSideSign: number, initial: ThumbJointAngles) {
    this.digit = digit;
    this.thumbSideSign = thumbSideSign;
    this.restX = digit.baseGroup.rotation.x;
    this.restY = digit.baseGroup.rotation.y;
    this.restZ = digit.baseGroup.rotation.z;
    this.target = { ...initial };

    this.currentOpp = initial.opposition;
    this.currentCurl = initial.curl;
    this.currentSpread = initial.spread;
    this.currentRot = initial.rotation;
    this.currentMcp = initial.mcpRad ?? initial.curl * 0.94;
    this.currentIp = initial.ipRad ?? initial.curl * 1.12;
  }

  public getTarget(): ThumbJointAngles {
    return { ...this.target };
  }

  public setTarget(next: Partial<ThumbJointAngles>): void {
    if (next.opposition !== undefined) {
      this.target.opposition = THREE.MathUtils.clamp(next.opposition, 0, 1);
    }
    if (next.curl !== undefined) {
      this.target.curl = THREE.MathUtils.clamp(next.curl, -0.08, 1);
    }
    if (next.spread !== undefined) {
      this.target.spread = THREE.MathUtils.clamp(next.spread, -1, 1);
    }
    if (next.rotation !== undefined) {
      this.target.rotation = THREE.MathUtils.clamp(next.rotation, -1, 1);
    }
    if ("mcpRad" in next) this.target.mcpRad = next.mcpRad;
    if ("ipRad" in next) this.target.ipRad = next.ipRad;
  }

  public applyImmediate(next: ThumbJointAngles): void {
    this.setTarget(next);
    const L = MECHANICAL_LIMITS.thumb;
    this.currentOpp = this.target.opposition;
    this.currentCurl = this.target.curl;
    this.currentSpread = this.target.spread;
    this.currentRot = this.target.rotation;
    this.currentMcp = THREE.MathUtils.clamp(
      this.target.mcpRad ?? this.currentCurl * 0.94,
      L.mcpMin,
      L.mcpMax,
    );
    this.currentIp = THREE.MathUtils.clamp(
      this.target.ipRad ?? this.currentCurl * 1.12,
      L.ipMin,
      L.ipMax,
    );
    this.writeTransforms();
  }

  public update(deltaSec: number, dampingLambda = 11): void {
    const L = MECHANICAL_LIMITS.thumb;
    const goalMcp = THREE.MathUtils.clamp(
      this.target.mcpRad ?? this.target.curl * 0.94,
      L.mcpMin,
      L.mcpMax,
    );
    const goalIp = THREE.MathUtils.clamp(
      this.target.ipRad ?? this.target.curl * 1.12,
      L.ipMin,
      L.ipMax,
    );

    this.currentOpp = THREE.MathUtils.damp(
      this.currentOpp,
      this.target.opposition,
      dampingLambda,
      deltaSec,
    );
    this.currentCurl = THREE.MathUtils.damp(
      this.currentCurl,
      this.target.curl,
      dampingLambda,
      deltaSec,
    );
    this.currentSpread = THREE.MathUtils.damp(
      this.currentSpread,
      this.target.spread,
      dampingLambda,
      deltaSec,
    );
    this.currentRot = THREE.MathUtils.damp(
      this.currentRot,
      this.target.rotation,
      dampingLambda,
      deltaSec,
    );
    this.currentMcp = THREE.MathUtils.damp(this.currentMcp, goalMcp, dampingLambda, deltaSec);
    this.currentIp = THREE.MathUtils.damp(this.currentIp, goalIp, dampingLambda, deltaSec);

    this.writeTransforms();
  }

  private writeTransforms(): void {
    const L = MECHANICAL_LIMITS.thumb;
    const opp = THREE.MathUtils.clamp(this.currentOpp, L.opposeMin, L.opposeMax);

    // Opposition sweeps the CMC gimbal forward (+X), inward across palm (+thumbSideSign*Z), and rolls pad inward toward fingers (-thumbSideSign*Y)
    this.digit.baseGroup.rotation.x = this.restX + opp * 0.68;
    this.digit.baseGroup.rotation.y =
      this.restY - this.thumbSideSign * (opp * 0.46 - this.currentRot * L.rollMax);
    this.digit.baseGroup.rotation.z =
      this.restZ + this.thumbSideSign * (opp * 0.72 - this.currentSpread * L.spreadMax);

    this.digit.proximalPivot.rotation.x = THREE.MathUtils.clamp(
      this.currentMcp,
      L.mcpMin,
      L.mcpMax,
    );
    this.digit.distalPivot.rotation.x = THREE.MathUtils.clamp(this.currentIp, L.ipMin, L.ipMax);
  }

  public getTelemetry() {
    return {
      opposition: Number(this.currentOpp.toFixed(2)),
      curl: Number(this.currentCurl.toFixed(2)),
      spread: Number(this.currentSpread.toFixed(2)),
      rotation: Number(this.currentRot.toFixed(2)),
      mcpDeg: Math.round(this.currentMcp * RAD_TO_DEG),
      ipDeg: Math.round(this.currentIp * RAD_TO_DEG),
    };
  }
}
