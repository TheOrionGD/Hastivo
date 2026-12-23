import { createFileRoute } from "@tanstack/react-router";
import CommunityHubPage from "@/pages/hastivo/CommunityHubPage.jsx";

export const Route = createFileRoute("/testing/community-hub")({
  head: () => ({
    meta: [
      { title: "Community Hub — Hastivo" },
      { name: "description", content: "Hastivo ISL community hub and groups." },
    ],
  }),
  component: CommunityHubPage,
});
