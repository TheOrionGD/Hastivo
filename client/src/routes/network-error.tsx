import { createFileRoute } from "@tanstack/react-router";
import ErrorPage from "@/pages/ErrorPage";

export const Route = createFileRoute("/network-error")({
  head: () => ({
    meta: [
      { title: "Network Error — Hastivo" },
      { name: "description", content: "Connectivity interrupted or edge service unreachable." },
    ],
  }),
  component: () => <ErrorPage code="network" />,
});
