import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/store";
import { formatPrice } from "@/lib/catalog";
import { useStorefrontData } from "@/lib/storefront-state";
import {
  BarChart3,
  Boxes,
  ChevronRight,
  CircleDollarSign,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Percent,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Users,
  X,
} from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Dashboard — Brand Zone" }] }),
  component: AdminDashboard,
});

type Overview = {
  metrics: {
    revenueToday: number;
    revenueMonth: number;
    ordersToday: number;
    pendingOrders: number;
    customers: number;
    products: number;
    lowStockProducts: number;
    activeCoupons: number;
  };
  recentOrders: Array<{ id: string; total: number; status: string; createdAt: string; user?: { name: string; email: string } }>;
  recentCustomers: Array<{ id: string; name: string; email: string; createdAt: string }>;
  lowStockProducts: Array<{ id: string; name: string; stock: number; lowStockThreshold: number }>;
  bestSelling: Array<{ productId: string; productName: string; _sum: { quantity: number | null } }>;
};

type Analytics = {
  summary: { revenue: number; orders: number; units: number; averageOrderValue: number };
  series: Array<{ date: string; revenue: number; orders: number; units: number }>;
};

const navItems = [
  ["Dashboard", "/admin", LayoutDashboard],
  ["Products", "/adminProducts", Package],
  ["Inventory", "/adminInventry", Boxes],
  ["Orders", "/adminOrder", ShoppingBag],
  ["Customers", "/adminCustomer", Users],
  ["Promotions", "/adminPromo", Percent],
  ["Analytics", "/adminAnalytics", BarChart3],
  ["Settings", "/adminSettings", Settings],
] as const;

const money = (value: number, currency?: string) => formatPrice(Math.round(value), currency);
const date = (value: string) => {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
  } catch {
    return value;
  }
};

function AdminDashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const { data: storefront } = useStorefrontData();
  const navigate = useNavigate();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      navigate({ to: "/login", search: { redirect: "/admin" } });
      return;
    }
    if (user.role !== "ADMIN") {
      navigate({ to: "/" });
      return;
    }

    const load = async () => {
      try {
        const [overviewResponse, analyticsResponse] = await Promise.all([
          api.get<Overview>("/api/admin/overview"),
          api.get<Analytics>("/api/admin/analytics?days=30"),
        ]);
        setOverview(overviewResponse);
        setAnalytics(analyticsResponse);
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [navigate, user, authLoading]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f4f1e8] text-[#163b32] flex items-center justify-center">
        <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#6b7c70] animate-pulse">
          Verifying credentials...
        </p>
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") return null;

  const signOut = () => {
    logout();
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen bg-[#f4f1e8] text-[#163b32]">
      {mobileOpen && <button aria-label="Close menu" className="fixed inset-0 z-30 bg-[#163b32]/30 md:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-[#d6d1c3] bg-[#eeeadf] px-6 py-7 transition-transform md:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="font-display text-2xl tracking-tight">BRAND ZONE</p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.28em] text-[#6b7c70]">Owner workspace</p>
          </div>
          <button className="md:hidden" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button>
        </div>
        <nav className="mt-12 space-y-1">
          {navItems.map(([label, path, Icon]) => (
            <button key={label} onClick={() => { setActiveSection(label); setMobileOpen(false); void navigate({ to: path }); }} className={`flex w-full items-center gap-3 border-l-2 px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.16em] transition-colors ${activeSection === label ? "border-[#c19b53] bg-[#e3dece] text-[#163b32]" : "border-transparent text-[#6b7c70] hover:bg-[#e3dece] hover:text-[#163b32]"}`}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-1 border-t border-[#d6d1c3] pt-5">
          <Link to="/" className="flex items-center gap-3 px-3 py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#6b7c70] hover:text-[#163b32]"><Store className="h-4 w-4" /> View store</Link>
          <button onClick={signOut} className="flex w-full items-center gap-3 px-3 py-3 text-left text-xs font-bold uppercase tracking-[0.16em] text-[#6b7c70] hover:text-red-800"><LogOut className="h-4 w-4" /> Logout</button>
        </div>
      </aside>

      <main className="min-h-screen md:pl-72">
        <header className="flex items-center justify-between border-b border-[#d6d1c3] bg-[#f4f1e8]/90 px-5 py-5 backdrop-blur md:px-10">
          <div className="flex items-center gap-4"><button className="md:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu className="h-5 w-5" /></button><div><p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8a968c]">Admin / {activeSection}</p><h1 className="mt-1 font-display text-2xl uppercase md:text-3xl">{activeSection}</h1></div></div>
          <div className="hidden items-center gap-5 md:flex"><div className="flex items-center gap-2 border-b border-[#aeb7ac] px-2 py-2"><Search className="h-4 w-4 text-[#8a968c]" /><input aria-label="Search" placeholder="Search workspace" className="w-44 bg-transparent text-sm outline-none placeholder:text-[#8a968c]" /></div><span className="text-sm font-bold">{user.name}</span><button onClick={() => navigate({ to: "/" })} className="border border-[#163b32] px-4 py-2 text-[10px] font-bold uppercase tracking-widest hover:bg-[#163b32] hover:text-[#f4f1e8]">View store</button></div>
        </header>

        <section className="px-5 py-8 md:px-10 md:py-10">
          {loading && <div className="border border-[#d6d1c3] bg-[#eeeadf] p-10 text-sm uppercase tracking-widest text-[#6b7c70]">Loading workspace...</div>}
          {error && <div className="border border-red-300 bg-red-50 p-5 text-sm text-red-800">{error}</div>}
          {!loading && !error && overview && <DashboardContent overview={overview} analytics={analytics} currency={storefront?.settings?.currency} />}
        </section>
      </main>
    </div>
  );
}

function DashboardContent({ overview, analytics, currency }: { overview: Overview; analytics: Analytics | null; currency?: string }) {
  const cards = [
    ["Revenue today", money(overview.metrics.revenueToday, currency), CircleDollarSign],
    ["Revenue this month", money(overview.metrics.revenueMonth, currency), BarChart3],
    ["Orders today", String(overview.metrics.ordersToday), ShoppingBag],
    ["Pending orders", String(overview.metrics.pendingOrders), Package],
    ["Customers", String(overview.metrics.customers), Users],
    ["Products", String(overview.metrics.products), Boxes],
    ["Low stock", String(overview.metrics.lowStockProducts), Store],
    ["Active coupons", String(overview.metrics.activeCoupons), Percent],
  ] as const;
  const maxRevenue = Math.max(...(analytics?.series.map((item) => item.revenue) || [1]), 1);

  return <>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([label, value, Icon]) => <div key={label} className="border border-[#d6d1c3] bg-[#eeeadf] p-5"><div className="flex items-start justify-between"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#718077]">{label}</p><Icon className="h-4 w-4 text-[#c19b53]" /></div><p className="mt-5 font-display text-2xl">{value}</p></div>)}
    </div>

    <div className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
      <div className="border border-[#d6d1c3] bg-[#eeeadf] p-6"><div className="flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#718077]">Performance</p><h2 className="mt-2 font-display text-xl uppercase">Revenue, last 30 days</h2></div><span className="text-xs text-[#718077]">{money(analytics?.summary.revenue || 0, currency)}</span></div><div className="mt-8 flex h-48 items-end gap-1 border-b border-[#c9c7bb]">{analytics?.series.map((item) => <div key={item.date} title={`${item.date}: ${money(item.revenue, currency)}`} className="group relative flex-1 bg-[#487564] transition-colors hover:bg-[#c19b53]" style={{ height: `${Math.max(4, (item.revenue / maxRevenue) * 100)}%` }} />)}</div><div className="mt-4 flex justify-between text-[10px] uppercase tracking-widest text-[#8a968c]"><span>{analytics?.series[0]?.date || ""}</span><span>{analytics?.series.at(-1)?.date || ""}</span></div></div>
      <div className="border border-[#d6d1c3] bg-[#eeeadf] p-6"><div className="flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#718077]">Attention</p><h2 className="mt-2 font-display text-xl uppercase">Low stock</h2></div><ChevronRight className="h-5 w-5" /></div><div className="mt-6 space-y-4">{overview.lowStockProducts.length === 0 && <p className="text-sm text-[#718077]">Inventory is healthy.</p>}{overview.lowStockProducts.map((product) => <div key={product.id} className="flex items-center justify-between border-b border-[#d6d1c3] pb-3"><div><p className="font-bold">{product.name}</p><p className="text-xs text-[#718077]">{product.id}</p></div><span className="text-sm font-bold text-[#a34e3f]">{product.stock} left</span></div>)}</div></div>
    </div>

    <div className="mt-8 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
      <div className="border border-[#d6d1c3] bg-[#eeeadf] p-6"><div className="flex items-center justify-between"><h2 className="font-display text-xl uppercase">Recent orders</h2><span className="text-xs uppercase tracking-widest text-[#718077]">Live from PostgreSQL</span></div><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="border-b border-[#c9c7bb] text-[10px] uppercase tracking-widest text-[#718077]"><tr><th className="pb-3">Order</th><th className="pb-3">Customer</th><th className="pb-3">Date</th><th className="pb-3">Total</th><th className="pb-3">Status</th></tr></thead><tbody>{overview.recentOrders.map((order) => <tr key={order.id} className="border-b border-[#dedacf]"><td className="py-4 font-bold">{order.id.slice(0, 8)}</td><td className="py-4">{order.user?.name || "Guest"}</td><td className="py-4 text-[#718077]">{date(order.createdAt)}</td><td className="py-4 font-bold">{money(order.total, currency)}</td><td className="py-4"><span className="border border-[#b7c6b9] px-2 py-1 text-[10px] font-bold uppercase tracking-widest">{order.status}</span></td></tr>)}</tbody></table></div></div>
      <div className="border border-[#d6d1c3] bg-[#eeeadf] p-6"><h2 className="font-display text-xl uppercase">Best sellers</h2><div className="mt-5 space-y-4">{overview.bestSelling.map((product, index) => <div key={product.productId} className="flex items-center gap-4"><span className="font-display text-lg text-[#c19b53]">0{index + 1}</span><div className="flex-1"><p className="font-bold">{product.productName}</p><p className="text-xs text-[#718077]">{product._sum.quantity || 0} units sold</p></div></div>)}</div></div>
    </div>

    <div className="mt-8 border border-[#d6d1c3] bg-[#eeeadf] p-6"><h2 className="font-display text-xl uppercase">Quick actions</h2><div className="mt-5 flex flex-wrap gap-3"><Link to="/adminProducts" className="bg-[#163b32] px-5 py-3 text-xs font-bold uppercase tracking-widest text-[#f4f1e8]">Add product</Link><button className="border border-[#163b32] px-5 py-3 text-xs font-bold uppercase tracking-widest">Import CSV</button><button className="border border-[#163b32] px-5 py-3 text-xs font-bold uppercase tracking-widest">Create coupon</button><button className="border border-[#163b32] px-5 py-3 text-xs font-bold uppercase tracking-widest">View orders</button></div></div>
  </>;
}
