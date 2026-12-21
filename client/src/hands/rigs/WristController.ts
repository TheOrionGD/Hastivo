/**
 * WristController: Drives wrist flexion/extension, radial/ulnar deviation,
 * pronation/supination twist, and semantic PalmOrientation offsets without
 * disturbing the hand's base reference tilt owned by HandTransformController.
 */

import * as THREE from "three";
import { MECHANICAL_LIMITS, PalmOrientation, WristRotation } from "../types";

const RAD_TO_DEG = 180 / Math.PI;

export class WristController {
  private readonly wristPivot: THREE.Group;
  private readonly thumbSideSign: number;

  private palmOrientation: PalmOrientation = PalmOrientation.Forward;
  private current: WristRotation = { flex: 0, deviation: 0, twist: 0 };
  private target: WristRotation = { flex: 0, deviation: 0, twist: 0 };
  private currentPitchOffset = 0;
  private currentYawOffset = 0;

  constructor(wristPivot: THREE.Group, thumbSideSign: number) {
    this.wristPivot = wristPivot;
    this.thumbSideSign = thumbSideSign;
  }

  public getPalmOrientation(): PalmOrientation {
    return this.palmOrientation;
  }

  public getTarget(): WristRotation {
    return { ...this.target };
  }

  public setPalmOrientation(orientation: PalmOrientation): void {
    this.palmOrientation = orientation;
  }

  public setTarget(next: Partial<WristRotation>, palmOrientation?: PalmOrientation): void {
    const L = MECHANICAL_LIMITS.wrist;
    if (palmOrientation) {
      this.palmOrientation = palmOrientation;
    }
    if (next.flex !== undefined) {
      this.target.flex = THREE.MathUtils.clamp(next.flex, L.flexMin, L.flexMax);
    }
    if (next.deviation !== undefined) {
      this.target.deviation = THREE.MathUtils.clamp(next.deviation, L.deviationMin, L.deviationMax);
    }
    if (next.twist !== undefined) {
      this.target.twist = THREE.MathUtils.clamp(next.twist, L.twistMin, L.twistMax);
    }
  }

  private getOrientationOffsets(orientation: PalmOrientation): { pitch: number; yaw: number } {
    switch (orientation) {
      case PalmOrientation.Forward:
        return { pitch: 0, yaw: 0 };
      case PalmOrientation.Backward:
        return { pitch: 0, yaw: Math.PI };
      case PalmOrientation.Inward:
        // Left hand (-1) turns toward center; Right hand (+1) turns toward center
        return { pitch: 0, yaw: -this.thumbSideSign * (Math.PI * 0.48) };
      case PalmOrientation.Outward:
        return { pitch: 0, yaw: this.thumbSideSign * (Math.PI * 0.48) };
      case PalmOrientation.Up:
        return { pitch: -0.94, yaw: 0 };
      case PalmOrientation.Down:
        return { pitch: 0.94, yaw: 0 };
      default:
        return { pitch: 0, yaw: 0 };
    }
  }

  public applyImmediate(next: WristRotation, palmOrientation: PalmOrientation): void {
    this.setTarget(next, palmOrientation);
    const orient = this.getOrientationOffsets(palmOrientation);
    this.current = { ...this.target };
    this.currentPitchOffset = orient.pitch;
    this.currentYawOffset = orient.yaw;
    this.writeTransform();
  }

  public update(deltaSec: number, dampingLambda = 9): void {
    const orient = this.getOrientationOffsets(this.palmOrientation);
    this.current.flex = THREE.MathUtils.damp(
      this.current.flex,
      this.target.flex,
      dampingLambda,
      deltaSec,
    );
    this.current.deviation = THREE.MathUtils.damp(
      this.current.deviation,
      this.target.deviation,
      dampingLambda,
      deltaSec,
    );
    this.current.twist = THREE.MathUtils.damp(
      this.current.twist,
      this.target.twist,
      dampingLambda,
      deltaSec,
    );
    this.currentPitchOffset = THREE.MathUtils.damp(
      this.currentPitchOffset,
      orient.pitch,
      dampingLambda,
      deltaSec,
    );
    this.currentYawOffset = THREE.MathUtils.damp(
      this.currentYawOffset,
      orient.yaw,
      dampingLambda,
      deltaSec,
    );

    this.writeTransform();
  }

  private writeTransform(): void {
    this.wristPivot.rotation.set(
      this.current.flex + this.currentPitchOffset,
      this.currentYawOffset - this.thumbSideSign * this.current.twist,
      -this.thumbSideSign * this.current.deviation,
    );
  }

  public getTelemetry() {
    return {
      flexDeg: Math.round((this.current.flex + this.currentPitchOffset) * RAD_TO_DEG),
      deviationDeg: Math.round(-this.thumbSideSign * this.current.deviation * RAD_TO_DEG),
      twistDeg: Math.round(
        (this.currentYawOffset - this.thumbSideSign * this.current.twist) * RAD_TO_DEG,
      ),
    };
  }
}
