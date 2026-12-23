/**
 * Builds a deterministic playback timeline from mapped sign items.
 * Preserves backend durationMs and transitionMs without double-counting.
 */
export function buildTimeline(mappedItems = []) {
  const t0 = performance.now();
  let cursorMs = 0;

  const segments = mappedItems.map((item) => {
    const startMs = cursorMs;
    const endMs = startMs + item.durationMs;
    const transitionEndMs = endMs + item.transitionMs;
    cursorMs = transitionEndMs;

    return {
      ...item,
      startMs,
      endMs,
      transitionEndMs,
    };
  });

  const t1 = performance.now();
  return {
    segments,
    totalDurationMs: cursorMs,
    buildDurationMs: Math.round((t1 - t0) * 100) / 100,
  };
}
