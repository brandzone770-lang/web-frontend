import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/store";
import {
  BarChart3,
  Boxes,
  LayoutDashboard,
  LogOut,
  Package,
  Percent,
  Settings,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";

export type AdminSection =
  | "products"
  | "inventory"
  | "orders"
  | "customers"
  | "promotions"
  | "analytics";

type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  lowStockThreshold?: number;
  sku?: string;
  categorySlug?: string;
  active?: boolean;
};

type Order = {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  user?: { name: string; email: string };
  items?: Array<{ productName: string; quantity: number }>;
};

type Customer = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  totalOrders: number;
  totalSpent: number;
  lastOrder?: { createdAt: string } | null;
};

type Coupon = {
  id: string;
  code: string;
  type: string;
  value: number;
  active: boolean;
  expiresAt?: string | null;
};

type Promotion = {
  id: string;
  name: string;
  type: string;
  value: number;
  active: boolean;
  startDate: string;
  endDate: string;
};

type Analytics = {
  summary: { revenue: number; orders: number; units: number; averageOrderValue: number };
  series: Array<{ date: string; revenue: number; orders: number; units: number }>;
};

const links = [
  ["/admin", "Dashboard", LayoutDashboard],
  ["/adminProducts", "Products", Package],
  ["/adminInventry", "Inventory", Boxes],
  ["/adminOrder", "Orders", ShoppingBag],
  ["/adminCustomer", "Customers", Users],
  ["/adminPromo", "Promotions", Percent],
  ["/adminAnalytics", "Analytics", BarChart3],
] as const;

const money = (value: number) => `LKR ${Math.round(value || 0).toLocaleString("en-US")}`;
const formatDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—";

