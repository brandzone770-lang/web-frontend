import { BrandLogo } from "@/components/brand-logo";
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
      <div className="min-h-screen bg-[#111111] text-white flex items-center justify-center">
        <p className="text-xs font-display uppercase tracking-[0.2em] font-bold text-[#FFD000] animate-pulse">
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
    <div className="min-h-screen bg-[#F5F5F2] text-[#111111]">
      {mobileOpen && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Modern Black & Yellow Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-neutral-800 bg-[#111111] text-white px-6 py-7 transition-transform md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-start justify-between">
          <div>
            <BrandLogo variant="dark" size="sm" />
            <p className="mt-1 text-[10px] font-display font-extrabold uppercase tracking-[0.28em] text-[#FFD000]">
              Owner Workspace
            </p>
          </div>
          <button
            className="md:hidden text-neutral-400 hover:text-white"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-10 space-y-1.5">
          {navItems.map(([label, path, Icon]) => (
            <button
              key={label}
              onClick={() => {
                setActiveSection(label);
                setMobileOpen(false);
                void navigate({ to: path });
              }}
              className={`flex w-full items-center gap-3.5 px-4 py-3 rounded-xl text-left text-xs font-display font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeSection === label
                  ? "bg-[#FFD000] text-[#111111] font-black shadow-sm"
                  : "text-neutral-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-1.5 border-t border-neutral-800 pt-5">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-display font-bold uppercase tracking-wider text-neutral-400 hover:text-[#FFD000] hover:bg-white/5 transition-colors"
          >
            <Store className="h-4 w-4" /> View Storefront
          </Link>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 px-4 py-2.5 rounded-xl text-left text-xs font-display font-bold uppercase tracking-wider text-neutral-400 hover:text-red-400 hover:bg-white/5 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Dashboard */}
      <main className="min-h-screen md:pl-72">
        <header className="flex items-center justify-between border-b border-neutral-200 bg-white/95 px-6 py-5 backdrop-blur-md md:px-10 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              className="md:hidden p-2 rounded-lg bg-[#F5F5F2] text-[#111111]"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[10px] font-display font-bold uppercase tracking-[0.25em] text-neutral-400">
                Workspace / {activeSection}
              </p>
              <h1 className="mt-0.5 font-display font-black text-2xl uppercase tracking-tight md:text-3xl text-[#111111]">
                {activeSection}
              </h1>
            </div>
          </div>

          <div className="hidden items-center gap-5 md:flex">
            <div className="flex items-center gap-2 rounded-full bg-[#F5F5F2] px-4 py-2 text-xs">
              <Search className="h-4 w-4 text-neutral-400" />
              <input
                aria-label="Search"
                placeholder="Search workspace..."
                className="w-48 bg-transparent text-xs font-sans outline-none placeholder:text-neutral-400 text-[#111111]"
              />
            </div>
            <div className="text-right">
              <span className="block text-xs font-display font-black uppercase text-[#111111]">{user.name}</span>
              <span className="block text-[10px] text-neutral-500 font-sans">Administrator</span>
            </div>
            <button
              onClick={() => navigate({ to: "/" })}
              className="bg-[#111111] text-white px-5 py-2.5 rounded-full text-[10px] font-display font-black uppercase tracking-wider hover:bg-[#FFD000] hover:text-[#111111] transition-all cursor-pointer shadow-xs"
            >
              View Store
            </button>
          </div>
        </header>

        <section className="px-6 py-8 md:px-10 md:py-10">
          {loading && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center text-xs font-display font-bold uppercase tracking-widest text-neutral-400 animate-pulse">
              Loading workspace data...
            </div>
          )}
          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
              {error}
            </div>
          )}
          {!loading && !error && overview && (
            <DashboardContent
              overview={overview}
              analytics={analytics}
              currency={storefront?.settings?.currency}
            />
          )}
        </section>
      </main>
    </div>
  );
}

function DashboardContent({
  overview,
  analytics,
  currency,
}: {
  overview: Overview;
  analytics: Analytics | null;
  currency?: string;
}) {
  const navigate = useNavigate();

  const cards = [
    ["Revenue Today", money(overview.metrics.revenueToday, currency), CircleDollarSign, "/adminAnalytics"],
    ["Revenue This Month", money(overview.metrics.revenueMonth, currency), BarChart3, "/adminAnalytics"],
    ["Orders Today", String(overview.metrics.ordersToday), ShoppingBag, "/adminOrder"],
    ["Pending Orders", String(overview.metrics.pendingOrders), Package, "/adminOrder"],
    ["Total Customers", String(overview.metrics.customers), Users, "/adminCustomer"],
    ["Active Products", String(overview.metrics.products), Boxes, "/adminProducts"],
    ["Low Stock Alerts", String(overview.metrics.lowStockProducts), Store, "/adminInventry"],
    ["Active Coupons", String(overview.metrics.activeCoupons), Percent, "/adminPromo"],
  ] as const;

  const maxRevenue = Math.max(...(analytics?.series.map((item) => item.revenue) || [1]), 1);

  return (
    <>
      {/* 8-Metric KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, Icon, path]) => (
          <Link
            key={label}
            to={path}
            className="group block rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs hover:border-[#FFD000] hover:shadow-md transition-all cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <p className="text-[10px] font-display font-bold uppercase tracking-wider text-neutral-500 group-hover:text-[#111111] transition-colors">
                {label}
              </p>
              <div className="w-8 h-8 rounded-full bg-[#FFD000]/20 text-[#111111] group-hover:bg-[#FFD000] flex items-center justify-center transition-colors">
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <p className="font-display font-black text-2xl text-[#111111]">{value}</p>
              <span className="text-[10px] font-display font-bold uppercase tracking-wider text-[#FFD000] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                View <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Analytics Chart & Low Stock */}
      <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 sm:p-7 shadow-xs">
          <Link
            to="/adminAnalytics"
            className="flex items-center justify-between pb-4 border-b border-neutral-100 group cursor-pointer"
          >
            <div>
              <div className="w-8 h-1 bg-[#FFD000] mb-2" />
              <p className="text-[10px] font-display font-bold uppercase tracking-wider text-neutral-400">
                Performance Analytics
              </p>
              <h2 className="mt-1 font-display font-black text-xl uppercase tracking-tight text-[#111111] group-hover:text-[#FFD000] transition-colors">
                Revenue (Last 30 Days)
              </h2>
            </div>
            <div className="text-right">
              <span className="font-display font-black text-lg text-[#111111] block">
                {money(analytics?.summary.revenue || 0, currency)}
              </span>
              <span className="text-[10px] font-bold text-neutral-400 group-hover:text-[#111111] flex items-center justify-end gap-0.5">
                Full Report <ChevronRight className="w-3 h-3" />
              </span>
            </div>
          </Link>

          <div className="mt-8 flex h-48 items-end gap-1.5 border-b border-neutral-200 pb-1">
            {analytics?.series.map((item) => (
              <div
                key={item.date}
                title={`${item.date}: ${money(item.revenue, currency)}`}
                className="group relative flex-1 bg-[#111111] rounded-t-sm transition-colors hover:bg-[#FFD000]"
                style={{ height: `${Math.max(4, (item.revenue / maxRevenue) * 100)}%` }}
              />
            ))}
          </div>

          <div className="mt-4 flex justify-between text-[10px] font-display font-bold uppercase tracking-widest text-neutral-400">
            <span>{analytics?.series[0]?.date || ""}</span>
            <span>{analytics?.series.at(-1)?.date || ""}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 sm:p-7 shadow-xs flex flex-col justify-between">
          <div>
            <Link
              to="/adminInventry"
              className="flex items-center justify-between pb-4 border-b border-neutral-100 group cursor-pointer"
            >
              <div>
                <div className="w-8 h-1 bg-[#FFD000] mb-2" />
                <p className="text-[10px] font-display font-bold uppercase tracking-wider text-neutral-400">
                  Inventory Alerts
                </p>
                <h2 className="mt-1 font-display font-black text-xl uppercase tracking-tight text-[#111111] group-hover:text-[#FFD000] transition-colors">
                  Low Stock
                </h2>
              </div>
              <ChevronRight className="h-5 w-5 text-neutral-400 group-hover:text-[#111111] group-hover:translate-x-1 transition-all" />
            </Link>

            <div className="mt-6 space-y-4">
              {overview.lowStockProducts.length === 0 && (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-display font-bold">
                  All SKU inventory levels are healthy.
                </div>
              )}
              {overview.lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => navigate({ to: "/adminInventry" })}
                  className="flex items-center justify-between border-b border-neutral-100 pb-3 hover:bg-[#F5F5F2] -mx-2 px-2 rounded-lg cursor-pointer transition-colors"
                >
                  <div>
                    <p className="font-display font-bold text-sm text-[#111111]">{product.name}</p>
                    <p className="text-[10px] text-neutral-400 font-mono">ID: {product.id.slice(0, 10)}</p>
                  </div>
                  <span className="text-xs font-display font-black bg-red-100 text-red-800 px-2.5 py-1 rounded-md">
                    {product.stock} left
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders & Best Sellers */}
      <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 sm:p-7 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
            <div>
              <div className="w-8 h-1 bg-[#FFD000] mb-2" />
              <h2 className="font-display font-black text-xl uppercase tracking-tight text-[#111111]">
                Recent Orders
              </h2>
            </div>
            <Link
              to="/adminOrder"
              className="text-xs font-display font-black uppercase tracking-wider text-[#111111] hover:text-[#FFD000] transition-colors flex items-center gap-1"
            >
              <span>View All Orders</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm font-sans">
              <thead className="border-b border-neutral-200 text-[10px] font-display font-black uppercase tracking-wider text-neutral-400">
                <tr>
                  <th className="pb-3">Order</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {overview.recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-xs text-neutral-400 font-sans">
                      No orders placed yet.
                    </td>
                  </tr>
                )}
                {overview.recentOrders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => navigate({ to: "/adminOrder" })}
                    className="hover:bg-[#F5F5F2] transition-colors cursor-pointer group"
                  >
                    <td className="py-4 font-mono font-bold text-xs text-[#111111] group-hover:text-[#FFD000] transition-colors">
                      #{order.id.slice(0, 8)}
                    </td>
                    <td className="py-4 font-display font-bold text-xs text-[#111111]">{order.user?.name || "Guest Checkout"}</td>
                    <td className="py-4 text-xs text-neutral-500">{date(order.createdAt)}</td>
                    <td className="py-4 font-display font-black text-xs text-[#111111]">{money(order.total, currency)}</td>
                    <td className="py-4">
                      <span className="bg-[#FFD000] text-[#111111] px-2.5 py-1 rounded-full text-[10px] font-display font-black uppercase tracking-wider">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] font-display font-bold uppercase text-[#111111] group-hover:text-[#FFD000] transition-colors">
                        View <ChevronRight className="w-3 h-3" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 sm:p-7 shadow-xs">
          <div className="pb-4 border-b border-neutral-100">
            <div className="w-8 h-1 bg-[#FFD000] mb-2" />
            <h2 className="font-display font-black text-xl uppercase tracking-tight text-[#111111]">
              Top Sellers
            </h2>
          </div>
          <div className="mt-6 space-y-4">
            {overview.bestSelling.map((product, index) => (
              <div key={product.productId} className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#F5F5F2] transition-colors">
                <span className="font-display font-black text-xl text-[#FFD000]">
                  0{index + 1}
                </span>
                <div className="flex-1">
                  <p className="font-display font-bold text-sm text-[#111111]">{product.productName}</p>
                  <p className="text-xs text-neutral-500 font-sans">{product._sum.quantity || 0} units sold</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="mt-8 rounded-2xl border border-neutral-200/80 bg-white p-6 sm:p-7 shadow-xs">
        <h2 className="font-display font-black text-lg uppercase tracking-tight text-[#111111] mb-4">
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/adminProducts"
            className="bg-[#FFD000] text-[#111111] px-6 py-3 rounded-full text-xs font-display font-black uppercase tracking-wider hover:bg-black hover:text-white transition-all shadow-sm"
          >
            Add New Product
          </Link>
          <Link
            to="/adminOrder"
            className="bg-[#111111] text-white px-6 py-3 rounded-full text-xs font-display font-black uppercase tracking-wider hover:bg-neutral-800 transition-all shadow-sm"
          >
            Manage Orders
          </Link>
          <Link
            to="/adminPromo"
            className="rounded-full border border-neutral-300 px-6 py-3 text-xs font-display font-bold uppercase tracking-wider hover:border-[#111111] transition-colors text-[#111111]"
          >
            Create Promo Code
          </Link>
          <Link
            to="/adminSettings"
            className="rounded-full border border-neutral-300 px-6 py-3 text-xs font-display font-bold uppercase tracking-wider hover:border-[#111111] transition-colors text-[#111111]"
          >
            Store Settings
          </Link>
        </div>
      </div>
    </>
  );
}
