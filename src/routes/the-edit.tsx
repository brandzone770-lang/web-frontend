import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { ProductGrid } from "@/components/product-card";
import { formatPrice, getCollection, type Product } from "@/lib/catalog";
import { getCollectionProducts, getProducts } from "@/lib/products";

export const Route = createFileRoute("/the-edit")({
  head: () => ({
    meta: [
      { title: "The Edit · Autumn '26 — Brand Zone" },
      {
        name: "description",
        content: "The seasonal edit from Brand Zone — a curated story in clothing.",
      },
      { property: "og:image", content: "/images/brandzone-hero.webp" },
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
          setError(err instanceof Error ? err.message : "Failed to load products");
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
      {/* Editorial Hero Header */}
      <header className="relative bg-[#080808] text-white overflow-hidden min-h-[500px] flex items-center">
        <img
          src="/images/brandzone-hero.webp"
          alt="The Edit Autumn 26"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/40" />

        <div className="relative max-w-7xl mx-auto px-6 md:px-8 py-24 md:py-36 w-full">
          <div className="w-12 h-1 bg-[#FFD000] mb-6" />
          <p className="text-xs font-display font-bold uppercase tracking-[0.3em] text-[#FFD000] mb-4">
            Vol. 01 · Issue 06 · Autumn '26
          </p>

          <h1 className="text-5xl md:text-8xl lg:text-9xl font-display font-black uppercase leading-[0.9] tracking-tight">
            The <span className="text-[#FFD000]">Edit</span>
          </h1>

          <p className="mt-6 max-w-xl text-base md:text-xl font-light text-neutral-300 leading-relaxed">
            A curated streetwear editorial. Heavyweight knits, oversized boxy silhouettes, and the attitude of modern Gonawala.
          </p>
        </div>
      </header>

      {/* Brand Story */}
      <section className="max-w-4xl mx-auto px-6 md:px-8 py-16 md:py-24">
        <div className="w-8 h-1 bg-[#FFD000] mb-4" />
        <p className="text-xs font-display font-bold uppercase tracking-[0.25em] text-neutral-500 mb-2">
          Editorial Manifesto
        </p>

        <h2 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tight text-[#111111] mb-8">
          Wear Your Attitude
        </h2>

        <div className="space-y-6 text-base md:text-lg leading-relaxed text-neutral-700 font-sans">
          <p>
            Brand Zone opened in Gonawala with a clear vision: stock only the kind of clothes that speak without saying a word. No filler. No generic fast-fashion. Just the cuts, weights, and premium details that make every piece an essential statement.
          </p>

          <p>
            This season, we lean into tactile fabrics: heavyweight 240+ GSM cottons, structured drop-shoulder silhouettes, and clean graphics inspired by global youth culture.
          </p>

          <blockquote className="p-6 rounded-2xl bg-[#F5F5F2] border-l-4 border-[#FFD000] my-8 font-display font-bold text-base md:text-lg text-[#111111] uppercase tracking-wide">
            "The best clothes don't shout. They sit on your shoulders with unmistakable presence."
          </blockquote>
        </div>
      </section>

      {/* Featured Pieces */}
      <section className="bg-[#111111] text-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="flex items-end justify-between mb-10 pb-4 border-b border-white/10">
            <div>
              <div className="w-8 h-1 bg-[#FFD000] mb-3" />
              <p className="text-xs font-display font-bold uppercase tracking-[0.25em] text-[#FFD000] mb-2">
                Seasonal Drop
              </p>
              <h2 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tight text-white">
                Featured Pieces
              </h2>
            </div>
            <Link
              to="/new-arrivals"
              className="text-xs font-display font-bold uppercase tracking-widest text-[#FFD000] hover:underline"
            >
              View All →
            </Link>
          </div>

          {loading && (
            <div className="py-16 text-center">
              <p className="text-xs font-display font-bold uppercase tracking-widest text-neutral-400 animate-pulse">
                Loading collection...
              </p>
            </div>
          )}

          {!loading && error && (
            <p className="text-sm text-red-400">{error}</p>
          )}

          {!loading && !error && products.length === 0 && (
            <p className="text-sm text-neutral-400 uppercase tracking-widest">No products currently available.</p>
          )}

          {!loading && !error && products.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
              {products.slice(0, 8).map((product) => (
                <Link
                  key={product.id}
                  to="/product/$slug"
                  params={{ slug: product.slug }}
                  className="group relative flex flex-col"
                >
                  <div className="aspect-[4/5] rounded-2xl bg-[#1f1f1f] overflow-hidden mb-3.5">
                    <img
                      src={product.img}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <h3 className="font-display font-bold text-sm uppercase text-white group-hover:text-[#FFD000] transition-colors line-clamp-1">
                    {product.name}
                  </h3>

                  <p className="text-[#FFD000] font-display font-black text-sm mt-1">
                    {formatPrice(product.price)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Floor Navigation */}
      <section className="max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-24 text-center">
        <div className="w-10 h-1 bg-[#FFD000] mx-auto mb-4" />
        <p className="text-xs font-display font-bold uppercase tracking-[0.25em] text-neutral-500 mb-2">
          Explore by Department
        </p>

        <h2 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tight text-[#111111] mb-8">
          Choose Your Floor
        </h2>

        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            to="/men"
            className="bg-[#FFD000] text-[#111111] px-10 py-4 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-sm"
          >
            Men's Floor
          </Link>

          <Link
            to="/women"
            className="bg-[#111111] text-white px-10 py-4 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-neutral-800 transition-all shadow-sm"
          >
            Women's Atelier
          </Link>
        </div>
      </section>

      {/* Full Catalog Section */}
      {!loading && !error && products.length > 0 && (
        <section className="bg-[#F5F5F2] py-16 md:py-24 border-t border-neutral-200">
          <div className="max-w-7xl mx-auto px-6 md:px-8">
            <div className="w-8 h-1 bg-[#FFD000] mb-3" />
            <h2 className="text-2xl md:text-3xl font-display font-black uppercase tracking-tight mb-8 text-[#111111]">
              Full Seasonal Edit
            </h2>
            <ProductGrid products={products} />
          </div>
        </section>
      )}
    </PageShell>
  );
}
