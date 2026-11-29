import { createFileRoute } from "@tanstack/react-router";
import FeedbackPage from "@/pages/common/FeedbackPage.jsx";

export const Route = createFileRoute("/feedback")({
  head: () => ({
    meta: [
      { title: "Feedback & Suggestions — Hastivo" },
      {
        name: "description",
        content: "Share your experience and product suggestions for the Hastivo platform.",
      },
    ],
  }),
  component: FeedbackPage,
});
