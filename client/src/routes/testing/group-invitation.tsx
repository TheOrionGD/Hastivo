import { createFileRoute } from "@tanstack/react-router";
import GroupInvitationPage from "@/pages/hastivo/GroupInvitationPage.jsx";

export const Route = createFileRoute("/testing/group-invitation")({
  head: () => ({
    meta: [
      { title: "Group Invitation — Hastivo" },
      { name: "description", content: "Hastivo community group invitation." },
    ],
  }),
  component: GroupInvitationPage,
});
