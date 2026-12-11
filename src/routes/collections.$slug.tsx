import { createFileRoute, notFound } from "@tanstack/react-router";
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
  }, [collection]);

  return (
    <PageShell>
      <header className="relative bg-[#111111] text-white overflow-hidden">
        <img
          src={collection.cover}
          alt={collection.name}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-black/30" />

        <div className="relative max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-28">
          <div className="w-10 h-1 bg-[#FFD000] mb-4" />
          <p className="text-xs font-display font-bold uppercase tracking-[0.25em] text-[#FFD000] mb-3">
            Capsule Drop
          </p>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-black uppercase tracking-tight text-white">
            {collection.name}
          </h1>

          <p className="mt-4 text-base md:text-lg max-w-xl font-light text-white/80 leading-relaxed">
            {collection.blurb}
          </p>
        </div>
      </header>

      {loading && (
        <section className="py-20 px-6 text-center">
          <p className="text-xs font-display font-bold uppercase tracking-widest text-neutral-400 animate-pulse">
            Loading collection products...
          </p>
        </section>
      )}

      {!loading && error && (
        <section className="py-16 px-6 max-w-xl mx-auto text-center">
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
            {error}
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
