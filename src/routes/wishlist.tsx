import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { ProductGrid } from "@/components/product-card";
import { useWishlist } from "@/lib/store";

export const Route = createFileRoute("/wishlist")({
  head: () => ({ meta: [{ title: "Wishlist — Brand Zone" }] }),
  component: WishlistPage,
});

function WishlistPage() {
  const wl = useWishlist();
  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-12 md:py-16">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-muted mb-3">Saved for Later</p>
        <h1 className="text-4xl md:text-5xl uppercase tracking-tighter mb-10">Wishlist</h1>
        {wl.items.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-6">Your wishlist is empty.</p>
            <Link to="/new-arrivals" className="bg-brand-dark text-background px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-brand-accent hover:text-brand-dark">Explore New Arrivals</Link>
          </div>
        ) : (
          <ProductGrid products={wl.items} />
        )}
      </div>
    </PageShell>
  );
}
