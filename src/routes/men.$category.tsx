import { createFileRoute } from "@tanstack/react-router";
import { CategoryView } from "@/components/gender-page";

export const Route = createFileRoute("/men/$category")({
  head: () => ({ meta: [{ title: "Shop — Men — Brand Zone" }] }),
  component: () => {
    const params = Route.useParams();
    return <CategoryView slug="men" categorySlug={params.category} />;
  },
});
