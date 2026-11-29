import { createFileRoute } from "@tanstack/react-router";
import ISLLearningStudioPage from "@/pages/hastivo/ISLLearningStudioPage.jsx";

export const Route = createFileRoute("/learn/isl")({
  head: () => ({
    meta: [
      { title: "ISL Learning Studio — Hastivo" },
      {
        name: "description",
        content:
          "Interactive Indian Sign Language education, courses, vocabulary, and camera practice.",
      },
    ],
  }),
  component: ISLLearningStudioPage,
});
