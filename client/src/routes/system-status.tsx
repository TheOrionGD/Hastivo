import { createFileRoute } from "@tanstack/react-router";
import SystemStatusPage from "@/pages/common/SystemStatusPage.jsx";

export const Route = createFileRoute("/system-status")({
  head: () => ({
    meta: [
      { title: "System Status — Hastivo" },
      {
        name: "description",
        content: "Real-time system health, uptime, and microservice status for Hastivo.",
      },
    ],
  }),
  component: SystemStatusPage,
});
