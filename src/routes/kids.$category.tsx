import { createFileRoute } from "@tanstack/react-router";
import { buildCategoryHead, CategoryView } from "@/components/gender-page";

export const Route = createFileRoute("/kids/$category")({
  head: ({ params }) => buildCategoryHead("kids", params.category),
  component: KidsCategoryPage,
});

function KidsCategoryPage() {
  const params = Route.useParams();
  return <CategoryView slug="kids" categorySlug={params.category} />;
}
