import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/page-shell";
import { useCart } from "@/lib/store";
import { formatPrice } from "@/lib/catalog";
import { Trash2, Share2, Check } from "lucide-react";
import { useStorefrontData } from "@/lib/storefront-state";
import { calculateDeliveryFee } from "@/lib/delivery";
import { takeCartFlowMessage } from "@/lib/pending-cart-item";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — Brand Zone" }] }),
  component: CartPage,
});

function CartPage() {
  const cart = useCart();
  const products = cart.products;
  const { data: storefront, error: settingsError } = useStorefrontData();
  const storeSettings = storefront?.settings ?? null;
  const [copied, setCopied] = useState(false);
  const [cartNotice, setCartNotice] = useState("");

  useEffect(() => {
    const message = takeCartFlowMessage();
    if (message) setCartNotice(message);
    void cart.refreshCatalog();
  }, [cart.refreshCatalog]);

  const itemCount = cart.items.reduce((total, item) => total + item.quantity, 0);
  const delivery = calculateDeliveryFee(cart.subtotal, itemCount, storeSettings);
  const total = cart.subtotal + delivery;
  const belowMinimumOrder = cart.subtotal < (storeSettings?.minimumOrderValue ?? 0);

  const share = async () => {
    const data = btoa(JSON.stringify(cart.items));
    const url = `${window.location.origin}/cart?c=${data}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (cart.items.length === 0) {
    return (
      <PageShell>
        <div className="max-w-2xl mx-auto py-24 px-6 text-center">
          <div className="w-10 h-1 bg-[#FFD000] mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-display font-black uppercase tracking-tight text-[#111111]">
            Your Bag is Empty
          </h1>
          <p className="mt-4 text-neutral-600 font-sans">
            Start curating your attitude with our latest streetwear collection.
          </p>
          <Link
            to="/new-arrivals"
            className="inline-flex min-h-11 items-center justify-center mt-8 bg-[#FFD000] text-[#111111] px-8 py-4 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-sm"
          >
            Shop New Arrivals
          </Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-10 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10 pb-4 border-b border-neutral-200">
          <div>
            <div className="w-8 h-1 bg-[#FFD000] mb-3" />
            <h1 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tight text-[#111111]">
              Shopping Bag
            </h1>
          </div>
          <button
            type="button"
            onClick={share}
            className="min-h-11 px-2 text-xs font-display font-bold uppercase tracking-wider flex items-center gap-2 text-neutral-600 hover:text-[#111111] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
            {copied ? "Link Copied" : "Share Bag"}
          </button>
        </div>

        {cartNotice && (
          <p role="status" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {cartNotice}
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => {
              const p = products[item.productId];
              if (!p) {
                return (
                  <div
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-amber-50 border border-amber-200"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-display font-bold uppercase text-amber-950">
                        Product no longer available
                      </p>
                      <p className="text-xs text-amber-800 mt-1">
                        {item.size} · {item.color} · Qty {item.quantity} (removed or inactive on store)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void cart.remove(item.productId, item.size, item.color)}
                      className="min-h-11 text-xs font-display font-bold uppercase tracking-wider px-4 py-2 rounded-full bg-white border border-amber-300 text-amber-950 hover:bg-amber-100 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                );
              }
              return (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex gap-4 p-4 rounded-2xl bg-white border border-neutral-200/80 shadow-xs"
                >
                  <Link
                    to="/product/$slug"
                    params={{ slug: p.slug }}
                    className="w-20 h-24 sm:w-28 sm:h-32 bg-[#F5F5F2] rounded-xl overflow-hidden shrink-0"
                  >
                    <img src={p.img} alt={p.name} className="w-full h-full object-cover" />
                  </Link>

                  <div className="min-w-0 flex-1 flex flex-col justify-between gap-2">
                    <div className="flex flex-col sm:flex-row min-w-0 justify-between items-start gap-1 sm:gap-3">
                      <div className="min-w-0">
                        <Link
                          to="/product/$slug"
                          params={{ slug: p.slug }}
                          className="break-words font-display font-black uppercase text-sm sm:text-base text-[#111111] hover:text-neutral-600 transition-colors line-clamp-2"
                        >
                          {p.name}
                        </Link>
                        <p className="text-xs text-neutral-600 font-display font-bold uppercase tracking-wider mt-1">
                          Size {item.size} · {item.color}
                        </p>
                      </div>
                      <p className="font-display font-black whitespace-nowrap text-sm sm:text-base text-[#111111]">
                        {formatPrice(p.price * item.quantity)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-neutral-100">
                      <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-[#F5F5F2] text-xs">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${p.name}`}
                          onClick={() => cart.setQty(item.productId, item.size, item.color, item.quantity - 1)}
                          className="min-w-10 min-h-10 px-3 py-1.5 font-bold hover:bg-neutral-200 rounded-l-lg transition-colors cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-3 py-1.5 font-display font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${p.name}`}
                          onClick={() => cart.setQty(item.productId, item.size, item.color, item.quantity + 1)}
                          className="min-w-10 min-h-10 px-3 py-1.5 font-bold hover:bg-neutral-200 rounded-r-lg transition-colors cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => cart.remove(item.productId, item.size, item.color)}
                        className="min-h-11 px-2 text-xs font-display font-bold uppercase tracking-wider text-neutral-600 hover:text-red-600 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="rounded-2xl bg-[#F5F5F2] p-6 sm:p-8 border border-neutral-200/80 h-fit lg:sticky lg:top-24">
            <h2 className="text-xl font-display font-black uppercase tracking-tight mb-6 text-[#111111]">
              Order Summary
            </h2>
            <dl className="space-y-3.5 text-sm">
              {settingsError && <p className="text-xs text-red-600 font-bold" role="alert">{settingsError}</p>}
              {!storeSettings && !settingsError && (
                <p className="text-xs text-neutral-600 font-bold" role="status">Loading delivery charges...</p>
              )}
              <div className="flex justify-between text-neutral-600">
                <dt>Subtotal</dt>
                <dd className="font-display font-bold text-[#111111]">{formatPrice(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-neutral-600">
                <dt>Delivery</dt>
                <dd className="font-display font-bold text-[#111111]">
                  {delivery === 0 ? "Free" : formatPrice(delivery)}
                </dd>
              </div>
              {storeSettings && belowMinimumOrder && (
                <p className="text-xs text-red-600 font-bold">
                  Minimum order: {formatPrice(storeSettings.minimumOrderValue)}
                </p>
              )}
              <div className="flex justify-between text-neutral-600">
                <dt>Discount</dt>
                <dd>—</dd>
              </div>
              <div className="border-t border-neutral-200 pt-4 mt-4 flex justify-between text-base font-display font-black text-[#111111]">
                <dt>Total</dt>
                <dd className="text-lg">{formatPrice(total)}</dd>
              </div>
            </dl>

            <Link
              to="/checkout"
              aria-disabled={!storeSettings || Boolean(settingsError) || belowMinimumOrder}
              tabIndex={!storeSettings || Boolean(settingsError) || belowMinimumOrder ? -1 : undefined}
              onClick={(event) => {
                if (!storeSettings || settingsError || belowMinimumOrder) event.preventDefault();
              }}
              className={`block w-full text-center mt-6 bg-[#FFD000] text-[#111111] py-4 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-sm ${
                !storeSettings || Boolean(settingsError) || belowMinimumOrder ? "pointer-events-none opacity-50" : ""
              }`}
            >
              Proceed to Checkout
            </Link>
            <Link
              to="/new-arrivals"
              className="flex min-h-11 items-center justify-center w-full text-center mt-3 text-xs font-display font-bold uppercase tracking-wider text-neutral-600 hover:text-[#111111] transition-colors"
            >
              Continue Shopping
            </Link>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
