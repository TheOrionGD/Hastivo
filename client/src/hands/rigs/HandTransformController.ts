/**
 * HandTransformController: Owns the outer transform of each robotic hand
 * (Position X/Y/Z, Rotation X/Y/Z, Scale, Palm Facing, and configurable ~5°
 * outward diagonal inclination).
 *
 * Keeping this strictly separate from finger/wrist pose articulation guarantees
 * gesture animations never drift the hands away from the mirrored reference pose.
 */

import * as THREE from "three";
import { HandSide, HandTransformConfig, MECHANICAL_LIMITS } from "../types";

export class HandTransformController {
  private readonly side: HandSide;
  private readonly root: THREE.Group;
  private readonly poseOffsetGroup: THREE.Group;
  private config: HandTransformConfig;

  private currentPos = new THREE.Vector3();
  private currentRot = new THREE.Euler();
  private currentScale = 1;
  private currentOffset = new THREE.Vector3();
  private targetOffset = new THREE.Vector3();

  constructor(
    side: HandSide,
    root: THREE.Group,
    poseOffsetGroup: THREE.Group,
    initialConfig: HandTransformConfig,
  ) {
    this.side = side;
    this.root = root;
    this.poseOffsetGroup = poseOffsetGroup;
    this.config = { ...initialConfig };

    this.currentPos.set(initialConfig.posX, initialConfig.posY, initialConfig.posZ);
    this.currentScale = initialConfig.scale;
    const goal = this.computeGoalEuler();
    this.currentRot.copy(goal);
    this.applyRoot();
  }

  public getConfig(): HandTransformConfig {
    return { ...this.config };
  }

  public setConfig(patch: Partial<HandTransformConfig>): void {
    this.config = { ...this.config, ...patch };
  }

  public setPoseOffset(offset?: { x: number; y: number; z: number }): void {
    const L = MECHANICAL_LIMITS.offset;
    if (!offset) {
      this.targetOffset.set(0, 0, 0);
      return;
    }
    this.targetOffset.set(
      THREE.MathUtils.clamp(offset.x, -L.xMax, L.xMax),
      THREE.MathUtils.clamp(offset.y, -L.yMax, L.yMax),
      THREE.MathUtils.clamp(offset.z, -L.zMax, L.zMax),
    );
  }

  private computeGoalEuler(): THREE.Euler {
    // Left hand (-X): positive Z rotates +Y (fingers) outward to LEFT (-X)
    // Right hand (+X): negative Z rotates +Y (fingers) outward to RIGHT (+X)
    const mirrorSign = this.side === HandSide.Left ? 1 : -1;
    const tiltRad = THREE.MathUtils.degToRad(this.config.outwardTiltDeg) * mirrorSign;
    const facingYaw = this.config.palmFacing === "backward" ? Math.PI : 0;

    return new THREE.Euler(
      THREE.MathUtils.degToRad(this.config.rotXDeg),
      THREE.MathUtils.degToRad(this.config.rotYDeg) + facingYaw,
      THREE.MathUtils.degToRad(this.config.rotZDeg) + tiltRad,
      "XYZ",
    );
  }

  public update(deltaSec: number, dampingLambda = 10): void {
    const goalRot = this.computeGoalEuler();

    this.currentPos.x = THREE.MathUtils.damp(
      this.currentPos.x,
      this.config.posX,
      dampingLambda,
      deltaSec,
    );
    this.currentPos.y = THREE.MathUtils.damp(
      this.currentPos.y,
      this.config.posY,
      dampingLambda,
      deltaSec,
    );
    this.currentPos.z = THREE.MathUtils.damp(
      this.currentPos.z,
      this.config.posZ,
      dampingLambda,
      deltaSec,
    );

    this.currentRot.x = THREE.MathUtils.damp(this.currentRot.x, goalRot.x, dampingLambda, deltaSec);
    this.currentRot.y = THREE.MathUtils.damp(this.currentRot.y, goalRot.y, dampingLambda, deltaSec);
    this.currentRot.z = THREE.MathUtils.damp(this.currentRot.z, goalRot.z, dampingLambda, deltaSec);

    this.currentScale = THREE.MathUtils.damp(
      this.currentScale,
      this.config.scale,
      dampingLambda,
      deltaSec,
    );

    const offsetLambda = Math.max(7.5, dampingLambda - 1.5);
    this.currentOffset.x = THREE.MathUtils.damp(
      this.currentOffset.x,
      this.targetOffset.x,
      offsetLambda,
      deltaSec,
    );
    this.currentOffset.y = THREE.MathUtils.damp(
      this.currentOffset.y,
      this.targetOffset.y,
      offsetLambda,
      deltaSec,
    );
    this.currentOffset.z = THREE.MathUtils.damp(
      this.currentOffset.z,
      this.targetOffset.z,
      offsetLambda,
      deltaSec,
    );

    this.applyRoot();
  }

  private applyRoot(): void {
    this.root.position.copy(this.currentPos);
    this.root.rotation.copy(this.currentRot);
    this.root.scale.setScalar(this.currentScale);
    // Keep sign trajectories & two-hand meeting distances identical regardless of hand scale
    const invScale = 1 / Math.max(0.55, this.currentScale);
    this.poseOffsetGroup.position.set(
      this.currentOffset.x * invScale,
      this.currentOffset.y * invScale,
      this.currentOffset.z * invScale,
    );
  }
}
