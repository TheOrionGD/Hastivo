import { createFileRoute } from "@tanstack/react-router";
import GestureReviewWorkstationPage from "@/pages/testing/GestureReviewWorkstationPage.jsx";

export const Route = createFileRoute("/testing/gesture-review")({
  head: () => ({
    meta: [
      { title: "ISL Gesture Review Workstation — Hastivo Internal" },
      {
        name: "description",
        content:
          "Internal validation workstation for inspecting genuine ISL dataset motion against the production 3D avatar.",
      },
    ],
  }),
  component: GestureReviewWorkstationPage,
});
