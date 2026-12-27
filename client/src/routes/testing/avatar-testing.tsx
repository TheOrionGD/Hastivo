import { createFileRoute } from "@tanstack/react-router";
import AvatarTestingPage from "@/pages/testing/AvatarTestingPage.jsx";

export const Route = createFileRoute("/testing/avatar-testing")({
  head: () => ({
    meta: [
      { title: "3D Avatar Testing — Hastivo" },
      {
        name: "description",
        content: "Preview and test the pure Three.js 3D sign language avatar.",
      },
    ],
  }),
  component: AvatarTestingPage,
});
