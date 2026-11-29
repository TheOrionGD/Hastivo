import { createFileRoute } from "@tanstack/react-router";
import ContactUsPage from "@/pages/common/ContactUsPage.jsx";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — Hastivo" },
      {
        name: "description",
        content: "Contact the Hastivo engineering, research, and assistive support team.",
      },
    ],
  }),
  component: ContactUsPage,
});
