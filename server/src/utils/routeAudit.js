/**
 * Inspect an Express app's mounted router stack and return any duplicate (method, path) registrations.
 */
export function findDuplicateRoutes(app) {
  const seen = new Map();
  const duplicates = [];

  function walk(stack, prefix = '') {
    if (!Array.isArray(stack)) return;
    for (const layer of stack) {
      if (layer.route) {
        const paths = Array.isArray(layer.route.path) ? layer.route.path : [layer.route.path];
        const methods = Object.keys(layer.route.methods).filter((m) => layer.route.methods[m]);
        for (const p of paths) {
          const fullPath = `${prefix}${p}`;
          for (const m of methods) {
            const key = `${m.toUpperCase()} ${fullPath}`;
            if (seen.has(key)) {
              duplicates.push(key);
            } else {
              seen.set(key, true);
            }
          }
        }
      } else if (layer.name === 'router' && layer.handle?.stack) {
        walk(layer.handle.stack, prefix);
      }
    }
  }

  walk(app?._router?.stack || app?.router?.stack || []);
  return { totalUniqueRoutes: seen.size, duplicates };
}
