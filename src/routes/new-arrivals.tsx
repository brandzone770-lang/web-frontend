import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { FilterableGrid } from "@/components/gender-page";
import { getProducts } from "@/lib/products";
import type { Product } from "@/lib/catalog";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/new-arrivals")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.brand-zone.lk/new-arrivals" }],
    meta: [
      { title: "New Arrivals — Brand Zone Makola" },
      {
        name: "description",
        content: "Discover the latest clothing and streetwear arrivals at Brand Zone in Makola, Sri Lanka.",
      },
    ],
  }),
  component: NewArrivalsPage,
});

function NewArrivalsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load products"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageShell>
      <PageHero eyebrow="Just In" title="New Arrivals" subtitle="Fresh drops, curated weekly. First in, first to sell." />
      {loading && <section className="py-16 px-6 text-center"><p className="text-sm uppercase tracking-widest">Loading products...</p></section>}
      {!loading && error && <section className="py-16 px-6 text-center"><p className="text-sm text-red-700">{error}</p></section>}
      {!loading && !error && <FilterableGrid initialProducts={products} showSearch />}
    </PageShell>
  );
}
