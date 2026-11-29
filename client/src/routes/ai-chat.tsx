import { createFileRoute } from "@tanstack/react-router";
import HastivoAIChatPage from "@/pages/hastivo/HastivoAIChatPage";

export const Route = createFileRoute("/ai-chat")({
  component: HastivoAIChatPage,
});
