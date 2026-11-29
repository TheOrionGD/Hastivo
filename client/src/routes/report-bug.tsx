import { createFileRoute } from "@tanstack/react-router";
import ReportBugPage from "@/pages/common/ReportBugPage.jsx";

export const Route = createFileRoute("/report-bug")({
  head: () => ({
    meta: [
      { title: "Report a Bug — Hastivo" },
      {
        name: "description",
        content: "File a defect or report an issue with the Hastivo sign language platform.",
      },
    ],
  }),
  component: ReportBugPage,
});
