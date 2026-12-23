/**
 * Loads and caches the static ISL pose datasets from /data/.
 * Measures actual fetch + JSON parse duration using performance.now().
 */

let cachedDatasets = null;
let loadPromise = null;

export async function loadSignDatasets() {
  if (cachedDatasets) return cachedDatasets;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const t0 = performance.now();
    const [wordRes, expRes, fsRes] = await Promise.all([
      fetch("/data/isl_word_trajectories.json"),
      fetch("/data/isl_experimental_trajectories.json"),
      fetch("/data/isl_fingerspelling_letters.json"),
    ]);

    if (!wordRes.ok || !expRes.ok || !fsRes.ok) {
      throw new Error("Failed to load one or more ISL trajectory datasets.");
    }

    const [words, experimental, fingerspelling] = await Promise.all([
      wordRes.json(),
      expRes.json(),
      fsRes.json(),
    ]);
    const t1 = performance.now();

    cachedDatasets = {
      words,
      experimental,
      fingerspelling,
      loadDurationMs: Math.round((t1 - t0) * 100) / 100,
    };
    return cachedDatasets;
  })();

  try {
    return await loadPromise;
  } catch (err) {
    loadPromise = null;
    throw err;
  }
}

export function clearDatasetCache() {
  cachedDatasets = null;
  loadPromise = null;
}
