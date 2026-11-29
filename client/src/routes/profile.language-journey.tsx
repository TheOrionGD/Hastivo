import { createFileRoute } from "@tanstack/react-router";
import LanguageJourneyPage from "@/pages/hastivo/LanguageJourneyPage.jsx";

export const Route = createFileRoute("/profile/language-journey")({
  head: () => ({
    meta: [
      { title: "Language Journey — Hastivo" },
      {
        name: "description",
        content: "Personal Indian Sign Language learning progress, statistics, and goals.",
      },
    ],
  }),
  component: LanguageJourneyPage,
});
