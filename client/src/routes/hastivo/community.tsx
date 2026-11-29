import { createFileRoute } from "@tanstack/react-router";
import CommunityPage from "@/pages/hastivo/CommunityPage.jsx";

export const Route = createFileRoute("/hastivo/community")({
  head: () => ({
    meta: [
      { title: "Hastivo Community — Groups & Channels" },
      {
        name: "description",
        content: "Interest-based groups, public broadcast channels, and collaborative discussions.",
      },
    ],
  }),
  component: CommunityPage,
});
