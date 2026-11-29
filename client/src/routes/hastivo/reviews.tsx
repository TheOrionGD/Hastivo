import { createFileRoute } from "@tanstack/react-router";
import ReviewsPage from "@/pages/hastivo/ReviewsPage.jsx";

export const Route = createFileRoute("/hastivo/reviews")({
  head: () => ({
    meta: [
      { title: "Hastivo Reviews & Feedback Network" },
      {
        name: "description",
        content: "Product feedback, module ratings, and anonymous community reviews.",
      },
    ],
  }),
  component: ReviewsPage,
});
