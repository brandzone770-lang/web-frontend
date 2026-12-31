import { createFileRoute } from "@tanstack/react-router";
import { buildCategoryHead, CategoryView } from "@/components/gender-page";

export const Route = createFileRoute("/women/$category")({
  head: ({ params }) => buildCategoryHead("women", params.category),
  component: WomenCategoryPage,
});

function WomenCategoryPage() {
  const params = Route.useParams();
  return <CategoryView slug="women" categorySlug={params.category} />;
}
