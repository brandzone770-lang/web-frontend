import { api } from "@/lib/api";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { useAuth } from "@/lib/store";
import { formatPrice } from "@/lib/catalog";
import { LogOut, Trash2, Plus } from "lucide-react";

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
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-brand-muted animate-pulse">
            Loading your account...
          </p>
        </div>
      </PageShell>
    );
  }

  if (!user) return null;

  const tabs = [
    ["profile", "Profile"], ["addresses", "Addresses"], ["payment", "Payment"], ["orders", "Orders"], ["settings", "Settings"],
  ] as const;

  return (
    <PageShell>
      <div className="max-w-6xl mx-auto px-6 md:px-8 py-12 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-muted mb-2">Welcome back</p>
            <h1 className="text-4xl md:text-5xl uppercase tracking-tighter">{user.name}</h1>
          </div>
          <button onClick={() => { logout(); navigate({ to: "/" }); }} className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest border border-brand-dark px-5 py-3 hover:bg-brand-dark hover:text-background">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
            {tabs.map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)} className={`text-left text-xs font-bold uppercase tracking-widest px-4 py-3 whitespace-nowrap ${tab === id ? "bg-brand-dark text-background" : "hover:bg-muted"}`}>{label}</button>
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

function ProfileForm({ user, onSave }: { user: { name: string; email: string }; onSave: (p: { name?: string; email?: string }) => Promise<void> | void }) {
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
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err?.message || "Failed to update profile",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <h2 className="text-2xl uppercase tracking-tighter mb-4">Profile Information</h2>
      <label className="block text-xs font-bold uppercase tracking-widest">Name
        <input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 w-full bg-background border border-brand-dark/20 px-4 py-3 font-normal normal-case" />
      </label>
      <label className="block text-xs font-bold uppercase tracking-widest">Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 w-full bg-background border border-brand-dark/20 px-4 py-3 font-normal normal-case" />
      </label>

      <div className="pt-4 border-t border-brand-dark/15 space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-widest">Change Password</h3>
        <label className="block text-xs font-bold uppercase tracking-widest">Current Password
          <input
            type="password"
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1 w-full bg-background border border-brand-dark/20 px-4 py-3 font-normal normal-case"
          />
        </label>
        <label className="block text-xs font-bold uppercase tracking-widest">New Password
          <input
            type="password"
            placeholder="Min 8 characters (leave blank to keep current)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 w-full bg-background border border-brand-dark/20 px-4 py-3 font-normal normal-case"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-brand-dark text-background px-8 py-3 text-xs font-bold uppercase tracking-widest hover:bg-brand-accent hover:text-brand-dark disabled:opacity-50"
      >
        {isSubmitting ? "Saving..." : "Save Changes"}
      </button>

      {statusMessage && (
        <p className={`text-sm font-medium ${statusMessage.type === "success" ? "text-green-700" : "text-red-600"}`}>
          {statusMessage.text}
        </p>
      )}
    </form>
  );
}

function Addresses({ addresses, onAdd, onRemove }: { addresses: any[]; onAdd: (a: any) => void; onRemove: (id: string) => void }) {
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ label: "Home", fullName: "", line1: "", line2: "", city: "", postalCode: "", country: "Sri Lanka", phone: "" });
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl uppercase tracking-tighter">Saved Addresses</h2>
        <button onClick={() => setShow((s) => !s)} className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest hover:text-brand-accent">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>
      {addresses.length === 0 && <p className="text-muted-foreground">No saved addresses.</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {addresses.map((a) => (
          <div key={a.id} className="border border-brand-dark/10 p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-muted">{a.label}</p>
            <p className="mt-2 font-bold">{a.fullName}</p>
            <p className="text-sm">{a.line1}{a.line2 ? `, ${a.line2}` : ""}</p>
            <p className="text-sm">{a.city}, {a.postalCode}</p>
            <p className="text-sm">{a.country} · {a.phone}</p>
            <button onClick={() => onRemove(a.id)} className="mt-3 text-xs font-bold uppercase tracking-widest text-red-700 hover:underline flex items-center gap-1">
              <Trash2 className="w-3 h-3" /> Remove
            </button>
          </div>
        ))}
      </div>
      {show && (
        <form onSubmit={(e) => { e.preventDefault(); onAdd(form); setShow(false); }} className="mt-6 border border-brand-dark/10 p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(["label", "fullName", "line1", "line2", "city", "postalCode", "phone"] as const).map((f) => (
            <input key={f} required={f !== "line2"} placeholder={f.replace(/([A-Z])/g, " $1")} value={(form as any)[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} className={`bg-background border border-brand-dark/20 px-3 py-3 text-sm ${f === "line1" || f === "line2" ? "sm:col-span-2" : ""}`} />
          ))}
          <button type="submit" className="sm:col-span-2 bg-brand-dark text-background px-6 py-3 text-xs font-bold uppercase tracking-widest">Save Address</button>
        </form>
      )}
    </div>
  );
}

