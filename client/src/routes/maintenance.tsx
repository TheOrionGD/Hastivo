import { createFileRoute } from "@tanstack/react-router";
import ErrorPage from "@/pages/ErrorPage";

export const Route = createFileRoute("/maintenance")({
  head: () => ({
    meta: [
      { title: "System Maintenance — Hastivo" },
      {
        name: "description",
        content: "Hastivo clusters undergoing scheduled maintenance or capacity scaling.",
      },
    ],
  }),
  component: () => <ErrorPage code="503" />,
});
