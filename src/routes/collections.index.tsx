import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { COLLECTIONS } from "@/lib/catalog";
import { getCollectionProducts, getProducts } from "@/lib/products";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/collections/")({
  head: () => ({
    meta: [
      { title: "Collections — Brand Zone" },
      { name: "description", content: "Curated collections from Brand Zone." },
    ],
  }),
  component: CollectionsPage,
});

function CollectionsPage() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState(false);

  useEffect(() => {
    getProducts().then((products) => {
      setCounts(Object.fromEntries(COLLECTIONS.map((collection) => [
        collection.slug,
        getCollectionProducts(products, collection.slug).length,
      ])));
    }).catch(() => setError(true));
  }, []);

  return (
    <PageShell>
      <PageHero eyebrow="The Library" title="Collections" subtitle="Themed edits from the buying team." />
      {error && <p className="px-6 pt-8 text-center text-sm text-red-700">Failed to load collection products.</p>}
      <section className="py-16 md:py-20 px-6 md:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {COLLECTIONS.map((c) => (
            <Link
              key={c.slug}
              to="/collections/$slug"
              params={{ slug: c.slug }}
              className="group block relative overflow-hidden bg-muted aspect-[4/5]"
            >
              <img src={c.cover} alt={c.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-accent mb-2">{error ? "Unavailable" : `${counts[c.slug] ?? 0} Pieces`}</p>
                <h3 className="text-3xl uppercase text-background tracking-tighter">{c.name}</h3>
                <p className="text-background/80 text-sm mt-2">{c.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
