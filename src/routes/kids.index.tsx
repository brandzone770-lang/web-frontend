import { createFileRoute } from "@tanstack/react-router";
import { GenderView } from "@/components/gender-page";
import { getCategories } from "@/lib/categories";

export const Route = createFileRoute("/kids/")({
  head: () => ({ meta: [{ title: "Kids — Brand Zone" }] }),
  loader: async () => {
    try {
      return await getCategories("kids");
    } catch {
      return [];
    }
  },
  component: KidsIndexPage,
});

function KidsIndexPage() {
  const categories = Route.useLoaderData();
  return <GenderView slug="kids" initialCategories={categories} />;
}
