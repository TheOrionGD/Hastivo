import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Onboarding } from "@/components/onboarding/Onboarding";
import { nextChapter, onboardingChapters } from "@/components/onboarding/onboardingContent";

vi.mock("@/components/three/AvatarStage", () => ({ AvatarStage: () => null }));
vi.mock("@/components/common/BrandMark", () => ({ BrandMark: () => null }));
afterEach(cleanup);

describe("Seven-screen introduction", () => {
  it("has eight screens and finishes after screen eight", () => {
    expect(onboardingChapters).toHaveLength(8);
    expect(nextChapter(6)).toBe(7);
    expect(nextChapter(7)).toBeNull();
  });

  it("continues through all eight screens with ArrowRight before opening the landing", () => {
    const onDone = vi.fn();
    render(<Onboarding onDone={onDone} />);
    for (let i = 1; i < 8; i += 1) {
      expect(
        document.querySelector("[data-onboarding-step]")?.getAttribute("data-onboarding-step"),
      ).toBe(String(i));
      fireEvent.keyDown(window, { key: "ArrowRight" });
      expect(onDone).not.toHaveBeenCalled();
    }
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("supports going back with ArrowLeft and skipping to the landing", () => {
    const onDone = vi.fn();
    render(<Onboarding onDone={onDone} />);
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(
      document.querySelector("[data-onboarding-step]")?.getAttribute("data-onboarding-step"),
    ).toBe("1");
    fireEvent.click(screen.getByRole("button", { name: "Skip introduction" }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
