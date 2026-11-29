import { createFileRoute } from "@tanstack/react-router";
import SupportCenterPage from "@/pages/common/SupportCenterPage.jsx";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support Center — Hastivo" },
      {
        name: "description",
        content: "Hastivo customer care, guides, troubleshooting, and support center.",
      },
    ],
  }),
  component: SupportCenterPage,
});