function AdminLayout({
  section,
  children,
}: {
  section: AdminSection;
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate({ to: "/login", search: { redirect: `/admin${section}` } });
    } else if (user.role !== "ADMIN") {
      navigate({ to: "/" });
    }
  }, [navigate, section, user]);

  if (!user || user.role !== "ADMIN") return null;

  return (
    <div className="min-h-screen bg-[#f4f1e8] text-[#163b32]">
      <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col border-r border-[#d6d1c3] bg-[#eeeadf] px-6 py-7 md:flex">
        <div>
          <p className="font-display text-2xl tracking-tight">BRAND ZONE</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.28em] text-[#6b7c70]">Owner workspace</p>
        </div>
        <nav className="mt-12 space-y-1">
          {links.map(([to, label, Icon]) => (
            <Link
              key={label}
              to={to}
              className="flex items-center gap-3 border-l-2 border-transparent px-3 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#6b7c70] hover:border-[#c19b53] hover:bg-[#e3dece] hover:text-[#163b32]"
              activeProps={{ className: "border-[#c19b53] bg-[#e3dece] text-[#163b32]" }}
            >
              <Icon className="h-4 w-4" /> {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-1 border-t border-[#d6d1c3] pt-5">
          <Link to="/" className="flex items-center gap-3 px-3 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#6b7c70]">
            <Store className="h-4 w-4" /> View store
          </Link>
          <button onClick={() => { logout(); navigate({ to: "/" }); }} className="flex w-full items-center gap-3 px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.16em] text-[#6b7c70]">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </aside>
      <main className="min-h-screen md:pl-72">
        <header className="border-b border-[#d6d1c3] px-5 py-6 md:px-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a968c]">Admin workspace</p>
          <h1 className="mt-2 font-display text-3xl uppercase">{section}</h1>
        </header>
        <section className="px-5 py-8 md:px-10 md:py-10">{children}</section>
      </main>
    </div>
  );
}

function Table({ children }: { children: React.ReactNode }) {
  return <div className="overflow-x-auto border border-[#d6d1c3] bg-[#eeeadf]"><table className="w-full min-w-[680px] text-left text-sm">{children}</table></div>;
}

function State({ loading, error }: { loading: boolean; error: string }) {
  if (loading) return <div className="border border-[#d6d1c3] bg-[#eeeadf] p-8 text-sm uppercase tracking-widest text-[#6b7c70]">Loading workspace...</div>;
  if (error) return <div className="border border-red-300 bg-red-50 p-5 text-sm text-red-800">{error}</div>;
  return null;
}

export function AdminResourcePage({ section }: { section: AdminSection }) {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const endpoints: Record<AdminSection, string> = {
      products: "/api/admin/products?pageSize=100",
      inventory: "/api/admin/inventory",
      orders: "/api/admin/orders?pageSize=100",
      customers: "/api/admin/customers",
      promotions: "/api/admin/promotions",
      analytics: "/api/admin/analytics?days=30",
    };
    setLoading(true);
    setError("");
    void api.get(endpoints[section]).then(setData).catch((requestError) => {
      setError(requestError instanceof Error ? requestError.message : "Failed to load data");
    }).finally(() => setLoading(false));
  }, [section]);

  return (
    <AdminLayout section={section}>
      <State loading={loading} error={error} />
      {!loading && !error && section === "products" && <Products data={data as { products: Product[] }} />}
      {!loading && !error && section === "inventory" && <Inventory data={data as { products: Product[] }} />}
      {!loading && !error && section === "orders" && <Orders data={data as { orders: Order[] }} />}
      {!loading && !error && section === "customers" && <Customers data={data as { customers: Customer[] }} />}
      {!loading && !error && section === "promotions" && <Promotions data={data as { promotions: Promotion[] }} />}
      {!loading && !error && section === "analytics" && <AnalyticsView data={data as Analytics} />}
    </AdminLayout>
  );
}

function Products({ data }: { data: { products: Product[] } }) {
  return <Table><thead className="border-b border-[#c9c7bb] text-[10px] uppercase tracking-widest text-[#718077]"><tr><th className="p-4">Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th></tr></thead><tbody>{data.products.map((product) => <tr key={product.id} className="border-b border-[#dedacf]"><td className="p-4 font-bold">{product.name}<div className="text-xs font-normal text-[#718077]">{product.id}</div></td><td>{product.categorySlug || "—"}</td><td>{money(product.price)}</td><td>{product.stock}</td><td>{product.active === false ? "Inactive" : "Active"}</td></tr>)}</tbody></Table>;
}

function Inventory({ data }: { data: { products: Product[] } }) {
  const lowStock = useMemo(() => data.products.filter((product) => product.stock <= (product.lowStockThreshold ?? 5)), [data.products]);
  return <><div className="mb-6 grid gap-4 sm:grid-cols-3"><Metric label="Tracked products" value={String(data.products.length)} /><Metric label="Low stock" value={String(lowStock.length)} /><Metric label="Units on hand" value={String(data.products.reduce((sum, product) => sum + product.stock, 0))} /></div><Table><thead className="border-b border-[#c9c7bb] text-[10px] uppercase tracking-widest text-[#718077]"><tr><th className="p-4">Product</th><th>SKU</th><th>On hand</th><th>Threshold</th><th>State</th></tr></thead><tbody>{data.products.map((product) => <tr key={product.id} className="border-b border-[#dedacf]"><td className="p-4 font-bold">{product.name}</td><td>{product.sku || product.id}</td><td>{product.stock}</td><td>{product.lowStockThreshold ?? 5}</td><td className={product.stock <= (product.lowStockThreshold ?? 5) ? "font-bold text-[#a34e3f]" : ""}>{product.stock <= (product.lowStockThreshold ?? 5) ? "Reorder" : "Healthy"}</td></tr>)}</tbody></Table></>;
}

function Orders({ data }: { data: { orders: Order[] } }) {
  const [orders, setOrders] = useState(data.orders);
  const [updating, setUpdating] = useState("");
  const updateStatus = async (order: Order, status: string) => {
    setUpdating(order.id);
    try {
      const response = await api.put<{ order: Order }>(`/api/admin/orders/${order.id}/status`, { status });
      setOrders((current) => current.map((item) => item.id === order.id ? { ...item, ...response.order } : item));
    } finally {
      setUpdating("");
    }
  };
  return <Table><thead className="border-b border-[#c9c7bb] text-[10px] uppercase tracking-widest text-[#718077]"><tr><th className="p-4">Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id} className="border-b border-[#dedacf]"><td className="p-4 font-bold">{order.id.slice(0, 10)}</td><td>{order.user?.name || "Guest"}<div className="text-xs text-[#718077]">{order.user?.email}</div></td><td>{formatDate(order.createdAt)}</td><td>{money(order.total)}</td><td><select disabled={updating === order.id} value={order.status} onChange={(event) => void updateStatus(order, event.target.value)} className="border border-[#c9c7bb] bg-transparent px-2 py-1 text-xs uppercase"><option value={order.status}>{order.status}</option><option value="PROCESSING">PROCESSING</option><option value="SHIPPED">SHIPPED</option><option value="DELIVERED">DELIVERED</option><option value="CANCELED">CANCELED</option></select></td></tr>)}</tbody></Table>;
}

