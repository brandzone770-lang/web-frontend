import { createFileRoute } from "@tanstack/react-router";
import { GenderView } from "@/components/gender-page";

export const Route = createFileRoute("/women/")({
  head: () => ({ meta: [{ title: "Women — Brand Zone" }] }),
  component: () => <GenderView slug="women" />,
});
