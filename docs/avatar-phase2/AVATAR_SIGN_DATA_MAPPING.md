# HASTIVO — Sign Data Mapping (Phase 2)

- **Resolution Order:**
  1. `isl_word_trajectories.json` (exact `gloss` or `aliases` match)
  2. `isl_experimental_trajectories.json` (exact `gloss` match)
  3. `isl_fingerspelling_letters.json` (single-letter `A`–`Z` match)
  4. Unmatched glosses are marked `resolutionStatus: "unsupported"` and surfaced to the UI without fabricating gestures.
- **Hand Selection:** Supports `hand: "L" | "R" | "BOTH"` and `requiresBothHands` metadata.
