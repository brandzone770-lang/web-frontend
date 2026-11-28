import { createFileRoute } from "@tanstack/react-router";
import { GenderView } from "@/components/gender-page";
import { getCategories } from "@/lib/categories";

export const Route = createFileRoute("/men/")({
  head: () => ({ meta: [{ title: "Men — Brand Zone" }] }),
  loader: async () => {
    try {
      return await getCategories("men");
    } catch {
      return [];
    }
  },
  component: MenIndexPage,
});

function MenIndexPage() {
  const categories = Route.useLoaderData();
  return <GenderView slug="men" initialCategories={categories} />;
}
