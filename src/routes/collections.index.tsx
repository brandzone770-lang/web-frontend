import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero } from "@/components/page-shell";
import { COLLECTIONS } from "@/lib/catalog";
import { getCollectionProducts, getProducts } from "@/lib/products";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/collections/")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.brand-zone.lk/collections/" }],
    meta: [
      { title: "Clothing Collections — Brand Zone Makola" },
      {
        name: "description",
        content: "Explore curated streetwear and clothing collections from Brand Zone in Makola, Sri Lanka.",
      },
    ],
  }),
  component: CollectionsPage,
});

function CollectionsPage() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState(false);

  const loadCounts = () => {
    setError(false);
    getProducts().then((products) => {
      setCounts(Object.fromEntries(COLLECTIONS.map((collection) => [
        collection.slug,
        getCollectionProducts(products, collection.slug).length,
      ])));
    }).catch(() => setError(true));
  };

  useEffect(() => {
    loadCounts();
  }, []);

  return (
    <PageShell>
      <PageHero
        eyebrow="The Vault"
        title="Curated Collections"
        subtitle="Themed wardrobe capsules and seasonal streetwear edits from the Brand Zone buying team."
      />
      <section className="py-12 md:py-20 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto">
        {error && (
          <div className="mb-8 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex flex-wrap items-center justify-between gap-3" role="alert">
            <span>Failed to load collection products.</span>
            <button
              type="button"
              onClick={loadCounts}
              className="min-h-11 px-5 py-2 rounded-full bg-[#111111] text-[#FFD000] text-xs font-display font-bold uppercase tracking-wider cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {COLLECTIONS.map((c) => (
            <Link
              key={c.slug}
              to="/collections/$slug"
              params={{ slug: c.slug }}
              className="group relative block overflow-hidden rounded-2xl bg-neutral-900 aspect-[4/5] shadow-xs"
            >
              <img
                src={c.cover}
                alt={c.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-xs uppercase font-display font-black tracking-[0.2em] text-[#FFD000] mb-2">
                    {error ? "Unavailable" : `${counts[c.slug] ?? 0} Pieces`}
                  </p>
                  <h2 className="text-2xl md:text-3xl font-display font-black uppercase text-white tracking-tight break-words">
                    {c.name}
                  </h2>
                  <p className="text-neutral-200 text-xs mt-2 line-clamp-2 max-w-xs">{c.blurb}</p>
                </div>
                <div className="w-11 h-11 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-200">
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
