import { createFileRoute } from "@tanstack/react-router";
import GroupInvitationPage from "@/pages/hastivo/GroupInvitationPage.jsx";

export const Route = createFileRoute("/community/invitations/$invitationId")({
  head: () => ({
    meta: [
      { title: "Group Invitation — Hastivo Community" },
      {
        name: "description",
        content: "Review group invitation details, reason, and choose to accept or decline.",
      },
    ],
  }),
  component: GroupInvitationPage,
});
