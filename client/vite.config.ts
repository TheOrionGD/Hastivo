// Hastivo TanStack Start Vite Configuration
// Bundles: TanStack devtools, tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const apiTarget = process.env.VITE_API_URL || "http://127.0.0.1:5000";
const isPages = process.env.GITHUB_PAGES === "true";
const pagesBase = process.env.VITE_BASE_PATH || "/Hastivo/";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(isPages
      ? {
          router: { basepath: pagesBase },
          spa: {
            enabled: true,
            maskPath: "/",
            prerender: {
              outputPath: "/index.html",
              crawlLinks: false,
            },
          },
        }
      : {}),
  },
  vite: {
    ...(isPages ? { base: pagesBase } : {}),
    server: {
      proxy: {
        "/api": {
          target: apiTarget,
        },
        "/socket.io": {
          target: apiTarget,
          ws: true,
        },
      },
    },
  },
});
