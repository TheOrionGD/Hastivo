import { createFileRoute } from "@tanstack/react-router";
import SpatialCompanionPage from "@/pages/hastivo/SpatialCompanionPage.jsx";

export const Route = createFileRoute("/hastivo/companion")({
  head: () => ({
    meta: [
      { title: "Spatial Floating Companion HUD — Hastivo" },
      {
        name: "description",
        content:
          "Always-on-top cross-app floating companion overlay for Google Meet, WhatsApp, Microsoft Teams, and Zoom.",
      },
    ],
  }),
  component: SpatialCompanionPage,
});
