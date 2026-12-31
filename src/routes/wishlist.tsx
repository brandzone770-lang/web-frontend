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
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-16">
        <div className="w-8 h-1 bg-[#FDC600] mb-3" />
        <p className="text-xs font-display font-bold uppercase tracking-[0.25em] text-[#595959] mb-2">
          Saved Pieces
        </p>
        <h1 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tight text-[#101010] mb-10">
          Wishlist ({wl.items.length})
        </h1>

        {wl.items.length === 0 ? (
          <div className="text-center py-24 bg-[#F5F4F0] rounded-2xl max-w-2xl mx-auto px-6 border border-[#E5E5E5]">
            <h2 className="text-2xl font-display font-black uppercase text-[#101010] mb-3">
              Your Wishlist is Empty
            </h2>
            <p className="text-[#595959] text-sm mb-8">
              Explore our drops and tap the heart on any item to save it for later.
            </p>
            <Link
              to="/new-arrivals"
              className="inline-flex min-h-11 items-center justify-center bg-[#FDC600] text-[#101010] px-8 py-3.5 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-[#101010] hover:text-white transition-all shadow-sm"
            >
              Explore New Arrivals
            </Link>
          </div>
        ) : (
          <ProductGrid products={wl.items} />
        )}
      </div>
    </PageShell>
  );
}
