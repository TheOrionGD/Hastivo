import { createFileRoute } from "@tanstack/react-router";
import ReleaseNotesPage from "@/pages/common/ReleaseNotesPage.jsx";

export const Route = createFileRoute("/release-notes")({
  head: () => ({
    meta: [
      { title: "Release Notes & Changelog — Hastivo" },
      {
        name: "description",
        content: "Changelog and version history for the Hastivo Indian Sign Language platform.",
      },
    ],
  }),
  component: ReleaseNotesPage,
});
