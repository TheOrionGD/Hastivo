import { createFileRoute } from "@tanstack/react-router";
import ErrorPage from "@/pages/ErrorPage";

export const Route = createFileRoute("/session-expired")({
  head: () => ({
    meta: [
      { title: "Session Expired — Hastivo" },
      { name: "description", content: "Your active session has elapsed. Please sign in again." },
    ],
  }),
  component: () => <ErrorPage code="session_expired" />,
});
