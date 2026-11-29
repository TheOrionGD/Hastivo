import { createFileRoute } from "@tanstack/react-router";
import ErrorPage from "@/pages/ErrorPage";

export const Route = createFileRoute("/unauthorized")({
  head: () => ({
    meta: [
      { title: "Unauthorized — Hastivo" },
      { name: "description", content: "Access restricted or sign-in required." },
    ],
  }),
  component: () => <ErrorPage code="401" />,
});
