import { api } from "@/lib/api";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { useAuth, type Address, type Order, type PaymentMethod } from "@/lib/store";
import { formatPrice } from "@/lib/catalog";
import { LogOut, Trash2, Plus, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "My Account — Brand Zone" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { user, loading, logout, updateProfile, addAddress, removeAddress, addPaymentMethod, removePaymentMethod } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"profile" | "addresses" | "payment" | "orders" | "settings">("profile");

  useEffect(() => {
    if (!loading && !user && typeof window !== "undefined") {
      navigate({
        to: "/login",
        search: {
          redirect: "/account",
        },
      });
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <PageShell>
        <div className="max-w-6xl mx-auto px-6 py-24 text-center">
          <p className="text-xs font-display uppercase tracking-[0.2em] font-bold text-neutral-400 animate-pulse">
            Loading your account...
          </p>
        </div>
      </PageShell>
    );
  }

  if (!user) return null;

  const tabs = [
    ["profile", "Profile"],
    ["addresses", "Addresses"],
    ["payment", "Payment"],
    ["orders", "Orders"],
    ["settings", "Settings"],
  ] as const;

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-10 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10 pb-4 border-b border-neutral-200">
          <div className="min-w-0">
            <div className="w-8 h-1 bg-[#FFD000] mb-3" />
            <p className="text-xs font-display font-bold uppercase tracking-[0.25em] text-neutral-600 mb-1">
              Member Profile
            </p>
            <h1 className="text-3xl md:text-5xl font-display font-black uppercase tracking-tight text-[#111111] break-words">
              {user.name}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate({ to: "/" });
            }}
            className="flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider rounded-full border border-neutral-300 px-5 min-h-11 hover:border-[#111111] hover:bg-[#111111] hover:text-white transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" /> Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <nav
            role="tablist"
            aria-label="Account sections"
            className="flex flex-wrap md:flex-col gap-2 pb-2 md:pb-0"
          >
            {tabs.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`text-left text-xs font-display font-bold uppercase tracking-wider px-5 min-h-11 rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                  tab === id
                    ? "bg-[#111111] text-white shadow-xs"
                    : "bg-[#F5F5F2] text-[#111111] hover:bg-neutral-200"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="md:col-span-3">
            {tab === "profile" && <ProfileForm user={user} onSave={updateProfile} />}
            {tab === "addresses" && (
              <Addresses
                addresses={user.addresses}
                onAdd={addAddress}
                onRemove={removeAddress}
              />
            )}
            {tab === "payment" && (
              <Payment methods={user.paymentMethods} onAdd={addPaymentMethod} onRemove={removePaymentMethod} />
            )}
            {tab === "orders" && <Orders orders={user.orders} />}
            {tab === "settings" && <Settings />}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

function ProfileForm({
  user,
  onSave,
}: {
  user: { name: string; email: string };
  onSave: (p: { name?: string; email?: string }) => Promise<void> | void;
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setIsSubmitting(true);

    try {
      const nameChanged = name.trim() !== user.name;
      const emailChanged = email.trim() !== user.email;
      if (nameChanged || emailChanged) {
        await onSave({ name: name.trim(), email: email.trim() });
      }

      if (currentPassword || newPassword) {
        if (!currentPassword) {
          throw new Error("Current password is required to change password");
        }
        if (!newPassword || newPassword.length < 8) {
          throw new Error("New password must be at least 8 characters");
        }
        await api.put<{ message: string }>("/api/users/change-password", {
          currentPassword,
          newPassword,
        });
        setCurrentPassword("");
        setNewPassword("");
        setStatusMessage({
          type: "success",
          text: nameChanged || emailChanged
            ? "Profile and password updated successfully!"
            : "Password changed successfully!",
        });
      } else {
        setStatusMessage({
          type: "success",
          text: "Profile updated successfully!",
        });
      }
    } catch (err: unknown) {
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update profile",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-md bg-[#F5F5F2] rounded-2xl p-6 sm:p-8 border border-neutral-200/80">
      <h2 className="text-xl font-display font-black uppercase tracking-tight text-[#111111]">
        Profile Information
      </h2>
      <label className="block text-xs font-display font-bold uppercase tracking-widest text-neutral-600">
        Full Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoComplete="name"
          className="mt-1.5 w-full bg-white rounded-xl border border-neutral-200 px-4 py-3 font-normal normal-case text-sm focus:outline-none focus:border-[#111111]"
        />
      </label>
      <label className="block text-xs font-display font-bold uppercase tracking-widest text-neutral-600">
        Email Address
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          className="mt-1.5 w-full bg-white rounded-xl border border-neutral-200 px-4 py-3 font-normal normal-case text-sm focus:outline-none focus:border-[#111111]"
        />
      </label>

      <div className="pt-4 border-t border-neutral-200 space-y-4">
        <h3 className="text-xs font-display font-black uppercase tracking-wider text-[#111111]">
          Change Password
        </h3>
        <label className="block text-xs font-display font-bold uppercase tracking-widest text-neutral-600">
          Current Password
          <input
            type="password"
            placeholder="Enter current password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1.5 w-full bg-white rounded-xl border border-neutral-200 px-4 py-3 font-normal normal-case text-sm focus:outline-none focus:border-[#111111]"
          />
        </label>
        <label className="block text-xs font-display font-bold uppercase tracking-widest text-neutral-600">
          New Password
          <input
            type="password"
            placeholder="Min 8 characters (leave blank to keep current)"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1.5 w-full bg-white rounded-xl border border-neutral-200 px-4 py-3 font-normal normal-case text-sm focus:outline-none focus:border-[#111111]"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="min-h-11 bg-[#FFD000] text-[#111111] px-8 py-3.5 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all shadow-sm cursor-pointer disabled:opacity-50"
      >
        {isSubmitting ? "Saving..." : "Save Changes"}
      </button>

      {statusMessage && (
        <div
          role={statusMessage.type === "error" ? "alert" : "status"}
          className={`p-3 rounded-xl text-xs font-display font-bold ${statusMessage.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"}`}
        >
          {statusMessage.text}
        </div>
      )}
    </form>
  );
}

