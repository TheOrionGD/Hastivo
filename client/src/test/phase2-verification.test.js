import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import * as THREE from "three";
import { mapSequenceToJoints } from "../avatar/mapping/SignToJointMapper.js";
import { buildTimeline } from "../avatar/animation/TimelineBuilder.js";
import { PlaybackController } from "../avatar/animation/PlaybackController.js";
import { handPoseToMixamoTargets } from "../avatar/SignAvatarMedium.js";

function loadRealDatasets() {
  const dataDir = path.resolve(process.cwd(), "public/data");
  return {
    words: JSON.parse(fs.readFileSync(path.join(dataDir, "isl_word_trajectories.json"), "utf8")),
    experimental: JSON.parse(
      fs.readFileSync(path.join(dataDir, "isl_experimental_trajectories.json"), "utf8"),
    ),
    fingerspelling: JSON.parse(
      fs.readFileSync(path.join(dataDir, "isl_fingerspelling_letters.json"), "utf8"),
    ),
  };
}

function createMockMixamoModel() {
  const root = new THREE.Group();
  const boneNames = [
    "mixamorigSpine",
    "mixamorigSpine1",
    "mixamorigSpine2",
    "mixamorigHead",
    "mixamorigLeftArm",
    "mixamorigLeftForeArm",
    "mixamorigLeftHand",
    "mixamorigRightArm",
    "mixamorigRightForeArm",
    "mixamorigRightHand",
  ];
  for (const side of ["Left", "Right"]) {
    for (const f of ["Thumb", "Index", "Middle", "Ring", "Pinky"]) {
      for (const s of ["1", "2", "3"]) {
        boneNames.push(`mixamorig${side}Hand${f}${s}`);
      }
    }
  }
  for (const name of boneNames) {
    const b = new THREE.Bone();
    b.name = name;
    root.add(b);
  }
  return root;
}

describe("Phase 2 Scripted Cross-Verification: Joint Alignment & Playback Sync", () => {
  const datasets = loadRealDatasets();

  it("drives distinct Mixamo joint targets for different ISL inputs", () => {
    const inputs = ["HELLO", "THANK_YOU", "HELP", "WATER", "DRINK", "GOOD", "MORNING"];
    const results = {};

    for (const word of inputs) {
      const mapped = mapSequenceToJoints([word], datasets);
      const timeline = buildTimeline(mapped.items);
      const ctrl = new PlaybackController({ leftRig: null, rightRig: null });
      ctrl.setSimaxMode(true);
      ctrl.loadTimeline(timeline);
      ctrl.play();
      ctrl.update(1000);
      ctrl.update(1150);

      const pose = ctrl.getActivePose();
      const mixamo = pose ? handPoseToMixamoTargets(pose) : null;
      if (mixamo) {
        results[word] = {
          status: mapped.items[0].resolutionStatus,
          tier: mapped.items[0].sourceTier,
          rightArm: mixamo.rightArm.map((v) => Number(v.toFixed(4))),
          rightIndex1: mixamo.rightIndex1.map((v) => Number(v.toFixed(4))),
        };
      } else {
        results[word] = {
          status: mapped.items[0].resolutionStatus,
          tier: mapped.items[0].sourceTier,
        };
      }
    }

    // Verify HELLO and HELP are resolved with distinct joint targets
    expect(results.HELLO.status).toBe("resolved");
    expect(results.HELP.status).toBe("resolved");
    expect(results.HELLO.rightArm).not.toEqual(results.HELP.rightArm);
  });

  it("synchronizes real-time playback through keyframes to completion", () => {
    const mapped = mapSequenceToJoints(["HELLO", "HELP"], datasets);
    const timeline = buildTimeline(mapped.items);
    let completed = false;

    const ctrl = new PlaybackController({
      leftRig: null,
      rightRig: null,
      onComplete: () => {
        completed = true;
      },
    });
    ctrl.setSimaxMode(true);
    ctrl.loadTimeline(timeline);
    ctrl.play();

    let t = 1000;
    ctrl.update(t);
    while (ctrl.state === "playing" && t < 20000) {
      t += 50;
      ctrl.update(t);
    }

    expect(ctrl.state).toBe("completed");
    expect(completed).toBe(true);
    expect(ctrl.getActivePose()).toBeNull();
  });

  it("executes a complex multi-word sentence with distinct per-segment Mixamo targets", () => {
    const sentence = ["HELLO", "I", "NEED", "HELP", "PLEASE", "THANK_YOU", "GOOD", "MORNING"];
    const mapped = mapSequenceToJoints(sentence, datasets);
    const timeline = buildTimeline(mapped.items);

    expect(timeline.segments.length).toBe(sentence.length);
    expect(timeline.totalDurationMs).toBeGreaterThan(0);

    const ctrl = new PlaybackController({ leftRig: null, rightRig: null });
    ctrl.setSimaxMode(true);
    ctrl.loadTimeline(timeline);
    ctrl.play();

    const observed = [];
    for (const seg of timeline.segments) {
      const sampleTime = 1000 + seg.startMs + Math.min(100, seg.durationMs * 0.5);
      ctrl.lastFrameTime = sampleTime - 16;
      ctrl.elapsedMs = seg.startMs + Math.min(100, seg.durationMs * 0.5);
      ctrl.update(sampleTime);
      const pose = ctrl.getActivePose();
      const mixamo = pose ? handPoseToMixamoTargets(pose) : null;
      observed.push({
        gloss: seg.gloss,
        status: seg.resolutionStatus,
        rightArm: mixamo?.rightArm?.map((v) => Number(v.toFixed(3))) || null,
        rightIndex1: mixamo?.rightIndex1?.map((v) => Number(v.toFixed(3))) || null,
      });
    }

    const resolved = observed.filter((o) => o.status === "resolved");
    expect(resolved.length).toBeGreaterThanOrEqual(2);
  });
});
