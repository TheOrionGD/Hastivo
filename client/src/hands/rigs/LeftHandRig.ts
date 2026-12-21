/**
 * LeftHandRig: Encapsulates the Left robotic hand model, transform controller,
 * wrist controller, opposable thumb rig, and four articulated finger rigs.
 */

import {
  FingerJointAngles,
  FingerName,
  HandPoseSpec,
  HandSide,
  HandTransformConfig,
  JointTelemetry,
  PalmOrientation,
  ThumbJointAngles,
  WristRotation,
} from "../types";
import { RoboticHandModelData } from "../models/RoboticHandModel";
import { FingerRig, ThumbRig } from "./FingerRig";
import { WristController } from "./WristController";
import { HandTransformController } from "./HandTransformController";

export class BaseHandRig {
  public readonly side: HandSide;
  public readonly model: RoboticHandModelData;
  public readonly transform: HandTransformController;
  public readonly wrist: WristController;
  public readonly thumb: ThumbRig;
  public readonly fingers: Record<Exclude<FingerName, FingerName.Thumb>, FingerRig>;

  constructor(
    model: RoboticHandModelData,
    transformConfig: HandTransformConfig,
    initialPose: HandPoseSpec,
  ) {
    this.side = model.side;
    this.model = model;
    this.transform = new HandTransformController(
      model.side,
      model.root,
      model.poseOffsetGroup,
      transformConfig,
    );
    this.wrist = new WristController(model.wristPivot, model.thumbSideSign);
    this.thumb = new ThumbRig(
      model.digits[FingerName.Thumb],
      model.thumbSideSign,
      initialPose.fingers.thumb,
    );
    this.fingers = {
      [FingerName.Index]: new FingerRig(
        model.digits[FingerName.Index],
        model.thumbSideSign,
        initialPose.fingers.index,
      ),
      [FingerName.Middle]: new FingerRig(
        model.digits[FingerName.Middle],
        model.thumbSideSign,
        initialPose.fingers.middle,
      ),
      [FingerName.Ring]: new FingerRig(
        model.digits[FingerName.Ring],
        model.thumbSideSign,
        initialPose.fingers.ring,
      ),
      [FingerName.Little]: new FingerRig(
        model.digits[FingerName.Little],
        model.thumbSideSign,
        initialPose.fingers.little,
      ),
    };

    this.wrist.applyImmediate(initialPose.wristRotation, initialPose.palmOrientation);
    this.thumb.applyImmediate(initialPose.fingers.thumb);
    this.fingers[FingerName.Index].applyImmediate(initialPose.fingers.index);
    this.fingers[FingerName.Middle].applyImmediate(initialPose.fingers.middle);
    this.fingers[FingerName.Ring].applyImmediate(initialPose.fingers.ring);
    this.fingers[FingerName.Little].applyImmediate(initialPose.fingers.little);
  }

  public setPose(pose: HandPoseSpec): void {
    this.wrist.setTarget(pose.wristRotation, pose.palmOrientation);
    this.transform.setPoseOffset(pose.positionOffset);
    this.thumb.setTarget(pose.fingers.thumb);
    this.fingers[FingerName.Index].setTarget(pose.fingers.index);
    this.fingers[FingerName.Middle].setTarget(pose.fingers.middle);
    this.fingers[FingerName.Ring].setTarget(pose.fingers.ring);
    this.fingers[FingerName.Little].setTarget(pose.fingers.little);
  }

  public setThumb(next: Partial<ThumbJointAngles>): void {
    this.thumb.setTarget(next);
  }

  public setFinger(
    name: Exclude<FingerName, FingerName.Thumb>,
    next: Partial<FingerJointAngles>,
  ): void {
    this.fingers[name].setTarget(next);
  }

  public setWrist(next: Partial<WristRotation>, palmOrientation?: PalmOrientation): void {
    this.wrist.setTarget(next, palmOrientation);
  }

  public getPose(): HandPoseSpec {
    return {
      palmOrientation: this.wrist.getPalmOrientation(),
      wristRotation: this.wrist.getTarget(),
      fingers: {
        thumb: this.thumb.getTarget(),
        index: this.fingers[FingerName.Index].getTarget(),
        middle: this.fingers[FingerName.Middle].getTarget(),
        ring: this.fingers[FingerName.Ring].getTarget(),
        little: this.fingers[FingerName.Little].getTarget(),
      },
    };
  }

  public getJointTelemetry(): JointTelemetry {
    return {
      wrist: this.wrist.getTelemetry(),
      thumb: this.thumb.getTelemetry(),
      index: this.fingers[FingerName.Index].getTelemetry(),
      middle: this.fingers[FingerName.Middle].getTelemetry(),
      ring: this.fingers[FingerName.Ring].getTelemetry(),
      little: this.fingers[FingerName.Little].getTelemetry(),
    };
  }

  public update(deltaSec: number, dampingLambda = 11): void {
    this.transform.update(deltaSec, Math.max(8, dampingLambda));
    this.wrist.update(deltaSec, Math.max(7, dampingLambda - 1.5));
    this.thumb.update(deltaSec, dampingLambda);
    this.fingers[FingerName.Index].update(deltaSec, dampingLambda);
    this.fingers[FingerName.Middle].update(deltaSec, dampingLambda);
    this.fingers[FingerName.Ring].update(deltaSec, dampingLambda);
    this.fingers[FingerName.Little].update(deltaSec, dampingLambda);
  }
}

export class LeftHandRig extends BaseHandRig {
  constructor(
    model: RoboticHandModelData,
    transformConfig: HandTransformConfig,
    initialPose: HandPoseSpec,
  ) {
    super(model, transformConfig, initialPose);
  }
}
