import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { useAuth, useCart } from "@/lib/store";
import { formatPrice } from "@/lib/catalog";
import { api } from "@/lib/api";
import { useStorefrontData } from "@/lib/storefront-state";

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
    if (cart.items.length === 0) {
      navigate({ to: "/cart" });
    }
  }, [cart.items.length, navigate]);

  const subtotal = cart.subtotal;
  const storeSettings = storefront?.settings ?? null;

  const deliveryFee = storeSettings?.deliveryFee ?? 0;
  const freeDeliveryThreshold = storeSettings?.freeDeliveryThreshold ?? Number.POSITIVE_INFINITY;
  const minimumOrderValue = storeSettings?.minimumOrderValue ?? Number.POSITIVE_INFINITY;
  const delivery = subtotal > freeDeliveryThreshold ? 0 : deliveryFee;
  const belowMinimumOrder = subtotal < minimumOrderValue;

  const total = useMemo(
    () => Number((subtotal + delivery - discount).toFixed(2)),
    [subtotal, delivery, discount],
  );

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
      setError(
        err instanceof Error ? err.message : "Invalid coupon",
      );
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

    let shipping = user.addresses.find(
      (address) => address.id === savedAddress,
    );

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
      setError(
        err instanceof Error
          ? err.message
          : "Failed to place order",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-12">
        <h1 className="text-4xl md:text-5xl uppercase tracking-tighter mb-10">
          Checkout
        </h1>

        {!user && (
          <div className="mb-8 p-4 bg-brand-accent/20 border border-brand-accent text-sm">
            <Link
              to="/login"
              search={{ redirect: "/checkout" }}
              className="font-bold underline"
            >
              Sign in
            </Link>{" "}
            to complete your checkout.
          </div>
        )}

        {error && (
          <div className="mb-8 p-4 border border-red-700 text-sm text-red-700">
            {error}
          </div>
        )}

        <form
          onSubmit={submit}
          className="grid grid-cols-1 lg:grid-cols-3 gap-10"
        >
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h2 className="text-xl uppercase tracking-tighter mb-4">
                Shipping Information
              </h2>

              {user && user.addresses.length > 0 && (
                <select
                  value={savedAddress}
                  onChange={(e) => setSavedAddress(e.target.value)}
                  className="w-full mb-4 bg-background border border-brand-dark/20 px-3 py-3 text-sm"
                >
                  <option value="">Use new address</option>

                  {user.addresses.map((address) => (
                    <option
                      key={address.id}
                      value={address.id}
                    >
                      {address.label} · {address.line1},{" "}
                      {address.city}
                    </option>
                  ))}
                </select>
              )}

              {!savedAddress && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(
                    [
                      "fullName",
                      "line1",
                      "line2",
                      "city",
                      "postalCode",
                      "phone",
                    ] as const
                  ).map((field) => (
                    <input
                      key={field}
                      required={field !== "line2"}
                      placeholder={
                        field === "line1"
                          ? "Address line 1"
                          : field === "line2"
                            ? "Address line 2 (optional)"
                            : field.replace(
                                /([A-Z])/g,
                                " $1",
                              )
                      }
                      value={form[field]}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          [field]: e.target.value,
                        })
                      }
                      className={`bg-background border border-brand-dark/20 px-3 py-3 text-sm focus:outline-none focus:border-brand-dark ${
                        field === "line1" ||
                        field === "line2"
                          ? "sm:col-span-2"
                          : ""
                      }`}
                    />
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="text-xl uppercase tracking-tighter mb-4">
                Payment
              </h2>

              <div className="space-y-2">
                {[{ id: "COD", label: "Cash on Delivery" }].map((option) => (
                  <label
                    key={option.id}
                    className={`flex items-center gap-3 p-4 border cursor-pointer ${
                      pay === option.id
                        ? "border-brand-dark bg-brand-dark/5"
                        : "border-brand-dark/20"
                    }`}
                  >
                    <input
                      type="radio"
                      name="pay"
                      checked={pay === option.id}
                      readOnly
                    />

                    <span className="text-sm font-bold uppercase tracking-widest">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">Online payment methods will be available when a payment provider is configured.</p>
            </section>

            <section>
              <h2 className="text-xl uppercase tracking-tighter mb-4">
                Coupon
              </h2>

              <div className="flex gap-2">
                <input
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  placeholder="Try EDIT10 or WELCOME500"
                  className="flex-1 bg-background border border-brand-dark/20 px-3 py-3 text-sm"
                />

                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={applyingCoupon}
                  className="bg-brand-dark text-background px-6 text-xs font-bold uppercase tracking-widest disabled:opacity-50"
                >
                  {applyingCoupon ? "Checking..." : "Apply"}
                </button>
              </div>

              {appliedCoupon && (
                <p className="mt-2 text-sm text-brand-muted">
                  {appliedCoupon} applied
                </p>
              )}
            </section>
          </div>

          <aside className="border border-brand-dark/10 p-6 h-fit lg:sticky lg:top-24">
            <h2 className="text-xl uppercase tracking-tighter mb-4">
              Order Summary
            </h2>

            <div className="space-y-2 mb-4 max-h-60 overflow-auto">
              {cart.items.map((item) => {
                const product = cart.products[item.productId];

                if (!product) return null;

                return (
                  <div
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex justify-between text-sm"
                  >
                    <span>
                      {product.name} × {item.quantity}
                    </span>

                    <span>
                      {formatPrice(
                        product.price * item.quantity,
                      )}
                    </span>
                  </div>
                );
              })}
            </div>

            <dl className="space-y-2 text-sm border-t border-brand-dark/15 pt-3">
              {belowMinimumOrder && storeSettings && (
                <p className="text-sm text-red-700">
                  The minimum order is {formatPrice(minimumOrderValue)}.
                </p>
              )}
              {storefrontError && <p className="text-sm text-red-700" role="alert">{storefrontError}</p>}
              {!storeSettings && !storefrontError && (
                <p className="text-sm text-muted-foreground" role="status">Loading current delivery charges...</p>
              )}
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>

              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd>
                  {delivery === 0
                    ? "Free"
                    : formatPrice(delivery)}
                </dd>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-brand-muted">
                  <dt>Discount</dt>
                  <dd>−{formatPrice(discount)}</dd>
                </div>
              )}

              <div className="border-t border-brand-dark/15 pt-3 flex justify-between text-lg font-bold">
                <dt>Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting || cart.items.length === 0 || !storeSettings || Boolean(storefrontError) || belowMinimumOrder}
              className="block w-full text-center mt-6 bg-brand-dark text-background px-6 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-accent hover:text-brand-dark disabled:opacity-50"
            >
              {submitting ? "Placing Order..." : "Place Order"}
            </button>
          </aside>
        </form>
      </div>
    </PageShell>
  );
}