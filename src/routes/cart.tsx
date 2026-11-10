import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { useCart } from "@/lib/store";
import { formatPrice } from "@/lib/catalog";
import { Trash2, Share2 } from "lucide-react";
import { useStorefrontData } from "@/lib/storefront-state";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — Brand Zone" }] }),
  component: CartPage,
});

function CartPage() {
  const cart = useCart();
  const products = cart.products;
  const { data: storefront, error: settingsError } = useStorefrontData();
  const storeSettings = storefront?.settings ?? null;

  const delivery = cart.subtotal > (storeSettings?.freeDeliveryThreshold ?? Number.POSITIVE_INFINITY)
    ? 0
    : storeSettings?.deliveryFee ?? 0;
  const total = cart.subtotal + delivery;
  const belowMinimumOrder = cart.subtotal < (storeSettings?.minimumOrderValue ?? 0);

  const share = async () => {
    const data = btoa(JSON.stringify(cart.items));
    const url = `${window.location.origin}/cart?c=${data}`;
    await navigator.clipboard.writeText(url);
    alert("Cart link copied to clipboard");
  };

  if (cart.items.length === 0) {
    return (
      <PageShell>
        <div className="max-w-3xl mx-auto py-24 px-6 text-center">
          <h1 className="text-5xl uppercase tracking-tighter">Your cart is empty</h1>
          <p className="mt-4 text-muted-foreground">Start curating your edit.</p>
          <Link to="/new-arrivals" className="inline-block mt-8 bg-brand-dark text-background px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-brand-accent hover:text-brand-dark">Shop New Arrivals</Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-12 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <h1 className="text-4xl md:text-5xl uppercase tracking-tighter">Your Cart</h1>
          <button onClick={share} className="text-xs font-bold uppercase tracking-widest flex items-center gap-2 hover:text-brand-accent">
            <Share2 className="w-4 h-4" /> Share Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => {
              const p = products[item.productId];
              if (!p) return null;
              return (
                <div key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 p-4 border border-brand-dark/10">
                  <Link to="/product/$slug" params={{ slug: p.slug }} className="w-24 h-32 bg-muted overflow-hidden shrink-0">
                    <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1 flex flex-col">
                    <div className="flex min-w-0 justify-between gap-3">
                      <div className="min-w-0">
                        <Link to="/product/$slug" params={{ slug: p.slug }} className="break-words font-bold uppercase hover:text-brand-accent">{p.name}</Link>
                        <p className="text-xs text-muted-foreground mt-1">Size {item.size} · {item.color}</p>
                      </div>
                      <p className="font-black whitespace-nowrap">{formatPrice(p.price * item.quantity)}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="inline-flex border border-brand-dark/20 text-sm">
                        <button onClick={() => cart.setQty(item.productId, item.size, item.color, item.quantity - 1)} className="px-3 py-1 hover:bg-brand-dark hover:text-background">−</button>
                        <span className="px-4 py-1 font-bold">{item.quantity}</span>
                        <button onClick={() => cart.setQty(item.productId, item.size, item.color, item.quantity + 1)} className="px-3 py-1 hover:bg-brand-dark hover:text-background">+</button>
                      </div>
                      <button onClick={() => cart.remove(item.productId, item.size, item.color)} className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-red-700 flex items-center gap-1">
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="border border-brand-dark/10 p-6 h-fit sticky top-24">
            <h2 className="text-xl uppercase tracking-tighter mb-6">Order Summary</h2>
            <dl className="space-y-3 text-sm">
              {settingsError && <p className="text-sm text-red-700" role="alert">{settingsError}</p>}
              {!storeSettings && !settingsError && <p className="text-sm text-muted-foreground" role="status">Loading delivery charges...</p>}
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(cart.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>Delivery</dt><dd>{formatPrice(delivery)}</dd></div>
              {storeSettings && belowMinimumOrder && <p className="text-sm text-muted-foreground">Minimum order: {formatPrice(storeSettings.minimumOrderValue)}</p>}
              <div className="flex justify-between text-muted-foreground"><dt>Discount</dt><dd>—</dd></div>
              <div className="border-t border-brand-dark/15 pt-3 mt-3 flex justify-between text-lg font-bold"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
            </dl>
            <Link to="/checkout" aria-disabled={!storeSettings || Boolean(settingsError) || belowMinimumOrder} onClick={(event) => {
              if (!storeSettings || settingsError || belowMinimumOrder) event.preventDefault();
            }} className={`block text-center mt-6 bg-brand-dark text-background px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-accent hover:text-brand-dark transition-colors ${!storeSettings || Boolean(settingsError) || belowMinimumOrder ? "pointer-events-none opacity-50" : ""}`}>
              Proceed to Checkout
            </Link>
            <Link to="/new-arrivals" className="block text-center mt-3 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-brand-dark">
              Continue Shopping
            </Link>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
