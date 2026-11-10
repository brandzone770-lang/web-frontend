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
      <header className="relative bg-brand-dark text-background overflow-hidden">
        <img
          src={collection.cover}
          alt={collection.name}
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />

        <div className="relative max-w-7xl mx-auto px-6 md:px-8 py-20 md:py-32">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-accent mb-4">
            Collection
          </p>

          <h1 className="text-5xl md:text-7xl uppercase tracking-tighter">
            {collection.name}
          </h1>

          <p className="mt-6 text-lg max-w-xl font-light text-background/90">
            {collection.blurb}
          </p>
        </div>
      </header>

      {loading && (
        <section className="py-16 px-6 text-center">
          <p className="text-sm uppercase tracking-widest">
            Loading products...
          </p>
        </section>
      )}

      {!loading && error && (
        <section className="py-16 px-6 text-center">
          <p className="text-sm text-red-700">{error}</p>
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