import { createFileRoute } from "@tanstack/react-router";
import { GenderView } from "@/components/gender-page";
import { getCategories } from "@/lib/categories";

export const Route = createFileRoute("/kids/")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.brand-zone.lk/kids/" }],
    meta: [
      { title: "Kids' Clothing & Shoes in Makola — Brand Zone" },
      {
        name: "description",
        content: "Shop kids' clothing, shoes, and everyday essentials at Brand Zone in Makola, Sri Lanka.",
      },
    ],
  }),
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
