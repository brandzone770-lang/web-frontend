import { createFileRoute } from "@tanstack/react-router";
import { GenderView } from "@/components/gender-page";
import { getCategories } from "@/lib/categories";

export const Route = createFileRoute("/men/")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.brand-zone.lk/men/" }],
    meta: [
      { title: "Men's Clothing & Streetwear in Makola — Brand Zone" },
      {
        name: "description",
        content: "Shop men's streetwear, clothing, shoes, and everyday essentials at Brand Zone in Makola, Sri Lanka.",
      },
    ],
  }),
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
