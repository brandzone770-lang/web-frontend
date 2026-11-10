import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { ProductGrid } from "@/components/product-card";
import { formatPrice, getCollection, type Product } from "@/lib/catalog";
import { getCollectionProducts, getProducts } from "@/lib/products";
import hero from "@/assets/hero.jpg";

export const Route = createFileRoute("/the-edit")({
  head: () => ({
    meta: [
      { title: "The Edit · Autumn '26 — Brand Zone" },
      {
        name: "description",
        content:
          "The seasonal edit from Brand Zone — a curated story in clothing.",
      },
      { property: "og:image", content: hero },
    ],
  }),
  component: TheEditPage,
});

function TheEditPage() {
  const collection = getCollection("the-edit");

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
          setProducts(getCollectionProducts(backendProducts, collection?.slug ?? "the-edit"));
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
          src={hero}
          alt="The Edit Autumn 26"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />

        <div className="relative max-w-7xl mx-auto px-6 md:px-8 py-24 md:py-40">
          <p className="text-xs font-bold uppercase tracking-[0.4em] text-brand-accent mb-6">
            Issue 06 · Autumn '26
          </p>

          <h1 className="text-6xl md:text-9xl uppercase leading-[0.9] tracking-tighter">
            The{" "}
            <span
              className="italic font-normal"
              style={{ fontFamily: "Georgia, serif" }}
            >
              Edit
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-lg md:text-xl font-light text-background/90">
            A seasonal love letter to street-cut tailoring. Heavyweight knits,
            raw indigo, and the silhouettes we'll be wearing all winter.
          </p>
        </div>
      </header>

      <section className="max-w-4xl mx-auto px-6 md:px-8 py-20 md:py-28">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-muted mb-4">
          Brand Story
        </p>

        <h2 className="text-3xl md:text-5xl uppercase tracking-tighter mb-8">
          Wear Your{" "}
          <span
            className="italic font-normal"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Attitude
          </span>
        </h2>

        <div className="space-y-6 text-lg leading-relaxed text-brand-dark/85 font-light">
          <p>
            Brand Zone opened in Gonawala in 2024 with a small but unambiguous
            brief: stock only the kind of clothes we'd wear ourselves. No
            filler. No trend-chasing. Just the cuts, the weights, and the
            finishing details that turn a t-shirt into a uniform.
          </p>

          <p>
            This season we're leaning into texture. Cotton you can feel through
            a screen. Indigo that ages with the wearer. Cargo silhouettes built
            for cities and Sundays.
          </p>

          <p
            className="italic"
            style={{ fontFamily: "Georgia, serif" }}
          >
            "The best clothes don't shout. They sit on your shoulders like they
            belong there."
          </p>
        </div>
      </section>

      <section className="bg-brand-dark text-background py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-accent mb-4">
            Featured
          </p>

          <h2 className="text-4xl md:text-6xl uppercase tracking-tighter mb-12">
            The Pieces
          </h2>

          {loading && (
            <p className="text-sm uppercase tracking-widest">
              Loading products...
            </p>
          )}

          {!loading && error && (
            <p className="text-sm text-red-300">{error}</p>
          )}

          {!loading && !error && products.length === 0 && (
            <p className="text-sm uppercase tracking-widest">No products available.</p>
          )}

          {!loading && !error && products.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              {products.slice(0, 8).map((product) => (
                <Link
                  key={product.id}
                  to="/product/$slug"
                  params={{ slug: product.slug }}
                  className="group"
                >
                  <div className="aspect-[4/5] bg-background/5 overflow-hidden mb-3">
                    <img
                      src={product.img}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>

                  <h3 className="text-sm uppercase">{product.name}</h3>

                  <p className="text-brand-accent text-xs font-bold mt-1">
                    {formatPrice(product.price)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 md:px-8 py-20 md:py-28 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-muted mb-4">
          Shop the Edit
        </p>

        <h2 className="text-4xl md:text-6xl uppercase tracking-tighter mb-8">
          Choose your floor
        </h2>

        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            to="/men"
            className="bg-brand-dark text-background px-10 py-5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-accent hover:text-brand-dark"
          >
            Shop Men
          </Link>

          <Link
            to="/women"
            className="border-2 border-brand-dark px-10 py-5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-dark hover:text-background"
          >
            Shop Women
          </Link>
        </div>
      </section>

      {!loading && !error && products.length > 0 && (
        <section className="bg-muted py-20">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <h2 className="text-2xl md:text-3xl uppercase tracking-tighter mb-8">
              More from The Edit
            </h2>

            <ProductGrid products={products} />
          </div>
        </section>
      )}
    </PageShell>
  );
}