import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { takeCartFlowMessage } from "@/lib/pending-cart-item";
import { useAuth, useCart } from "@/lib/store";
import { formatPrice } from "@/lib/catalog";
import { api } from "@/lib/api";
import { useStorefrontData } from "@/lib/storefront-state";
import { calculateDeliveryFee } from "@/lib/delivery";
import { CheckCircle2, ShieldCheck, Tag } from "lucide-react";

type PaymentMethod = "COD";

type CouponResponse = {
  valid: boolean;
  coupon: {
    id: string;
    code: string;
    type: string;
    value: number;
  };
  discount: number;
  delivery: number;
  total: number;
};

type OrderResponse = {
  message: string;
  order: {
    id: string;
    total: number;
  };
  coupon: CouponResponse["coupon"] | null;
};

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Brand Zone" }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { user } = useAuth();
  const cart = useCart();
  const { data: storefront, error: storefrontError } = useStorefrontData();
  const navigate = useNavigate();

  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [pay] = useState<PaymentMethod>("COD");
  const [savedAddress, setSavedAddress] = useState("");
  const [error, setError] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cartNotice, setCartNotice] = useState("");

  const [form, setForm] = useState({
    fullName: user?.name ?? "",
    line1: "",
    line2: "",
    city: "",
    postalCode: "",
    country: "Sri Lanka",
    phone: "",
  });

  useEffect(() => {
    if (!user) return;

    setForm((current) => ({
      ...current,
      fullName: current.fullName || user.name,
    }));
  }, [user]);

  useEffect(() => {
    const message = takeCartFlowMessage();
    if (message) setCartNotice(message);
    void cart.refreshCatalog();
  }, [cart.refreshCatalog]);

  useEffect(() => {
    if (cart.isLoading) return;

    if (!user) {
      navigate({
        to: "/login",
        search: {
          redirect: "/checkout",
        },
      });
      return;
    }

    if (cart.items.length === 0) {
      navigate({ to: "/cart" });
    }
  }, [cart.isLoading, cart.items.length, navigate, user]);

  const subtotal = cart.subtotal;
  const storeSettings = storefront?.settings ?? null;

  const minimumOrderValue = storeSettings?.minimumOrderValue ?? Number.POSITIVE_INFINITY;
  const itemCount = cart.items.reduce((total, item) => total + item.quantity, 0);
  const unavailableItems = cart.items.filter((item) => !cart.products[item.productId]);
  const hasUnavailableItems = cart.catalogLoaded && unavailableItems.length > 0;
  const delivery = calculateDeliveryFee(subtotal, itemCount, storeSettings);
  const belowMinimumOrder = subtotal < minimumOrderValue;

  const total = useMemo(
    () => Number((subtotal + delivery - discount).toFixed(2)),
    [subtotal, delivery, discount],
  );

  if (cart.isLoading || !user) {
    return (
      <PageShell>
        <div className="max-w-6xl mx-auto px-6 py-24 text-center">
          <p className="text-xs font-display uppercase tracking-[0.2em] font-bold text-neutral-400 animate-pulse">
            Preparing your checkout...
          </p>
        </div>
      </PageShell>
    );
  }

  const applyCoupon = async () => {
    if (!coupon.trim()) {
      setDiscount(0);
      setAppliedCoupon("");
      setError("");
      return;
    }

    try {
      setApplyingCoupon(true);
      setError("");

      const response = await api.post<CouponResponse>(
        "/api/coupons/validate",
        {
          code: coupon,
          subtotal,
          itemCount,
        },
        {
          auth: false,
        },
      );

      setDiscount(response.discount);
      setAppliedCoupon(response.coupon.code);
    } catch (err) {
      setDiscount(0);
      setAppliedCoupon("");
      setError(err instanceof Error ? err.message : "Invalid coupon");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      navigate({
        to: "/login",
        search: {
          redirect: "/checkout",
        },
      });
      return;
    }

    setError("");

    let shipping = user.addresses.find((address) => address.id === savedAddress);

    if (!shipping) {
      shipping = {
        id: "new",
        label: "Shipping",
        ...form,
      };
    }

    try {
      setSubmitting(true);

      const response = await api.post<OrderResponse>("/api/orders", {
        fullName: shipping.fullName,
        phone: shipping.phone,
        address: shipping.line1,
        city: shipping.city,
        postalCode: shipping.postalCode,
        paymentMethod: pay,
        couponCode: appliedCoupon || undefined,
      });

      try {
        await cart.clear();
      } catch {
        // Backend transaction already cleared the database cart items
      }

      navigate({
        to: "/order-confirmation",
        search: {
          id: response.order.id,
        } as never,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-10 md:py-16">
        <div className="w-8 h-1 bg-[#FFD000] mb-3" />
        <h1 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tight text-[#111111] mb-10">
          Checkout
        </h1>

        {cartNotice && (
          <p role="status" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            {cartNotice}
          </p>
        )}

        {!user && (
          <div className="mb-8 p-4 bg-[#FFD000]/15 border border-[#FFD000] rounded-2xl flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="font-display font-bold text-neutral-800">
              Already have an account? Sign in for saved addresses and fast checkout.
            </span>
            <Link
              to="/login"
              search={{ redirect: "/checkout" }}
              className="min-h-11 inline-flex items-center justify-center bg-[#111111] text-white px-5 py-2 rounded-full text-xs font-display font-bold uppercase tracking-wider hover:bg-neutral-800 transition-colors"
            >
              Sign In
            </Link>
          </div>
        )}

        {error && (
          <div role="alert" className="mb-8 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {hasUnavailableItems && (
          <div className="mb-8 p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-950 flex flex-wrap items-center justify-between gap-3">
            <span>One or more items in your bag are no longer active on the store. Remove unavailable items before placing an order.</span>
            <button
              type="button"
              onClick={async () => {
                for (const item of unavailableItems) {
                  await cart.remove(item.productId, item.size, item.color);
                }
                setError("");
              }}
              className="min-h-11 px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-display font-bold uppercase tracking-wider cursor-pointer"
            >
              Remove Unavailable Items
            </button>
          </div>
        )}

        <form onSubmit={submit} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            {/* Shipping Information */}
            <section className="bg-[#F5F5F2] rounded-2xl p-6 sm:p-8 border border-neutral-200/80">
              <h2 className="text-xl font-display font-black uppercase tracking-tight mb-6 text-[#111111]">
                Shipping Information
              </h2>

              {user && user.addresses.length > 0 && (
                <select
                  aria-label="Saved shipping address"
                  value={savedAddress}
                  onChange={(e) => setSavedAddress(e.target.value)}
                  className="w-full mb-5 min-h-11 bg-white rounded-xl border border-neutral-200 px-4 py-3 text-sm font-display font-bold focus:outline-none focus:border-[#111111]"
                >
                  <option value="">Use new address</option>
                  {user.addresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      {address.label} · {address.line1}, {address.city}
                    </option>
                  ))}
                </select>
              )}

              {!savedAddress && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {(
                    [
                      { key: "fullName", label: "Full Name *", type: "text", autoComplete: "name", span: false },
                      { key: "line1", label: "Address Line 1 *", type: "text", autoComplete: "address-line1", span: true },
                      { key: "line2", label: "Address Line 2 (Optional)", type: "text", autoComplete: "address-line2", span: true },
                      { key: "city", label: "City *", type: "text", autoComplete: "address-level2", span: false },
                      { key: "postalCode", label: "Postal Code *", type: "text", autoComplete: "postal-code", span: false },
                      { key: "phone", label: "Phone Number *", type: "tel", autoComplete: "tel", span: false },
                    ] as const
                  ).map((field) => (
                    <input
                      key={field.key}
                      type={field.type}
                      autoComplete={field.autoComplete}
                      aria-label={field.label.replace(" *", "")}
                      required={field.key !== "line2"}
                      placeholder={field.label}
                      value={form[field.key]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [field.key]: e.target.value,
                        })
                      }
                      className={`bg-white rounded-xl border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-[#111111] ${
                        field.span ? "sm:col-span-2" : ""
                      }`}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Payment Method */}
            <section className="bg-[#F5F5F2] rounded-2xl p-6 sm:p-8 border border-neutral-200/80">
              <h2 className="text-xl font-display font-black uppercase tracking-tight mb-6 text-[#111111]">
                Payment Method
              </h2>

              <div className="space-y-3">
                {[{ id: "COD", label: "Cash on Delivery (Island-Wide)" }].map((option) => (
                  <label
                    key={option.id}
                    className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                      pay === option.id
                        ? "border-[#111111] bg-white shadow-xs"
                        : "border-neutral-200 bg-white/60"
                    }`}
                  >
                    <input
                      type="radio"
                      name="pay"
                      checked={pay === option.id}
                      readOnly
                      className="accent-[#111111] w-4 h-4"
                    />
                    <span className="text-sm font-display font-bold uppercase tracking-wider text-[#111111]">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
              <p className="mt-4 text-xs text-neutral-600 font-sans">
                Card and digital payments will be available once the online payment gateway is connected.
              </p>
            </section>

            {/* Coupon Code */}
            <section className="bg-[#F5F5F2] rounded-2xl p-6 sm:p-8 border border-neutral-200/80">
              <h2 className="text-xl font-display font-black uppercase tracking-tight mb-4 text-[#111111]">
                Promotions & Coupons
              </h2>

              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Tag aria-hidden="true" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input
                    aria-label="Coupon code"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                    placeholder="Enter coupon (e.g. WELCOME500)"
                    className="w-full min-h-11 bg-white rounded-xl border border-neutral-200 pl-10 pr-4 py-3 text-sm uppercase tracking-wider font-display font-bold focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={applyingCoupon}
                  className="min-h-11 bg-[#111111] text-white px-6 py-3 rounded-xl text-xs font-display font-bold uppercase tracking-wider hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {applyingCoupon ? "Checking..." : "Apply"}
                </button>
              </div>

              {appliedCoupon && (
                <div className="mt-3 flex items-center gap-2 text-xs font-display font-bold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Coupon {appliedCoupon} applied successfully!</span>
                </div>
              )}
            </section>
          </div>

          {/* Aside Order Summary */}
          <aside className="rounded-2xl bg-[#F5F5F2] p-6 sm:p-8 border border-neutral-200/80 h-fit lg:sticky lg:top-24">
            <h2 className="text-xl font-display font-black uppercase tracking-tight mb-6 text-[#111111]">
              Order Summary
            </h2>

            <div className="space-y-3 mb-6 max-h-60 overflow-auto pr-1">
              {cart.items.map((item) => {
                const product = cart.products[item.productId];
                if (!product) return null;
                return (
                  <div
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex justify-between items-start text-xs font-display"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="font-bold uppercase text-[#111111] line-clamp-1">{product.name}</p>
                      <p className="text-neutral-600 font-sans">
                        Qty: {item.quantity} · {item.size} / {item.color}
                      </p>
                    </div>
                    <span className="font-black whitespace-nowrap text-[#111111]">
                      {formatPrice(product.price * item.quantity)}
                    </span>
                  </div>
                );
              })}
            </div>

            <dl className="space-y-3 text-sm border-t border-neutral-200 pt-4">
              {belowMinimumOrder && storeSettings && (
                <p className="text-xs text-red-600 font-bold">
                  The minimum order is {formatPrice(minimumOrderValue)}.
                </p>
              )}
              {storefrontError && <p className="text-xs text-red-600 font-bold" role="alert">{storefrontError}</p>}
              {!storeSettings && !storefrontError && (
                <p className="text-xs text-neutral-500 font-bold" role="status">Loading current delivery charges...</p>
              )}
              <div className="flex justify-between text-neutral-600">
                <dt>Subtotal</dt>
                <dd className="font-display font-bold text-[#111111]">{formatPrice(subtotal)}</dd>
              </div>

              <div className="flex justify-between text-neutral-600">
                <dt>Delivery</dt>
                <dd className="font-display font-bold text-[#111111]">
                  {delivery === 0 ? "Free" : formatPrice(delivery)}
                </dd>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-display font-bold">
                  <dt>Discount ({appliedCoupon})</dt>
                  <dd>−{formatPrice(discount)}</dd>
                </div>
              )}

              <div className="border-t border-neutral-200 pt-4 flex justify-between text-base font-display font-black text-[#111111]">
                <dt>Total</dt>
                <dd className="text-lg">{formatPrice(total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting || cart.items.length === 0 || hasUnavailableItems || !storeSettings || Boolean(storefrontError) || belowMinimumOrder}
              className="w-full mt-6 bg-[#FFD000] text-[#111111] py-4 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all duration-200 shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Placing Order..." : "Confirm & Place Order"}
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-display font-bold uppercase tracking-wider text-neutral-600">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Secure Cash On Delivery Checkout</span>
            </div>
          </aside>
        </form>
      </div>
    </PageShell>
  );
}
