import { createFileRoute } from "@tanstack/react-router";
import { CategoryView } from "@/components/gender-page";

export const Route = createFileRoute("/kids/$category")({
  head: () => ({ meta: [{ title: "Shop — Kids — Brand Zone" }] }),
  component: () => {
    const params = Route.useParams();
    return <CategoryView slug="kids" categorySlug={params.category} />;
  },
});
