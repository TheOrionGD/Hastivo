import { createFileRoute } from "@tanstack/react-router";
import ReviewsPage from "@/pages/hastivo/ReviewsPage.jsx";

export const Route = createFileRoute("/reviews")({
  head: () => ({
    meta: [
      { title: "Hastivo Reviews — Social Feedback Platform" },
      {
        name: "description",
        content: "Anonymous-capable product feedback and module experience sharing.",
      },
    ],
  }),
  component: ReviewsPage,
});
