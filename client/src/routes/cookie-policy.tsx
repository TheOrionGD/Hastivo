import { createFileRoute } from "@tanstack/react-router";
import CookiePolicyPage from "@/pages/common/CookiePolicyPage.jsx";

export const Route = createFileRoute("/cookie-policy")({
  head: () => ({
    meta: [
      { title: "Cookie Policy — Hastivo" },
      { name: "description", content: "Hastivo Cookie and local storage governance policy." },
    ],
  }),
  component: CookiePolicyPage,
});
