import { createFileRoute } from "@tanstack/react-router";
import LanguageJourneyPage from "@/pages/hastivo/LanguageJourneyPage.jsx";

export const Route = createFileRoute("/testing/language-journey")({
  head: () => ({
    meta: [
      { title: "Language Journey — Hastivo" },
      { name: "description", content: "Hastivo ISL language learning journey." },
    ],
  }),
  component: LanguageJourneyPage,
});
