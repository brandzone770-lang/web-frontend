import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { CheckCircle2, Mail, ArrowRight } from "lucide-react";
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
    meta: [{ title: "Order Confirmed — Brand Zone" }],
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
    ? new Date(new Date(order.createdAt).getTime() + 5 * 86400_000)
    : null;

  return (
    <PageShell>
      <div className="max-w-3xl mx-auto px-6 py-16 md:py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center mx-auto mb-6 shadow-sm">
          <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
        </div>

        <p className="text-xs font-display font-bold uppercase tracking-[0.25em] text-[#FFD000] mb-2 bg-[#111111] inline-block px-4 py-1 rounded-full">
          Order Successfully Dispatched
        </p>

        <h1 className="text-4xl md:text-6xl font-display font-black uppercase tracking-tight text-[#111111] mt-4">
          Thank You
        </h1>

        <p className="mt-3 text-neutral-600 font-sans max-w-md mx-auto">
          Your order has been recorded and is currently being processed by our Gonawala warehouse team.
        </p>

        {loading && (
          <p className="mt-10 text-xs font-display font-bold uppercase tracking-widest text-neutral-400 animate-pulse">
            Loading order details...
          </p>
        )}

        {!loading && error && (
          <div role="alert" className="mt-10 rounded-2xl bg-red-50 border border-red-200 p-6 text-left">
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => navigate({ to: "/account" })}
              className="mt-4 min-h-11 inline-flex items-center px-2 text-xs font-display font-bold uppercase tracking-wider underline text-[#111111] cursor-pointer"
            >
              Go to Account
            </button>
          </div>
        )}

        {!loading && !error && order && (
          <div className="mt-10 rounded-2xl bg-[#F5F5F2] border border-neutral-200/80 p-6 sm:p-8 text-left">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-6 border-b border-neutral-200">
              <div>
                <p className="text-[11px] font-display font-bold uppercase tracking-wider text-neutral-500">
                  Order Identifier
                </p>
                <p className="text-base font-display font-black text-[#111111] mt-1 break-all">#{order.id.slice(0, 8)}</p>
              </div>

              <div>
                <p className="text-[11px] font-display font-bold uppercase tracking-wider text-neutral-500">
                  Estimated Delivery
                </p>
                <p className="text-base font-display font-black text-[#111111] mt-1">
                  {estimatedDelivery?.toDateString()}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-display font-bold uppercase tracking-wider text-neutral-500">
                  Total Amount
                </p>
                <p className="text-base font-display font-black text-[#111111] mt-1">
                  {formatPrice(order.total)}
                </p>
              </div>
            </div>

            <div className="py-6 border-b border-neutral-200">
              <p className="text-xs font-display font-bold uppercase tracking-wider text-neutral-500 mb-4">
                Ordered Items
              </p>

              <ul className="space-y-3 text-sm font-display">
                {order.items.map((item) => (
                  <li
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex justify-between items-start gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#111111] uppercase break-words">
                        {item.productName}
                      </p>
                      <p className="text-xs text-neutral-600 font-normal mt-0.5">
                        Qty {item.quantity} · {item.size} / {item.color}
                      </p>
                    </div>

                    <span className="shrink-0 font-black whitespace-nowrap text-[#111111]">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 flex flex-wrap justify-between items-center gap-x-4 gap-y-2 text-xs font-display">
              <span className="text-neutral-600 uppercase tracking-wider">
                Payment: <strong className="text-[#111111]">{order.paymentMethod}</strong>
              </span>
              <span className="inline-block bg-[#FFD000] text-[#111111] font-black uppercase tracking-wider px-3 py-1 rounded-full text-xs">
                Status: {order.status}
              </span>
            </div>
          </div>
        )}

        <div className="mt-8 inline-flex items-center gap-2 bg-[#FFD000]/15 border border-[#FFD000] rounded-2xl sm:rounded-full px-5 py-2.5 text-xs font-display font-bold text-[#111111] text-left sm:text-center">
          <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Confirmation details sent to your registered contact.</span>
        </div>

        <div className="mt-10 flex flex-wrap gap-4 justify-center">
          <Link
            to="/account"
            className="w-full sm:w-auto text-center bg-[#FFD000] text-[#111111] px-8 py-4 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-sm"
          >
            View in Account
          </Link>

          <Link
            to="/"
            className="w-full sm:w-auto text-center bg-[#111111] text-white px-8 py-4 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-neutral-800 transition-all shadow-sm"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
