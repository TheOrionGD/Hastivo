import { createFileRoute } from "@tanstack/react-router";
import HelpFaqPage from "@/pages/common/HelpFaqPage.jsx";

export const Route = createFileRoute("/help-faq")({
  head: () => ({
    meta: [
      { title: "Help & FAQ — Hastivo" },
      {
        name: "description",
        content:
          "Frequently asked questions and guides about Hastivo Indian Sign Language platform.",
      },
    ],
  }),
  component: HelpFaqPage,
});
