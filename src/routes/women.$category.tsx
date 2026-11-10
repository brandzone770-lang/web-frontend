import { createFileRoute } from "@tanstack/react-router";
import { CategoryView } from "@/components/gender-page";

export const Route = createFileRoute("/women/$category")({
  head: () => ({ meta: [{ title: "Shop — Women — Brand Zone" }] }),
  component: () => {
    const params = Route.useParams();
    return <CategoryView slug="women" categorySlug={params.category} />;
  },
});
