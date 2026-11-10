import { createFileRoute } from "@tanstack/react-router";
import { GenderView } from "@/components/gender-page";

export const Route = createFileRoute("/kids/")({
  head: () => ({ meta: [{ title: "Kids — Brand Zone" }] }),
  component: () => <GenderView slug="kids" />,
});