function Addresses({
  addresses,
  onAdd,
  onRemove,
}: {
  addresses: Address[];
  onAdd: (a: Omit<Address, "id">) => Promise<void> | void;
  onRemove: (id: string) => Promise<void> | void;
}) {
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ label: "Home", fullName: "", line1: "", line2: "", city: "", postalCode: "", country: "Sri Lanka", phone: "" });
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-display font-black uppercase tracking-tight text-[#111111]">
          Saved Addresses
        </h2>
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider bg-[#FFD000] text-[#111111] px-5 min-h-11 rounded-full hover:bg-black hover:text-white transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add Address
        </button>
      </div>
      {addresses.length === 0 && (
        <p className="text-neutral-600 text-sm bg-[#F5F5F2] rounded-2xl p-6">No saved addresses yet.</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.map((a) => (
          <div key={a.id} className="rounded-2xl bg-[#F5F5F2] border border-neutral-200/80 p-5">
            <span className="text-[10px] font-display font-black uppercase tracking-wider bg-[#FFD000] text-[#111111] px-2.5 py-0.5 rounded-md">
              {a.label}
            </span>
            <p className="mt-3 font-display font-bold text-sm text-[#111111]">{a.fullName}</p>
            <p className="text-xs text-neutral-600 mt-1">{a.line1}{a.line2 ? `, ${a.line2}` : ""}</p>
            <p className="text-xs text-neutral-600">{a.city}, {a.postalCode}</p>
            <p className="text-xs text-neutral-600 mt-1">{a.country} · {a.phone}</p>
            <button
              type="button"
              onClick={() => onRemove(a.id)}
              className="mt-3 min-h-11 text-xs font-display font-bold uppercase tracking-wider text-red-700 hover:text-red-900 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Remove
            </button>
          </div>
        ))}
      </div>
      {show && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAdd(form);
            setShow(false);
          }}
          className="mt-6 rounded-2xl bg-[#F5F5F2] border border-neutral-200/80 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {([
            { key: "label", label: "Address Label", placeholder: "Home or Office", autoComplete: "off" },
            { key: "fullName", label: "Full Name", placeholder: "Recipient Full Name", autoComplete: "name" },
            { key: "line1", label: "Address Line 1", placeholder: "Street address, house no.", autoComplete: "address-line1" },
            { key: "line2", label: "Address Line 2 (Optional)", placeholder: "Apartment, suite, landmark", autoComplete: "address-line2" },
            { key: "city", label: "City", placeholder: "City", autoComplete: "address-level2" },
            { key: "postalCode", label: "Postal Code", placeholder: "Postal Code", autoComplete: "postal-code" },
            { key: "phone", label: "Phone Number", placeholder: "07X XXX XXXX", autoComplete: "tel" },
          ] as const).map((field) => (
            <label
              key={field.key}
              className={`block text-xs font-display font-bold uppercase tracking-widest text-neutral-600 ${
                field.key === "line1" || field.key === "line2" ? "sm:col-span-2" : ""
              }`}
            >
              {field.label}
              <input
                type={field.key === "phone" ? "tel" : "text"}
                required={field.key !== "line2"}
                autoComplete={field.autoComplete}
                placeholder={field.placeholder}
                value={form[field.key]}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                className="mt-1.5 w-full bg-white rounded-xl border border-neutral-200 px-4 py-3 text-sm font-normal normal-case text-[#111111] focus:outline-none focus:border-[#111111]"
              />
            </label>
          ))}
          <button
            type="submit"
            className="sm:col-span-2 min-h-11 bg-[#111111] text-white py-3 rounded-full text-xs font-display font-black uppercase tracking-wider hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Save Address
          </button>
        </form>
      )}
    </div>
  );
}

