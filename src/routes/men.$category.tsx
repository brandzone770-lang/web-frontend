import { createFileRoute } from "@tanstack/react-router";
import { buildCategoryHead, CategoryView } from "@/components/gender-page";

export const Route = createFileRoute("/men/$category")({
  head: ({ params }) => buildCategoryHead("men", params.category),
  component: MenCategoryPage,
});

function MenCategoryPage() {
  const params = Route.useParams();
  return <CategoryView slug="men" categorySlug={params.category} />;
}
