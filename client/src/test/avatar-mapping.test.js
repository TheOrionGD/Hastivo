import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { mapSequenceToJoints } from "@/avatar/mapping/SignToJointMapper";
import { buildTimeline } from "@/avatar/animation/TimelineBuilder";

const dataDir = path.resolve(process.cwd(), "public/data");
const words = JSON.parse(fs.readFileSync(path.join(dataDir, "isl_word_trajectories.json"), "utf8"));
const experimental = JSON.parse(
  fs.readFileSync(path.join(dataDir, "isl_experimental_trajectories.json"), "utf8"),
);
const fingerspelling = JSON.parse(
  fs.readFileSync(path.join(dataDir, "isl_fingerspelling_letters.json"), "utf8"),
);
const datasets = { words, experimental, fingerspelling };

describe("Phase 2 Sign-to-Joint Mapping & Timeline", () => {
  it("resolves exact word trajectory (COME) and fingerspelling letter (A)", () => {
    const result = mapSequenceToJoints(
      [
        { sequenceIndex: 0, gloss: "COME", hand: "R", durationMs: 700, transitionMs: 150 },
        { sequenceIndex: 1, gloss: "A", hand: "BOTH", durationMs: 600, transitionMs: 100 },
      ],
      datasets,
    );

    expect(result.items).toHaveLength(2);
    expect(result.items[0].resolutionStatus).toBe("resolved");
    expect(result.items[0].sourceTier).toBe("word_trajectory");
    expect(result.items[0].keyframes.length).toBeGreaterThan(0);

    expect(result.items[1].resolutionStatus).toBe("resolved");
    expect(result.items[1].sourceTier).toBe("fingerspelling_letter");
    expect(result.unsupportedGlosses).toEqual([]);
  });

  it("flags unsupported glosses without fabricating gestures", () => {
    const result = mapSequenceToJoints(
      [
        {
          sequenceIndex: 0,
          gloss: "UNKNOWN_GLOSS_XYZ",
          hand: "R",
          durationMs: 800,
          transitionMs: 150,
        },
      ],
      datasets,
    );

    expect(result.items[0].resolutionStatus).toBe("unsupported");
    expect(result.items[0].keyframes).toEqual([]);
    expect(result.unsupportedGlosses).toEqual(["UNKNOWN_GLOSS_XYZ"]);
  });

  it("builds deterministic timeline without double-counting transitions", () => {
    const timeline = buildTimeline([
      { gloss: "COME", durationMs: 800, transitionMs: 150 },
      { gloss: "A", durationMs: 600, transitionMs: 100 },
    ]);

    expect(timeline.segments[0].startMs).toBe(0);
    expect(timeline.segments[0].endMs).toBe(800);
    expect(timeline.segments[0].transitionEndMs).toBe(950);
    expect(timeline.segments[1].startMs).toBe(950);
    expect(timeline.segments[1].endMs).toBe(1550);
    expect(timeline.totalDurationMs).toBe(1650);
  });
});