function Payment({
  methods,
  onAdd,
  onRemove,
}: {
  methods: PaymentMethod[];
  onAdd: (p: Omit<PaymentMethod, "id">) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-xl font-display font-black uppercase tracking-tight text-[#111111]">
          Payment Methods
        </h2>
        <button
          type="button"
          onClick={() => onAdd({ brand: "Visa", last4: String(Math.floor(1000 + Math.random() * 8999)) })}
          className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider bg-[#FFD000] text-[#111111] px-5 min-h-11 rounded-full hover:bg-black hover:text-white transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Add Card
        </button>
      </div>
      {methods.length === 0 ? (
        <p className="text-neutral-600 text-sm bg-[#F5F5F2] rounded-2xl p-6">No saved cards.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {methods.map((m) => (
            <div key={m.id} className="rounded-2xl bg-[#F5F5F2] border border-neutral-200/80 p-5 flex items-center justify-between gap-3">
              <div>
                <p className="font-display font-bold text-sm text-[#111111]">{m.brand}</p>
                <p className="text-xs text-neutral-600 mt-0.5">•••• {m.last4}</p>
              </div>
              <button
                type="button"
                onClick={() => onRemove(m.id)}
                className="min-h-11 px-2 text-xs font-display font-bold uppercase tracking-wider text-red-700 hover:text-red-900 cursor-pointer"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

type DisplayOrder = Omit<Order, "shipping" | "status"> & { status: string };

function Orders({ orders }: { orders: Order[] }) {
  const [localOrders, setLocalOrders] = useState<DisplayOrder[]>(orders);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<{
        orders: Array<{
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
          items: Array<{
            productId: string;
            productName: string;
            price: number;
            quantity: number;
            size: string;
            color: string;
          }>;
        }>;
      }>("/api/orders");

      setLocalOrders(
        response.orders.map((order) => ({
          id: order.id,
          date: order.createdAt,
          status:
            order.status === "CANCELED"
              ? "Canceled"
              : order.status === "SHIPPED"
                ? "Shipped"
                : order.status === "DELIVERED"
                  ? "Delivered"
                  : "Processing",
          total: order.total,
          items: order.items.map((item) => ({
            productId: item.productId,
            name: item.productName,
            price: item.price,
            quantity: item.quantity,
            size: item.size,
            color: item.color,
          })),
          estimatedDelivery: new Date(
            new Date(order.createdAt).getTime() + 5 * 86400_000,
          ).toISOString(),
        })),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const cancelOrder = async (orderId: string) => {
    const confirmed = window.confirm("Are you sure you want to cancel this order?");
    if (!confirmed) return;

    try {
      setCancellingId(orderId);
      setError("");
      await api.put(`/api/orders/${orderId}/cancel`);
      await loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel order");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-display font-black uppercase tracking-tight text-[#111111] mb-6">
        Order History
      </h2>

      {error && (
        <div role="alert" className="mb-4 rounded-xl bg-red-50 border border-red-200 p-4 text-xs text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-xs font-display font-bold uppercase tracking-widest text-neutral-600 animate-pulse">
          Loading orders...
        </p>
      ) : localOrders.length === 0 ? (
        <p className="text-neutral-600 text-sm bg-[#F5F5F2] rounded-2xl p-6">
          No orders yet.
        </p>
      ) : (
        <div className="space-y-4">
          {localOrders.map((o) => {
            const canCancel = o.status === "Processing";

            return (
              <div key={o.id} className="rounded-2xl bg-[#F5F5F2] border border-neutral-200/80 p-5 sm:p-6">
                <div className="flex flex-wrap gap-4 justify-between items-baseline pb-3 border-b border-neutral-200">
                  <div>
                    <p className="font-display font-black text-sm text-[#111111]">Order #{o.id.slice(0, 8)}</p>
                    <p className="text-[11px] text-neutral-600 font-sans mt-0.5">
                      {new Date(o.date).toDateString()}
                    </p>
                  </div>

                  <span className="text-[10px] font-display font-black uppercase tracking-wider bg-[#FFD000] text-[#111111] px-3 py-1 rounded-full">
                    {o.status}
                  </span>

                  <p className="font-display font-black text-base text-[#111111]">
                    {formatPrice(o.total)}
                  </p>
                </div>

                <ul className="mt-3 text-xs space-y-1.5 font-sans">
                  {o.items.map((item, index: number) => (
                    <li key={index} className="text-neutral-700">
                      <span className="font-bold text-[#111111]">{item.name}</span> × {item.quantity} ({item.size}/{item.color})
                    </li>
                  ))}
                </ul>

                <p className="mt-3 text-[11px] text-neutral-600 font-display font-bold uppercase tracking-wider">
                  Est. Delivery: {new Date(o.estimatedDelivery).toDateString()}
                </p>

                {canCancel && (
                  <button
                    type="button"
                    onClick={() => cancelOrder(o.id)}
                    disabled={cancellingId === o.id}
                    className="mt-4 rounded-full border border-red-300 text-red-700 px-5 min-h-11 text-xs font-display font-bold uppercase tracking-wider hover:bg-red-600 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {cancellingId === o.id ? "Cancelling..." : "Cancel Order"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Settings() {
  return (
    <div className="space-y-5 bg-[#F5F5F2] rounded-2xl p-6 sm:p-8 border border-neutral-200/80">
      <h2 className="text-xl font-display font-black uppercase tracking-tight text-[#111111]">
        Account Preferences
      </h2>
      <p className="text-neutral-600 text-xs">Manage notification channels and communications from Brand Zone.</p>
      <div className="space-y-2">
        {["Marketing announcements & seasonal drops", "Order status & dispatch SMS alerts", "New arrival priority alerts"].map((s) => (
          <label key={s} className="flex items-center gap-3 min-h-11 text-xs font-display font-bold uppercase tracking-wider text-[#111111] cursor-pointer">
            <input type="checkbox" defaultChecked className="accent-[#111111] w-5 h-5 rounded" />
            {s}
          </label>
        ))}
      </div>
      <div className="pt-4 border-t border-neutral-200">
        <Link to="/wishlist" className="inline-flex items-center min-h-11 text-xs font-display font-bold uppercase tracking-widest text-[#111111] hover:text-neutral-600 underline transition-colors">
          View Saved Wishlist →
        </Link>
      </div>
    </div>
  );
}
