import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { FilterableGrid } from "@/components/gender-page";
import { getCollection, type Product } from "@/lib/catalog";
import { getCollectionProducts, getProducts } from "@/lib/products";

export const Route = createFileRoute("/collections/$slug")({
  loader: ({ params }) => {
    const collection = getCollection(params.slug);

    if (!collection) {
      throw notFound();
    }

    return { collection };
  },

  head: ({ loaderData }) => ({
    links: loaderData
      ? [{ rel: "canonical", href: `https://www.brand-zone.lk/collections/${loaderData.collection.slug}` }]
      : [],
    meta: [
      {
        title: `${loaderData?.collection.name ?? "Collection"} — Brand Zone`,
      },
      {
        name: "description",
        content: loaderData?.collection.blurb ?? "",
      },
    ],
  }),

  component: CollectionPage,
});

function CollectionPage() {
  const { collection } = Route.useLoaderData();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const backendProducts = await getProducts();

        if (!cancelled) {
          setProducts(getCollectionProducts(backendProducts, collection.slug));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load products",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [collection, reloadKey]);

  return (
    <PageShell>
      <header className="relative bg-[#111111] text-white overflow-hidden">
        <img
          src={collection.cover}
          alt={collection.name}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/65 to-black/45" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-14 md:py-24">
          <nav aria-label="Breadcrumb" className="text-xs font-display font-bold uppercase tracking-widest text-white/75 flex items-center gap-1 mb-6 flex-wrap">
            <Link to="/" className="inline-flex min-h-11 items-center py-1 px-1 hover:text-[#FFD000] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-white/40" aria-hidden="true" />
            <Link to="/collections" className="inline-flex min-h-11 items-center py-1 px-1 hover:text-[#FFD000] transition-colors">
              Collections
            </Link>
            <ChevronRight className="w-3 h-3 text-white/40" aria-hidden="true" />
            <span className="text-[#FFD000] px-1">{collection.name}</span>
          </nav>

          <div className="w-10 h-1 bg-[#FFD000] mb-4" />
          <p className="text-xs font-display font-bold uppercase tracking-[0.25em] text-[#FFD000] mb-3">
            Capsule Drop
          </p>

          <h1 className="text-[clamp(1.875rem,8vw,4.5rem)] font-display font-black uppercase tracking-tight text-white break-words">
            {collection.name}
          </h1>

          <p className="mt-4 text-base md:text-lg max-w-xl font-light text-white/85 leading-relaxed">
            {collection.blurb}
          </p>
        </div>
      </header>

      {loading && (
        <section className="py-12 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6 lg:gap-8">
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
              onClick={() => setReloadKey((k) => k + 1)}
              className="min-h-11 px-6 py-2.5 rounded-full bg-[#111111] text-[#FFD000] text-xs font-display font-bold uppercase tracking-wider cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </section>
      )}

      {!loading && !error && (
        <FilterableGrid
          initialProducts={products}
          showSearch
        />
      )}
    </PageShell>
  );
}
