import { createFileRoute } from "@tanstack/react-router";
import GuestDashboardPage from "@/pages/guest/GuestDashboardPage.jsx";
import { ScreenSkeletonLoader } from "@/components/common/ScreenSkeletonLoader";

export const Route = createFileRoute("/guest/dashboard")({
  head: () => ({
    meta: [
      { title: "Guest Citizen Dashboard — Hastivo" },
      {
        name: "description",
        content: "Guest Citizen module access, usage limits, and public announcements.",
      },
    ],
  }),
  pendingComponent: () => <ScreenSkeletonLoader variant="dashboard" />,
  component: GuestDashboardPage,
});
