import { createFileRoute } from "@tanstack/react-router";
import XPProgressionPage from "@/pages/hastivo/XPProgressionPage.jsx";

export const Route = createFileRoute("/hastivo/xp")({
  head: () => ({
    meta: [
      { title: "Experience Points & JEE Percentile — Hastivo" },
      {
        name: "description",
        content:
          "Track your Hastivo XP points, JEE percentile rank, and progressive feature unlocks.",
      },
    ],
  }),
  component: XPProgressionPage,
});
