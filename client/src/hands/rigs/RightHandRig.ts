/**
 * RightHandRig: Encapsulates the Right robotic hand model with mirrored
 * handedness (thumbSideSign = +1, right stage region, independent outward tilt).
 */

import { HandPoseSpec, HandTransformConfig } from '../types';
import { RoboticHandModelData } from '../models/RoboticHandModel';
import { BaseHandRig } from './LeftHandRig';

export class RightHandRig extends BaseHandRig {
  constructor(
    model: RoboticHandModelData,
    transformConfig: HandTransformConfig,
    initialPose: HandPoseSpec,
  ) {
    super(model, transformConfig, initialPose);
  }
}
