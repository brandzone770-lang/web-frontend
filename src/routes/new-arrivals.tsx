import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { FilterableGrid } from "@/components/gender-page";
import { getProducts } from "@/lib/products";
import type { Product } from "@/lib/catalog";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/new-arrivals")({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s.q === "string" ? s.q : "",
  }),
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
  const { q } = Route.useSearch();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = () => {
    setLoading(true);
    setError("");
    getProducts()
      .then(setProducts)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load products"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <PageShell>
      <PageHero eyebrow="Just In" title="New Arrivals" subtitle="Fresh drops, curated weekly. First in, first to sell." />
      {loading && (
        <section className="py-12 px-6 md:px-8 max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl bg-[#F5F5F2] aspect-[4/5]" />
          ))}
        </section>
      )}
      {!loading && error && (
        <section className="py-16 px-6 max-w-xl mx-auto text-center" role="alert">
          <div className="p-5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl space-y-3">
            <p>{error}</p>
            <button
              type="button"
              onClick={loadProducts}
              className="min-h-11 px-6 py-2.5 rounded-full bg-[#111111] text-[#FFD000] text-xs font-display font-bold uppercase tracking-wider cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </section>
      )}
      {!loading && !error && <FilterableGrid initialProducts={products} showSearch initialQuery={q} />}
    </PageShell>
  );
}
