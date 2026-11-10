import { createFileRoute } from "@tanstack/react-router";
import { GenderView } from "@/components/gender-page";

export const Route = createFileRoute("/men/")({
  head: () => ({ meta: [{ title: "Men — Brand Zone" }] }),
  component: () => <GenderView slug="men" />,
});
