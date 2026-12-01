import { createFileRoute } from "@tanstack/react-router";
import AdminDashboardPage from "@/pages/admin/AdminDashboardPage.jsx";
import { ScreenSkeletonLoader } from "@/components/common/ScreenSkeletonLoader";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { title: "Admin Overview — Hastivo Privileged Console" },
      { name: "description", content: "System metrics, moderation alerts, and health." },
    ],
  }),
  pendingComponent: () => <ScreenSkeletonLoader variant="dashboard" />,
  component: AdminDashboardPage,
});
