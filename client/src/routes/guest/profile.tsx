import { createFileRoute } from "@tanstack/react-router";
import GuestProfilePage from "@/pages/guest/GuestProfilePage.jsx";

export const Route = createFileRoute("/guest/profile")({
  head: () => ({
    meta: [
      { title: "Guest Profile & Upgrade — Hastivo" },
      {
        name: "description",
        content:
          "View guest citizen session identity, trial usage limits, and upgrade to a permanent account.",
      },
    ],
  }),
  component: GuestProfilePage,
});
