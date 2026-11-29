import { createFileRoute } from "@tanstack/react-router";
import SecurityPage from "@/pages/common/SecurityPage.jsx";

export const Route = createFileRoute("/security")({
  head: () => ({
    meta: [
      { title: "Security & Trust — Hastivo" },
      {
        name: "description",
        content:
          "Learn how Hastivo secures your sign language telemetry, accounts, and camera feeds.",
      },
    ],
  }),
  component: SecurityPage,
});
