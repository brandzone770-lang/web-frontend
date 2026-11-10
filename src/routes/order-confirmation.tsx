import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { CheckCircle2, Mail } from "lucide-react";
import { formatPrice } from "@/lib/catalog";
import { api } from "@/lib/api";

type BackendOrder = {
  id: string;
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  createdAt: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  items: {
    productId: string;
    productName: string;
    price: number;
    size: string;
    color: string;
    quantity: number;
  }[];
};

export const Route = createFileRoute("/order-confirmation")({
  validateSearch: (s: Record<string, unknown>) => ({
    id: (s.id as string) ?? "",
  }),
  head: () => ({
    meta: [{ title: "Order Confirmation — Brand Zone" }],
  }),
  component: ConfirmationPage,
});

function ConfirmationPage() {
  const { id } = Route.useSearch();
  const navigate = useNavigate();

  const [order, setOrder] = useState<BackendOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("Order ID is missing");
      setLoading(false);
      return;
    }

    let cancelled = false;

    const loadOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get<{
          order: BackendOrder;
        }>(`/api/orders/${id}`);

        if (!cancelled) {
          setOrder(response.order);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load order",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadOrder();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const estimatedDelivery = order
    ? new Date(
        new Date(order.createdAt).getTime() + 5 * 86400_000,
      )
    : null;

  return (
    <PageShell>
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <CheckCircle2 className="w-16 h-16 text-brand-muted mx-auto mb-4" />

        <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-muted mb-3">
          Order Placed
        </p>

        <h1 className="text-4xl md:text-6xl uppercase tracking-tighter">
          Thank you
        </h1>

        <p className="mt-4 text-muted-foreground">
          Your order has been received and is being prepared.
        </p>

        {loading && (
          <p className="mt-10 text-sm uppercase tracking-widest">
            Loading order...
          </p>
        )}

        {!loading && error && (
          <div className="mt-10 border border-red-700 p-6 text-left">
            <p className="text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => navigate({ to: "/account" })}
              className="mt-4 text-xs font-bold uppercase tracking-widest underline"
            >
              Go to Account
            </button>
          </div>
        )}

        {!loading && !error && order && (
          <div className="mt-10 border border-brand-dark/10 p-6 text-left">
            <div className="flex flex-wrap gap-6 justify-between mb-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  Order Number
                </p>
                <p className="text-xl font-bold">{order.id}</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  Estimated Delivery
                </p>
                <p className="text-xl font-bold">
                  {estimatedDelivery?.toDateString()}
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-muted-foreground">
                  Total
                </p>
                <p className="text-xl font-bold">
                  {formatPrice(order.total)}
                </p>
              </div>
            </div>

            <div className="border-t border-brand-dark/10 pt-4">
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
                Items
              </p>

              <ul className="space-y-1 text-sm">
                {order.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex justify-between gap-4"
                  >
                    <span className="min-w-0 break-words">
                      {item.productName} × {item.quantity}
                    </span>

                    <span className="shrink-0 whitespace-nowrap">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-brand-dark/10 mt-4 pt-4 text-sm">
              <div className="flex justify-between">
                <span>Payment</span>
                <span className="font-bold">
                  {order.paymentMethod}
                </span>
              </div>

              <div className="flex justify-between mt-2">
                <span>Status</span>
                <span className="font-bold">
                  {order.status}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 inline-flex items-center gap-2 bg-brand-accent/20 px-4 py-3 text-sm">
          <Mail className="w-4 h-4" />
          A confirmation email is on its way.
        </div>

        <div className="mt-10 flex flex-wrap gap-3 justify-center">
          <Link
            to="/account"
            className="bg-brand-dark text-background px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-brand-accent hover:text-brand-dark"
          >
            View Order in Account
          </Link>

          <Link
            to="/"
            className="border-2 border-brand-dark px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-brand-dark hover:text-background"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </PageShell>
  );
}