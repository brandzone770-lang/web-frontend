import { createFileRoute } from "@tanstack/react-router";
import { GenderView } from "@/components/gender-page";
import { getCategories } from "@/lib/categories";

export const Route = createFileRoute("/kids/")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://brandzone.lk/kids/" }],
    meta: [
      { title: "Kids' Clothing & Shoes — Brand Zone Sri Lanka" },
      {
        name: "description",
        content: "Shop kids' clothing, shoes, and everyday essentials at Brand Zone Sri Lanka.",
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
