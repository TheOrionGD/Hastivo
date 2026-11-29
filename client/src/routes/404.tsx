import { createFileRoute } from "@tanstack/react-router";
import ErrorPage from "@/pages/ErrorPage";

export const Route = createFileRoute("/404")({
  head: () => ({
    meta: [
      { title: "Page Not Found — Hastivo" },
      { name: "description", content: "The requested page was not found on Hastivo." },
    ],
  }),
  component: () => <ErrorPage code="404" />,
});
