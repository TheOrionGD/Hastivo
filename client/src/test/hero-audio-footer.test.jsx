import React from "react";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import { Hero } from "@/components/landing/Hero";
import { SereneBackgroundAudio } from "@/components/common/SereneBackgroundAudio";
import { GlobalFooter } from "@/components/layout/GlobalFooter";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { signIn } from "@/services/auth/authService";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to, ...props }) => (
    <a href={typeof to === "string" ? to : "#"} {...props}>
      {children}
    </a>
  ),
}));

describe("Hero, SereneBackgroundAudio, and GlobalFooter upgrades", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function mockPlay() {
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function mockPause() {
      this.dispatchEvent(new Event("pause"));
    });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders the hero headline, capability highlights, and responsive media", () => {
    const { container } = render(<Hero />);

    expect(
      screen.getByRole("heading", { name: /communication without boundaries\./i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/turning speech into fluid 3D sign avatars/i)).toBeInTheDocument();
    expect(screen.getByText("Speech → 3D Sign")).toBeInTheDocument();
    expect(screen.getByText("21-Pt Tracking")).toBeInTheDocument();
    expect(screen.getByText("7 Languages")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Explore Experience/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Get Started/i })).toBeInTheDocument();

    const visualWrapper = container.querySelector("[data-hero-media]");
    expect(visualWrapper).not.toBeNull();
  });

  it("auto-hides SereneBackgroundAudio once playing and supports arrow-key / edge-tab toggling", () => {
    const { container } = render(<SereneBackgroundAudio />);
    const audioEl = container.querySelector("audio");
    expect(audioEl).not.toBeNull();

    // Start playback via the Ambience Paused button
    const playBtn = screen.getByTitle(/Play Serene Background Audio/i);
    act(() => {
      fireEvent.click(playBtn);
    });
    expect(screen.getByText("Serene Ambience")).toBeInTheDocument();

    // Advance past auto-hide idle delay (2800ms) and exit transition (280ms)
    act(() => {
      vi.advanceTimersByTime(3500);
    });

    const leftRevealTab = screen.getByRole("button", {
      name: /Show Serene Ambience bar from left edge/i,
    });
    expect(leftRevealTab).toBeInTheDocument();

    // Click peeking arrow tab to expand again
    act(() => {
      fireEvent.click(leftRevealTab);
    });
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByText("Serene Ambience")).toBeInTheDocument();

    // Press ArrowRight twice: move from left -> right, then hide to right edge
    const hideBtn = screen.getByRole("button", { name: /Hide ambience bar to left edge/i });
    act(() => {
      fireEvent.keyDown(hideBtn, { key: "ArrowRight" });
    });
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(
      screen.getByRole("button", { name: /Hide ambience bar to right edge/i }),
    ).toBeInTheDocument();

    act(() => {
      fireEvent.keyDown(screen.getByRole("button", { name: /Hide ambience bar to right edge/i }), {
        key: "ArrowRight",
      });
    });
    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(
      screen.getByRole("button", { name: /Show Serene Ambience bar from right edge/i }),
    ).toBeInTheDocument();
  });

  it("renders GlobalFooter with its spatial glass surface and without hardcoded accent colors", () => {
    const { container } = render(<GlobalFooter />);
    const footer = container.querySelector("footer");
    expect(footer).not.toBeNull();
    expect(footer.className).toContain("bg-surface/45");
    expect(footer.className).toContain("dark:bg-black/25");
    expect(footer.className).toContain("backdrop-blur-2xl");
    expect(footer.className).toContain("text-foreground");
    expect(footer.className).toContain("border-white/15");
    expect(footer.className).toContain("rounded-t-[2rem]");
    expect(footer.className).not.toContain("site-footer");

    const html = container.innerHTML;
    expect(html).not.toContain("#050811");
    expect(html).not.toContain("#0b1224");
    expect(html).not.toContain("#1d4ed8");
    expect(html).not.toContain("cyan-400");
  });

  it("renders AuthLayout with the shared spatial frame and theme tokens", () => {
    const { container } = render(
      <AuthLayout headline="Every Voice Deserves to Be Understood." support="Connect cleanly.">
        <div>Form Content</div>
      </AuthLayout>,
    );

    const html = container.innerHTML;
    expect(html).toContain("Every Voice Deserves to Be Understood.");
    expect(html).toContain("vision-backdrop");
    expect(html).toContain("vision-window");
    expect(html).toContain("bg-surface/35");
    expect(html).toContain("dark:bg-background/35");
    expect(html).toContain("text-foreground");
    expect(html).not.toContain("#060913");
    expect(html).not.toContain("#0a0f1d");
    expect(html).not.toContain("rgba(15, 23, 42");
  });

  it("reports a clear backend-unreachable error when /api/v1/auth/login returns HTML 404", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("<!DOCTYPE html><html>404</html>", {
        status: 404,
        headers: { "content-type": "text/html" },
      }),
    );

    await expect(signIn({ email: "user@example.com", password: "secret" })).rejects.toThrow(
      /Backend API server is unreachable \(HTTP 404\)/i,
    );
    expect(fetchMock).toHaveBeenCalled();
  });

  it("enforces exact brand and theme palette tokens in both client and app global CSS", () => {
    const clientCss = fs.readFileSync(path.resolve(process.cwd(), "src/styles.css"), "utf8");
    const appCss = fs.readFileSync(path.resolve(process.cwd(), "../app/src/index.css"), "utf8");

    for (const css of [clientCss, appCss]) {
      expect(css).toContain("#FF6F61");
      expect(css).toContain("#6FA3EF");
      expect(css).toContain("#FFC107");
      expect(css).toContain("#2E2E2E");
      expect(css).toContain("#D1CFCF");
      expect(css).toContain("#FFFFFF");
      expect(css).toContain("#F5F6F8");
      expect(css).toContain("#62666D");
      expect(css).toContain("#17191E");
      expect(css).toContain("#1E2229");
      expect(css).toContain("#242830");
      expect(css).toContain("#2E333D");
      expect(css).toContain("#C3C7CE");
      expect(css).toContain("#41444B");
    }
  });
});