function Customers({ data }: { data: { customers: Customer[] } }) {
  return <Table><thead className="border-b border-[#c9c7bb] text-[10px] uppercase tracking-widest text-[#718077]"><tr><th className="p-4">Customer</th><th>Joined</th><th>Orders</th><th>Spent</th><th>Last order</th></tr></thead><tbody>{data.customers.map((customer) => <tr key={customer.id} className="border-b border-[#dedacf]"><td className="p-4 font-bold">{customer.name}<div className="text-xs font-normal text-[#718077]">{customer.email}</div></td><td>{formatDate(customer.createdAt)}</td><td>{customer.totalOrders}</td><td>{money(customer.totalSpent)}</td><td>{formatDate(customer.lastOrder?.createdAt)}</td></tr>)}</tbody></Table>;
}

function Promotions({ data }: { data: { promotions: Promotion[] } }) {
  return <Table><thead className="border-b border-[#c9c7bb] text-[10px] uppercase tracking-widest text-[#718077]"><tr><th className="p-4">Promotion</th><th>Type</th><th>Value</th><th>Dates</th><th>Status</th></tr></thead><tbody>{data.promotions.map((promotion) => <tr key={promotion.id} className="border-b border-[#dedacf]"><td className="p-4 font-bold">{promotion.name}</td><td>{promotion.type}</td><td>{promotion.value}</td><td>{formatDate(promotion.startDate)} — {formatDate(promotion.endDate)}</td><td>{promotion.active ? "Active" : "Inactive"}</td></tr>)}</tbody></Table>;
}

function AnalyticsView({ data }: { data: Analytics }) {
  const maxRevenue = Math.max(...data.series.map((item) => item.revenue), 1);
  return <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Metric label="Revenue" value={money(data.summary.revenue)} /><Metric label="Orders" value={String(data.summary.orders)} /><Metric label="Units" value={String(data.summary.units)} /><Metric label="Average order" value={money(data.summary.averageOrderValue)} /></div><div className="mt-6 border border-[#d6d1c3] bg-[#eeeadf] p-6"><h2 className="font-display text-xl uppercase">Revenue, last 30 days</h2><div className="mt-8 flex h-56 items-end gap-1 border-b border-[#c9c7bb]">{data.series.map((item) => <div key={item.date} title={`${item.date}: ${money(item.revenue)}`} className="flex-1 bg-[#487564] hover:bg-[#c19b53]" style={{ height: `${Math.max(4, (item.revenue / maxRevenue) * 100)}%` }} />)}</div></div></>;
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="border border-[#d6d1c3] bg-[#eeeadf] p-5"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718077]">{label}</p><p className="mt-4 font-display text-2xl">{value}</p></div>;
}
