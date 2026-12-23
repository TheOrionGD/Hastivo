import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { mapSequenceToJoints } from "../avatar/mapping/SignToJointMapper";
import { buildTimeline } from "../avatar/animation/TimelineBuilder";
import { createHandRig, createRigMaterials } from "../avatar/rig/createHandRig";
import { PlaybackController } from "../avatar/animation/PlaybackController";

const DATA_DIR = path.resolve(__dirname, "../../public/data");

function loadJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, filename), "utf-8"));
}

const words = loadJson("isl_word_trajectories.json");
const experimental = loadJson("isl_experimental_trajectories.json");
const fingerspelling = loadJson("isl_fingerspelling_letters.json");
const datasets = { words, experimental, fingerspelling };

describe("Phase 10: Complete ISL Dataset & Biomechanical Rig Audit", () => {
  it("validates all 23 word-level trajectories through mapper, timeline, and Three.js rig", () => {
    expect(words.assets.length).toBe(23);
    const materials = createRigMaterials();
    const leftRig = createHandRig("left", materials);
    const rightRig = createHandRig("right", materials);
    const controller = new PlaybackController({ leftRig, rightRig });

    for (const asset of words.assets) {
      const mapped = mapSequenceToJoints([{ gloss: asset.gloss }], datasets);
      expect(mapped.items[0].resolutionStatus).toBe("resolved");
      expect(mapped.items[0].sourceTier).toBe("word_trajectory");
      expect(["L", "R", "BOTH"]).toContain(mapped.items[0].hand);

      const timeline = buildTimeline(mapped.items);
      controller.loadTimeline(timeline);
      controller.play();
      controller.update(controller.lastFrameTime + timeline.totalDurationMs * 0.5);

      // Verify finite quaternions on both rigs
      expect(Number.isFinite(leftRig.elbowPivot.quaternion.x)).toBe(true);
      expect(Number.isFinite(rightRig.elbowPivot.quaternion.x)).toBe(true);
      expect(Number.isFinite(leftRig.wristPivot.quaternion.x)).toBe(true);
      expect(Number.isFinite(rightRig.wristPivot.quaternion.x)).toBe(true);
    }

    Object.values(materials).forEach((m) => m.dispose());
  });

  it("validates all 99 experimental trajectories through mapper, timeline, and Three.js rig", () => {
    expect(experimental.assets.length).toBe(99);
    const materials = createRigMaterials();
    const leftRig = createHandRig("left", materials);
    const rightRig = createHandRig("right", materials);
    const controller = new PlaybackController({ leftRig, rightRig });

    for (const asset of experimental.assets) {
      const mapped = mapSequenceToJoints([{ gloss: asset.gloss }], datasets);
      expect(mapped.items[0].resolutionStatus).toBe("resolved");
      const timeline = buildTimeline(mapped.items);
      controller.loadTimeline(timeline);
      controller.play();
      controller.update(controller.lastFrameTime + timeline.totalDurationMs * 0.5);

      expect(Number.isFinite(leftRig.wristPivot.quaternion.w)).toBe(true);
      expect(Number.isFinite(rightRig.wristPivot.quaternion.w)).toBe(true);
    }

    Object.values(materials).forEach((m) => m.dispose());
  });

  it("validates all 26 fingerspelling letters (A-Z)", () => {
    const keys = Object.keys(fingerspelling.letters);
    expect(keys.length).toBe(26);
    const materials = createRigMaterials();
    const leftRig = createHandRig("left", materials);
    const rightRig = createHandRig("right", materials);
    const controller = new PlaybackController({ leftRig, rightRig });

    for (const letter of keys) {
      const mapped = mapSequenceToJoints([{ gloss: letter }], datasets);
      expect(mapped.items[0].resolutionStatus).toBe("resolved");
      expect(["word_trajectory", "fingerspelling_letter"]).toContain(mapped.items[0].sourceTier);
      const timeline = buildTimeline(mapped.items);
      controller.loadTimeline(timeline);
      controller.play();
      controller.update(controller.lastFrameTime + 100);
      expect(Number.isFinite(rightRig.wristPivot.quaternion.w)).toBe(true);
    }

    Object.values(materials).forEach((m) => m.dispose());
  });

  it("executes mandatory 'water food train' regression sequence with non-zero wrist & forearm articulation", () => {
    const mapped = mapSequenceToJoints(
      [{ gloss: "WATER" }, { gloss: "FOOD" }, { gloss: "TRAIN" }],
      datasets,
    );
    expect(mapped.unsupportedGlosses).toEqual([]);
    expect(mapped.items.map((i) => i.hand)).toEqual(["BOTH", "BOTH", "BOTH"]);

    const timeline = buildTimeline(mapped.items);
    expect(timeline.totalDurationMs).toBeGreaterThan(5000);

    const materials = createRigMaterials();
    const leftRig = createHandRig("left", materials);
    const rightRig = createHandRig("right", materials);
    const controller = new PlaybackController({ leftRig, rightRig });

    controller.loadTimeline(timeline);
    controller.play();
    controller.update(controller.lastFrameTime + 500);

    // Forearm aim and wrist rotation must be non-identity
    const identityQuat = new THREE.Quaternion();
    expect(rightRig.elbowPivot.quaternion.angleTo(identityQuat)).toBeGreaterThan(0.05);
    expect(rightRig.wristPivot.quaternion.angleTo(identityQuat)).toBeGreaterThan(0.01);

    Object.values(materials).forEach((m) => m.dispose());
  });

  it("orients left thumb toward right (+X) and right thumb toward left (-X) with anatomical mirroring", () => {
    const materials = createRigMaterials();
    const leftRig = createHandRig("left", materials);
    const rightRig = createHandRig("right", materials);

    expect(leftRig.fingers.thumb.base.position.x).toBeGreaterThan(0);
    expect(rightRig.fingers.thumb.base.position.x).toBeLessThan(0);
    expect(leftRig.fingers.thumb.base.position.x).toBeCloseTo(
      -rightRig.fingers.thumb.base.position.x,
      5,
    );
    expect(leftRig.fingers.thumb.base.rotation.z).toBeLessThan(0);
    expect(rightRig.fingers.thumb.base.rotation.z).toBeGreaterThan(0);

    Object.values(materials).forEach((m) => m.dispose());
  });
});