function Payment({ methods, onAdd, onRemove }: { methods: any[]; onAdd: (p: any) => void; onRemove: (id: string) => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl uppercase tracking-tighter">Payment Methods</h2>
        <button onClick={() => onAdd({ brand: "Visa", last4: String(Math.floor(1000 + Math.random() * 8999)) })} className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest hover:text-brand-accent">
          <Plus className="w-4 h-4" /> Add Card
        </button>
      </div>
      {methods.length === 0 ? <p className="text-muted-foreground">No saved cards.</p> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {methods.map((m) => (
            <div key={m.id} className="border border-brand-dark/10 p-5 flex items-center justify-between">
              <div>
                <p className="font-bold">{m.brand}</p>
                <p className="text-sm text-muted-foreground">•••• {m.last4}</p>
              </div>
              <button onClick={() => onRemove(m.id)} className="text-xs font-bold uppercase tracking-widest text-red-700 hover:underline">Remove</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Orders({ orders }: { orders: any[] }) {
  const [localOrders, setLocalOrders] = useState(orders);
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
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load orders",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOrders();
  }, []);

  const cancelOrder = async (orderId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order?",
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);
      setError("");

      await api.put(`/api/orders/${orderId}/cancel`);

      await loadOrders();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to cancel order",
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div>
      <h2 className="text-2xl uppercase tracking-tighter mb-4">
        Order History
      </h2>

      {error && (
        <div className="mb-4 border border-red-700 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm uppercase tracking-widest">
          Loading orders...
        </p>
      ) : localOrders.length === 0 ? (
        <p className="text-muted-foreground">
          No orders yet.
        </p>
      ) : (
        <div className="space-y-4">
          {localOrders.map((o) => {
            const canCancel = o.status === "Processing";

            return (
              <div
                key={o.id}
                className="border border-brand-dark/10 p-5"
              >
                <div className="flex flex-wrap gap-4 justify-between items-baseline">
                  <div>
                    <p className="font-bold">{o.id}</p>

                    <p className="text-xs text-muted-foreground uppercase tracking-widest">
                      {new Date(o.date).toDateString()}
                    </p>
                  </div>

                  <span className="text-xs font-bold uppercase tracking-widest bg-brand-accent text-brand-dark px-3 py-1">
                    {o.status}
                  </span>

                  <p className="font-black">
                    {formatPrice(o.total)}
                  </p>
                </div>

                <ul className="mt-3 text-sm space-y-1">
                  {o.items.map((item: any, index: number) => (
                    <li key={index}>
                      {item.name} × {item.quantity} (
                      {item.size}/{item.color})
                    </li>
                  ))}
                </ul>

                <p className="mt-3 text-xs text-muted-foreground uppercase tracking-widest">
                  Est. Delivery:{" "}
                  {new Date(
                    o.estimatedDelivery,
                  ).toDateString()}
                </p>

                {canCancel && (
                  <button
                    type="button"
                    onClick={() => cancelOrder(o.id)}
                    disabled={cancellingId === o.id}
                    className="mt-4 border border-red-700 text-red-700 px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-red-700 hover:text-background disabled:opacity-50"
                  >
                    {cancellingId === o.id
                      ? "Cancelling..."
                      : "Cancel Order"}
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
    <div className="space-y-4">
      <h2 className="text-2xl uppercase tracking-tighter">Account Settings</h2>
      <p className="text-muted-foreground">Email preferences, notifications, and privacy controls.</p>
      <div className="space-y-2">
        {["Marketing emails", "Order updates", "New arrival alerts"].map((s) => (
          <label key={s} className="flex items-center gap-2"><input type="checkbox" defaultChecked /> {s}</label>
        ))}
      </div>
      <Link to="/wishlist" className="inline-block mt-4 text-xs font-bold uppercase tracking-widest underline">View Wishlist</Link>
    </div>
  );
}
