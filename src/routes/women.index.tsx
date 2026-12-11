import { createFileRoute } from "@tanstack/react-router";
import { GenderView } from "@/components/gender-page";
import { getCategories } from "@/lib/categories";

export const Route = createFileRoute("/women/")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://brandzone.lk/women/" }],
    meta: [
      { title: "Women's Clothing & Streetwear — Brand Zone Sri Lanka" },
      {
        name: "description",
        content: "Shop women's streetwear, clothing, shoes, and everyday essentials at Brand Zone Sri Lanka.",
      },
    ],
  }),
  loader: async () => {
    try {
      return await getCategories("women");
    } catch {
      return [];
    }
  },
  component: WomenIndexPage,
});

function WomenIndexPage() {
  const categories = Route.useLoaderData();
  return <GenderView slug="women" initialCategories={categories} />;
}
