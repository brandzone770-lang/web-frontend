import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/store";
import {
  LayoutGrid,
  Package,
  Boxes,
  ShoppingBag,
  Users,
  Percent,
  BarChart3,
  Settings,
  Store,
  LogOut,
  Search,
  Plus,
  ChevronRight,
  Trash2,
  X,
  DollarSign,
  TrendingUp,
  Box,
  CheckCircle2,
  Filter,
  Eye,
  MapPin,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

export type TabType =
  | "dashboard"
  | "products"
  | "inventory"
  | "orders"
  | "customers"
  | "promotions"
  | "analytics";

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  categorySlug: string;
  gender: string;
  price: number;
  stock: number;
  sku: string;
  lowStockThreshold: number;
  active: boolean;
  img?: string;
}

export interface OrderItemData {
  id: string;
  customer: string;
  email: string;
  date: string;
  rawDate: string;
  items: string;
  total: number;
  payment: string;
  status: string;
  address: string;
}

export interface CustomerItem {
  id: string;
  name: string;
  email: string;
  location: string;
  ordersCount: number;
  spent: number;
  lastOrder: string;
}

export interface CouponItem {
  id: string;
  code: string;
  type: string;
  value: number;
  discount: string;
  limit: string;
  active: boolean;
  redeemed: number;
}

export interface OverviewMetrics {
  revenueToday: number;
  revenueMonth: number;
  ordersToday: number;
  pendingOrders: number;
  customers: number;
  products: number;
  lowStockProducts: number;
  activeCoupons: number;
}

export interface OverviewResponse {
  metrics: OverviewMetrics;
  recentOrders?: Array<{
    id: string;
    total: number;
    status: string;
    createdAt: string;
    user?: { name: string; email: string };
  }>;
  recentCustomers?: Array<{
    id: string;
    name: string;
    email: string;
    createdAt: string;
  }>;
  lowStockProducts?: Array<{
    id: string;
    name: string;
    stock: number;
    lowStockThreshold: number;
  }>;
  bestSelling?: Array<{
    productId: string;
    productName: string;
    _sum: { quantity: number | null };
  }>;
}

export interface AnalyticsResponse {
  period: number;
  summary: {
    revenue: number;
    orders: number;
    units: number;
    averageOrderValue: number;
  };
  series: Array<{
    date: string;
    revenue: number;
    orders: number;
    units: number;
  }>;
}

const navItems = [
  { id: "dashboard", label: "DASHBOARD", icon: LayoutGrid, path: "/admin" },
  { id: "products", label: "PRODUCTS", icon: Package, path: "/adminProducts" },
  { id: "inventory", label: "INVENTORY", icon: Boxes, path: "/adminInventry" },
  { id: "orders", label: "ORDERS", icon: ShoppingBag, path: "/adminOrder" },
  { id: "customers", label: "CUSTOMERS", icon: Users, path: "/adminCustomer" },
  { id: "promotions", label: "PROMOTIONS", icon: Percent, path: "/adminPromo" },
  { id: "analytics", label: "ANALYTICS", icon: BarChart3, path: "/adminAnalytics" },
] as const;

export function AdminPanel({ initialTab = "dashboard" }: { initialTab?: TabType }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [globalSearch, setGlobalSearch] = useState("");

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [orders, setOrders] = useState<OrderItemData[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [isAddCouponOpen, setIsAddCouponOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderItemData | null>(null);
  const [updatingOrderStatus, setUpdatingOrderStatus] = useState(false);

  // Filters
  const [productCatFilter, setProductCatFilter] = useState("ALL");
  const [productSortFilter, setProductSortFilter] = useState("name");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [inventorySearch, setInventorySearch] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3500);
  };

  const formatCategory = (value: unknown): string => {
    const raw = String(value ?? "Uncategorized");
    return raw
      .split(/[-_ ]+/)
      .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : ""))
      .join(" ");
  };

  const mapProduct = (p: any): ProductItem => ({
    id: String(p.id),
    name: String(p.name ?? ""),
    category: formatCategory(p.categorySlug ?? p.category?.slug ?? p.category?.name),
    categorySlug: String(p.categorySlug ?? "tops"),
    gender: String(p.gender ?? "men"),
    price: Number(p.price ?? 0),
    stock: Number(p.stock ?? 0),
    sku: String(p.sku ?? p.id ?? ""),
    lowStockThreshold: Number(p.lowStockThreshold ?? 5),
    active: Boolean(p.active ?? true),
    img: p.img || p.images?.[0]?.url || "",
  });

  const mapOrder = (o: any): OrderItemData => ({
    id: String(o.id),
    customer: String(o.user?.name ?? o.customerName ?? o.fullName ?? "Guest"),
    email: String(o.user?.email ?? o.email ?? "—"),
    date: o.createdAt
      ? new Date(o.createdAt).toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—",
    rawDate: String(o.createdAt ?? ""),
    items: Array.isArray(o.items)
      ? o.items
          .map(
            (item: any) =>
              `${item.productName ?? item.product?.name ?? "Product"} × ${Number(
                item.quantity ?? 1
              )}`
          )
          .join(", ")
      : "—",
    total: Number(o.total ?? 0),
    payment: String(o.paymentMethod ?? o.payment ?? "Card"),
    status: String(o.status ?? "PENDING").toUpperCase(),
    address:
      typeof o.shippingAddress === "string"
        ? o.shippingAddress
        : (o.shippingAddress?.address ??
          o.address?.address ??
          o.address ??
          `${o.city ?? ""}`),
  });

  const mapCustomer = (c: any): CustomerItem => {
    const address = Array.isArray(c.addresses) ? c.addresses[0] : null;
    return {
      id: String(c.id),
      name: String(c.name ?? "Unknown customer"),
      email: String(c.email ?? "—"),
      location: String(
        address?.city ?? address?.town ?? address?.district ?? address?.address ?? "Colombo"
      ),
      ordersCount: Number(c.totalOrders ?? c.orders?.length ?? 0),
      spent: Number(c.totalSpent ?? 0),
      lastOrder: c.lastOrder?.createdAt
        ? new Date(c.lastOrder.createdAt).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "—",
    };
  };

  const mapCoupon = (c: any): CouponItem => ({
    id: String(c.id),
    code: String(c.code ?? ""),
    type: String(c.type ?? "PERCENTAGE"),
    value: Number(c.value ?? 0),
    discount:
      String(c.type).toUpperCase() === "PERCENTAGE"
        ? `${Number(c.value)}% OFF`
        : `LKR ${Number(c.value).toLocaleString()} OFF`,
    limit: c.usageLimit == null ? "No limit" : `${Number(c.usageLimit)} Uses`,
    active: Boolean(c.active),
    redeemed: Number(c.usageCount ?? c.redeemed ?? 0),
  });

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [
        productRes,
        orderRes,
        customerRes,
        couponRes,
        overviewRes,
        analyticsRes,
      ] = await Promise.all([
        api.get<{ products: any[] }>("/api/admin/products?page=1&pageSize=100"),
        api.get<{ orders: any[] }>("/api/admin/orders?page=1&pageSize=100"),
        api.get<{ customers: any[] }>("/api/admin/customers"),
        api.get<{ coupons: any[] }>("/api/admin/coupons"),
        api.get<OverviewResponse>("/api/admin/overview"),
        api.get<AnalyticsResponse>("/api/admin/analytics?days=30"),
      ]);

      setProducts((productRes.products ?? []).map(mapProduct));
      setOrders((orderRes.orders ?? []).map(mapOrder));
      setCustomers((customerRes.customers ?? []).map(mapCustomer));
      setCoupons((couponRes.coupons ?? []).map(mapCoupon));
      setOverview(overviewRes);
      setAnalytics(analyticsRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const metrics = overview?.metrics;
  const kpis = {
    revenueToday: Number(metrics?.revenueToday ?? 0),
    revenueThisMonth: Number(metrics?.revenueMonth ?? 0),
    ordersToday: Number(metrics?.ordersToday ?? 0),
    pendingOrders: Number(metrics?.pendingOrders ?? 0),
    customersCount: Number(metrics?.customers ?? customers.length),
    productsCount: Number(metrics?.products ?? products.length),
    lowStockCount: Number(
      metrics?.lowStockProducts ??
        products.filter((p) => p.stock <= (p.lowStockThreshold || 5)).length
    ),
    activeCouponsCount: Number(
      metrics?.activeCoupons ?? coupons.filter((c) => c.active).length
    ),
  };

  const handleAddProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const id = String(formData.get("sku") ?? "").trim();
    const categorySlug = String(formData.get("category") ?? "tops").toLowerCase();
    const gender = String(formData.get("gender") ?? "men").toLowerCase();
    const price = Number(formData.get("price"));
    const stock = Number(formData.get("stock"));

    if (!name || !id || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
      showToast("Enter a valid name, SKU, price, and non-negative stock.");
      return;
    }

    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${Date.now().toString().slice(-4)}`;

    try {
      const response = await api.post<{ product: any }>("/api/admin/products", {
        id,
        name,
        slug,
        categorySlug,
        gender,
        price,
        stock,
        lowStockThreshold: 5,
        active: true,
        sizes: ["M", "L"],
        colors: ["Black"],
        meta: name,
        description: `Premium Brand Zone ${name}`,
      });
      const created = mapProduct(response.product);
      setProducts((prev) => [created, ...prev.filter((p) => p.id !== created.id)]);
      setIsAddProductOpen(false);
      form.reset();
      showToast(`Product "${created.name}" created successfully`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unable to create product");
    }
  };

  const deleteProduct = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.delete(`/api/admin/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Product deleted successfully");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unable to delete product");
    }
  };

  const adjustStock = async (id: string, delta: number) => {
    if (delta === 0) return;
    try {
      const response = await api.put<{ product: any }>(`/api/admin/products/${id}/stock`, {
        quantity: delta,
        mode: "ADD",
        type: delta > 0 ? "RESTOCK" : "ADJUSTMENT",
        reason: "Admin quick stock adjustment",
      });
      const updated = mapProduct(response.product);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      showToast(`Stock updated (${updated.stock} pcs)`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unable to update stock");
    }
  };

  const handleAddCoupon = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const code = String(formData.get("code") ?? "").trim().toUpperCase();
    const type = String(formData.get("type") ?? "PERCENTAGE").toUpperCase();
    const value = Number(formData.get("value"));
    const limit = formData.get("limit") ? Number(formData.get("limit")) : undefined;

    if (!code || !Number.isFinite(value) || value <= 0 || (type === "PERCENTAGE" && value > 100)) {
      showToast("Enter a valid coupon code and discount value.");
      return;
    }

    try {
      const response = await api.post<{ coupon: any }>("/api/admin/coupons", {
        code,
        type,
        value,
        active: true,
        ...(limit ? { usageLimit: limit } : {}),
      });
      const created = mapCoupon(response.coupon);
      setCoupons((prev) => [created, ...prev.filter((c) => c.id !== created.id)]);
      setIsAddCouponOpen(false);
      form.reset();
      showToast(`Promo code ${created.code} published`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unable to create coupon");
    }
  };

  const toggleCoupon = async (coupon: CouponItem) => {
    try {
      const response = await api.put<{ coupon: any }>(`/api/admin/coupons/${coupon.id}`, {
        active: !coupon.active,
      });
      const updated = mapCoupon(response.coupon);
      setCoupons((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      showToast(`Promo ${updated.code} is now ${updated.active ? "ACTIVE" : "PAUSED"}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Unable to update coupon");
    }
  };

  const updateOrderStatus = async (id: string, status: string) => {
    setUpdatingOrderStatus(true);
    try {
      const response = await api.put<{ order: any }>(`/api/admin/orders/${id}/status`, {
        status: status.toUpperCase(),
      });
      const savedStatus = String(response.order?.status ?? status).toUpperCase();
      setOrders((prev) =>
        prev.map((order) => (order.id === id ? { ...order, status: savedStatus } : order))
      );
      setSelectedOrder((prev) => (prev && prev.id === id ? { ...prev, status: savedStatus } : prev));
      showToast(`Order status updated to ${savedStatus}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update order status");
    } finally {
      setUpdatingOrderStatus(false);
    }
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    let result = products.filter(
      (p) =>
        p.name.toLowerCase().includes(globalSearch.toLowerCase()) ||
        p.sku.toLowerCase().includes(globalSearch.toLowerCase())
    );
    if (productCatFilter !== "ALL") {
      result = result.filter(
        (p) => p.categorySlug.toLowerCase() === productCatFilter.toLowerCase()
      );
    }
    if (productSortFilter === "price-asc") result.sort((a, b) => a.price - b.price);
    if (productSortFilter === "price-desc") result.sort((a, b) => b.price - a.price);
    if (productSortFilter === "stock") result.sort((a, b) => a.stock - b.stock);
    if (productSortFilter === "name") result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [products, globalSearch, productCatFilter, productSortFilter]);

  // Category statistics for Analytics
  const categoryStats = useMemo(() => {
    if (!products.length) return [];
    const counts: Record<string, number> = {};
    for (const p of products) {
      const cat = p.category || "Other";
      counts[cat] = (counts[cat] || 0) + 1;
    }
    const total = products.length;
    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        percent: Math.max(1, Math.round((count / total) * 100)),
      }))
      .sort((a, b) => b.count - a.count);
  }, [products]);

  // Top products for Analytics
  const topProducts = useMemo(() => {
    if (overview?.bestSelling?.length) {
      return overview.bestSelling.map((item, idx) => ({
        id: item.productId,
        name: item.productName,
        units: item._sum?.quantity || 0,
        revenue:
          (item._sum?.quantity || 0) *
          (products.find((p) => p.id === item.productId)?.price || 3500),
      }));
    }
    return products.slice(0, 5).map((p) => ({
      id: p.id,
      name: p.name,
      units: Math.max(1, Math.round(p.stock / 2)),
      revenue: p.price * Math.max(1, Math.round(p.stock / 2)),
    }));
  }, [overview, products]);

  const maxSeriesRevenue = useMemo(() => {
    const vals = analytics?.series?.map((s) => s.revenue) || [1];
    return Math.max(...vals, 1);
  }, [analytics]);

  const handleNavClick = (tabId: TabType, path: string) => {
    setActiveTab(tabId);
    navigate({ to: path });
  };

  const handleLogout = () => {
    logout();
    navigate({ to: "/" });
  };

  return (
    <div className="flex h-screen w-screen bg-[#f1ede6] text-[#1b3b2b] font-sans overflow-hidden select-none">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
        .heading-font { font-family: 'Montserrat', sans-serif; font-weight: 800; }
      `}</style>

      {/* SIDEBAR */}
      <aside className="w-64 bg-[#e8e0d3] border-r border-[#ded6c4] flex flex-col justify-between p-5 flex-shrink-0">
        <div>
          {/* Logo Section */}
          <div className="mb-8">
            <h1 className="heading-font text-2xl text-[#1b3b2b] tracking-tight leading-none uppercase">
              BRAND ZONE
            </h1>
            <p className="text-[11px] font-extrabold text-[#726e63] uppercase tracking-widest mt-1">
              OWNER WORKSPACE
            </p>
          </div>

          {/* Nav List */}
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id as TabType, item.path)}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-xs tracking-wider transition-all uppercase ${
                    isActive
                      ? "border-2 border-[#1b3b2b] bg-[#ece6da] text-[#1b3b2b] font-extrabold shadow-sm"
                      : "border-2 border-transparent text-[#726e63] font-bold hover:text-[#1b3b2b] hover:bg-[#ece6da]/50"
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[2.5]" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              onClick={() => navigate({ to: "/adminSettings" })}
              className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-xs tracking-wider text-[#726e63] hover:text-[#1b3b2b] hover:bg-[#ece6da]/50 uppercase font-bold"
            >
              <Settings className="w-4 h-4 stroke-[2]" />
              <span>SETTINGS</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="pt-4 border-t border-[#ded6c4] space-y-2">
          <Link
            to="/"
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs uppercase font-extrabold text-[#726e63] hover:text-[#1b3b2b] transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>VIEW STORE</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs uppercase font-extrabold text-[#726e63] hover:text-red-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>LOGOUT</span>
          </button>
        </div>
      </aside>

      {/* MAIN VIEW AREA */}
      <main className="flex-1 flex flex-col overflow-y-auto bg-[#f1ede6]">
        {/* Header */}
        <header className="px-8 py-6 flex items-center justify-between border-b border-[#ded6c4]/40">
          <div>
            <div className="text-[11px] font-bold text-[#726e63] uppercase tracking-wider mb-1">
              ADMIN / <span className="text-[#1b3b2b] font-extrabold">{activeTab.toUpperCase()}</span>
            </div>
            <h2 className="heading-font text-3xl uppercase text-[#1b3b2b] tracking-tight">
              {activeTab.toUpperCase()}
            </h2>
          </div>

          {/* Search Workspace & Profile */}
          <div className="flex items-center gap-6">
            <div className="relative w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#726e63] w-3.5 h-3.5" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search workspace"
                className="w-full pl-9 pr-4 py-2 bg-[#ece6da] border border-[#ded6c4] rounded-lg text-xs text-[#1b3b2b] placeholder-[#726e63]/70 focus:outline-none focus:border-[#1b3b2b]"
              />
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-black text-[#1b3b2b]">
                {user?.name || "Administrator"}
              </span>
              <button
                onClick={() => void loadData()}
                title="Refresh live data"
                className="p-1.5 border border-[#ded6c4] hover:border-[#1b3b2b] rounded text-[#726e63] hover:text-[#1b3b2b] transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <Link
                to="/"
                className="px-3.5 py-1.5 border-2 border-[#1b3b2b] text-[#1b3b2b] text-xs font-black uppercase hover:bg-[#1b3b2b] hover:text-[#f1ede6] rounded transition-all"
              >
                VIEW STORE
              </Link>
            </div>
          </div>
        </header>

        {/* CONTENT CONTAINER */}
        <div className="p-8 flex-1">
          {loading && (
            <div className="mb-6 bg-[#ece6da] border border-[#ded6c4] rounded-lg p-4 flex items-center gap-3 text-xs font-bold text-[#726e63]">
              <RefreshCw className="w-4 h-4 animate-spin text-[#1b3b2b]" />
              <span>Fetching live store data from backend API...</span>
            </div>
          )}

          {error && (
            <div className="mb-6 bg-red-100 border border-red-300 rounded-lg p-4 flex items-center justify-between text-xs text-red-900 font-bold">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-800" />
                <span>{error}</span>
              </div>
              <button
                onClick={() => void loadData()}
                className="px-3 py-1 bg-red-800 text-white rounded text-[10px] uppercase font-bold"
              >
                Retry
              </button>
            </div>
          )}

          {/* ========================================================
              DASHBOARD TAB
             ======================================================== */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* 8 KPI Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">
                      REVENUE TODAY
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                      <DollarSign className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#1b3b2b]">
                      LKR {kpis.revenueToday.toLocaleString()}
                    </h3>
                  </div>
                </div>

                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">
                      REVENUE THIS MONTH
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                      <TrendingUp className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#1b3b2b]">
                      LKR {kpis.revenueThisMonth.toLocaleString()}
                    </h3>
                  </div>
                </div>

                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">
                      ORDERS TODAY
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                      <ShoppingBag className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#1b3b2b]">{kpis.ordersToday}</h3>
                  </div>
                </div>

                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">
                      PENDING ORDERS
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                      <Box className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#1b3b2b]">{kpis.pendingOrders}</h3>
                  </div>
                </div>

                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">
                      CUSTOMERS
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                      <Users className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#1b3b2b]">{kpis.customersCount}</h3>
                  </div>
                </div>

                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">
                      PRODUCTS
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                      <Boxes className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#1b3b2b]">{kpis.productsCount}</h3>
                  </div>
                </div>

                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">
                      LOW STOCK
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                      <Store className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#1b3b2b]">{kpis.lowStockCount}</h3>
                  </div>
                </div>

                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">
                      ACTIVE COUPONS
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                      <Percent className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#1b3b2b]">{kpis.activeCouponsCount}</h3>
                  </div>
                </div>
              </div>

              {/* Bottom Section: Performance Chart & Low Stock Attention */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 30-Day Performance Chart */}
                <div className="lg:col-span-2 bg-[#ece6da] border border-[#ded6c4] rounded-lg p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">
                        PERFORMANCE
                      </span>
                      <span className="text-xs font-bold text-[#726e63]">
                        Total: LKR {(analytics?.summary?.revenue ?? 0).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="heading-font text-xl text-[#1b3b2b] uppercase mb-6">
                      REVENUE, LAST 30 DAYS
                    </h3>
                  </div>

                  <div className="h-56 relative w-full flex items-end justify-between px-1 border-b border-[#ded6c4]">
                    {(analytics?.series || Array.from({ length: 30 })).map((item: any, idx) => {
                      const revenue = item?.revenue ?? 0;
                      const heightPercent = Math.max(4, Math.round((revenue / maxSeriesRevenue) * 100));
                      const isHigh = revenue > 0;
                      return (
                        <div
                          key={idx}
                          title={item?.date ? `${item.date}: LKR ${revenue.toLocaleString()}` : ""}
                          className="flex-1 flex flex-col items-center group h-full justify-end px-0.5 cursor-pointer"
                        >
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className={`w-full rounded-xs transition-all ${
                              isHigh ? "bg-[#1b3b2b] group-hover:bg-[#b89241]" : "bg-[#ded6c4] h-1.5"
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-[#726e63] font-bold mt-2 pt-1">
                    <span>{analytics?.series?.[0]?.date || "30 days ago"}</span>
                    <span>{analytics?.series?.at(-1)?.date || "Today"}</span>
                  </div>
                </div>

                {/* Attention Low Stock Box */}
                <div
                  onClick={() => handleNavClick("inventory", "/adminInventry")}
                  className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-6 flex flex-col justify-between cursor-pointer hover:border-[#1b3b2b] transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">
                        ATTENTION
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#1b3b2b] group-hover:translate-x-1 transition-transform" />
                    </div>
                    <h3 className="heading-font text-xl text-[#1b3b2b] uppercase">LOW STOCK</h3>
                    <p className="text-xs text-[#726e63] mt-4 font-medium">
                      {kpis.lowStockCount > 0
                        ? `${kpis.lowStockCount} items need stock refill.`
                        : "Inventory is healthy across all SKUs."}
                    </p>
                  </div>

                  <div className="pt-6">
                    <div className="p-3 bg-[#f1ede6]/80 border border-[#ded6c4] rounded-lg flex items-center gap-3">
                      <CheckCircle2
                        className={`w-5 h-5 ${kpis.lowStockCount > 0 ? "text-amber-700" : "text-emerald-800"}`}
                      />
                      <span className="text-xs font-extrabold text-[#1b3b2b]">
                        {kpis.lowStockCount > 0
                          ? `${kpis.lowStockCount} items at or below threshold`
                          : `All ${kpis.productsCount} SKUs above reorder threshold`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Orders in Dashboard */}
              <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="heading-font text-lg text-[#1b3b2b] uppercase">Recent Orders</h4>
                  <button
                    onClick={() => handleNavClick("orders", "/adminOrder")}
                    className="text-xs font-extrabold text-[#1b3b2b] hover:underline"
                  >
                    View All Orders →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-[#1b3b2b]">
                    <thead className="bg-[#e8e0d3] uppercase font-extrabold text-[10px] tracking-wider text-[#726e63] border-b border-[#ded6c4]">
                      <tr>
                        <th className="p-3">Order</th>
                        <th className="p-3">Customer</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Total</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ded6c4]">
                      {orders.slice(0, 5).map((o) => (
                        <tr key={o.id} className="hover:bg-[#f1ede6]/50">
                          <td className="p-3 font-mono font-bold">{o.id.slice(0, 10)}</td>
                          <td className="p-3 font-bold">{o.customer}</td>
                          <td className="p-3 text-[#726e63]">{o.date}</td>
                          <td className="p-3 font-bold">LKR {o.total.toLocaleString()}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-[#f1ede6] border border-[#ded6c4]">
                              {o.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================
              PRODUCTS TAB
             ======================================================== */}
          {activeTab === "products" && (
            <div className="space-y-6">
              {/* Product Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#ece6da] p-4 rounded-lg border border-[#ded6c4]">
                <div className="flex items-center gap-3 flex-wrap">
                  <select
                    value={productCatFilter}
                    onChange={(e) => setProductCatFilter(e.target.value)}
                    className="bg-[#f1ede6] border border-[#ded6c4] rounded-md px-3 py-1.5 text-xs font-bold text-[#1b3b2b] focus:outline-none"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="tops">Tops & Tees</option>
                    <option value="bottoms">Bottoms & Trousers</option>
                    <option value="outerwear">Outerwear</option>
                    <option value="accessories">Accessories</option>
                  </select>

                  <select
                    value={productSortFilter}
                    onChange={(e) => setProductSortFilter(e.target.value)}
                    className="bg-[#f1ede6] border border-[#ded6c4] rounded-md px-3 py-1.5 text-xs font-bold text-[#1b3b2b] focus:outline-none"
                  >
                    <option value="name">Sort by Name</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="stock">Stock Level</option>
                  </select>
                </div>

                <button
                  onClick={() => setIsAddProductOpen(true)}
                  className="px-4 py-2 bg-[#1b3b2b] text-[#f1ede6] font-extrabold text-xs uppercase rounded-lg hover:bg-[#1b3b2b]/90 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-4 flex flex-col justify-between hover:border-[#1b3b2b] transition-all group"
                  >
                    <div>
                      <div className="w-full h-32 bg-[#f1ede6] border border-[#ded6c4] rounded flex items-center justify-center text-[#726e63] mb-3 relative overflow-hidden">
                        {p.img ? (
                          <img
                            src={p.img}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Package className="w-8 h-8 opacity-40" />
                        )}
                        <span className="absolute top-2 left-2 bg-[#e8e0d3] text-[9px] font-extrabold uppercase px-2 py-0.5 rounded text-[#1b3b2b] border border-[#ded6c4]">
                          {p.category}
                        </span>
                        <span className="absolute bottom-2 right-2 text-[10px] font-mono text-[#726e63] bg-[#f1ede6]/80 px-1.5 py-0.5 rounded">
                          {p.sku}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-sm text-[#1b3b2b] line-clamp-1">{p.name}</h4>
                      <p className="heading-font text-base text-[#1b3b2b] mt-1">
                        LKR {p.price.toLocaleString()}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#ded6c4] flex items-center justify-between text-xs">
                      <span
                        className={`font-extrabold ${
                          p.stock <= p.lowStockThreshold ? "text-red-800" : "text-[#726e63]"
                        }`}
                      >
                        Stock: {p.stock} pcs
                      </span>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        title="Delete product"
                        className="text-[#726e63] hover:text-red-800 p-1 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================
              INVENTORY TAB
             ======================================================== */}
          {activeTab === "inventory" && (
            <div className="space-y-6">
              <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#726e63] w-3.5 h-3.5" />
                    <input
                      type="text"
                      value={inventorySearch}
                      onChange={(e) => setInventorySearch(e.target.value)}
                      placeholder="Filter by SKU or Name..."
                      className="w-full pl-8 pr-3 py-1.5 bg-[#f1ede6] border border-[#ded6c4] text-xs rounded text-[#1b3b2b] focus:outline-none"
                    />
                  </div>
                  <span className="text-xs text-[#726e63] font-bold">
                    {products.length} Items total catalog
                  </span>
                </div>

                <div className="text-xs font-extrabold text-[#1b3b2b]">
                  Total Stock Value:{" "}
                  <span className="heading-font">
                    LKR{" "}
                    {products
                      .reduce((acc, p) => acc + p.price * p.stock, 0)
                      .toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs text-[#1b3b2b]">
                  <thead className="bg-[#e8e0d3] uppercase font-extrabold text-[10px] tracking-wider text-[#726e63] border-b border-[#ded6c4]">
                    <tr>
                      <th className="p-3.5">SKU</th>
                      <th className="p-3.5">Item Name</th>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5">Unit Price</th>
                      <th className="p-3.5">In Stock</th>
                      <th className="p-3.5">Total Value</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Quick Adjust</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ded6c4]">
                    {products
                      .filter(
                        (p) =>
                          p.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                          p.sku.toLowerCase().includes(inventorySearch.toLowerCase())
                      )
                      .map((p) => {
                        const isLow = p.stock <= p.lowStockThreshold;
                        return (
                          <tr key={p.id} className="hover:bg-[#f1ede6]/50 transition-colors">
                            <td className="p-3.5 font-mono text-[#726e63] font-bold">{p.sku}</td>
                            <td className="p-3.5 font-extrabold text-[#1b3b2b]">{p.name}</td>
                            <td className="p-3.5 text-[#726e63]">{p.category}</td>
                            <td className="p-3.5 font-bold">LKR {p.price.toLocaleString()}</td>
                            <td className={`p-3.5 font-black ${isLow ? "text-red-800" : ""}`}>
                              {p.stock}
                            </td>
                            <td className="p-3.5 font-bold">
                              LKR {(p.price * p.stock).toLocaleString()}
                            </td>
                            <td className="p-3.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                                  isLow
                                    ? "bg-red-200 text-red-900 border border-red-300"
                                    : "bg-emerald-200 text-emerald-900 border border-emerald-300"
                                }`}
                              >
                                {isLow ? "LOW STOCK" : "HEALTHY"}
                              </span>
                            </td>
                            <td className="p-3.5 text-right space-x-1">
                              <button
                                onClick={() => adjustStock(p.id, -1)}
                                title="Subtract 1 unit"
                                className="w-6 h-6 bg-[#f1ede6] border border-[#ded6c4] font-bold rounded text-[#1b3b2b] hover:bg-[#ded6c4]"
                              >
                                -
                              </button>
                              <button
                                onClick={() => adjustStock(p.id, 1)}
                                title="Add 1 unit"
                                className="w-6 h-6 bg-[#f1ede6] border border-[#ded6c4] font-bold rounded text-[#1b3b2b] hover:bg-[#ded6c4]"
                              >
                                +
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================
              ORDERS TAB
             ======================================================== */}
          {activeTab === "orders" && (
            <div className="space-y-6">
              {/* Filter Pills */}
              <div className="flex gap-2 border-b border-[#ded6c4] pb-2 overflow-x-auto">
                {["ALL", "PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELED"].map(
                  (status) => (
                    <button
                      key={status}
                      onClick={() => setOrderStatusFilter(status)}
                      className={`px-4 py-1.5 rounded-md text-xs font-extrabold uppercase transition-all ${
                        orderStatusFilter === status
                          ? "bg-[#1b3b2b] text-[#f1ede6]"
                          : "bg-[#ece6da] text-[#726e63] hover:text-[#1b3b2b]"
                      }`}
                    >
                      {status === "ALL" ? "All Orders" : status}
                    </button>
                  )
                )}
              </div>

              {/* Orders Table */}
              <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs text-[#1b3b2b]">
                  <thead className="bg-[#e8e0d3] uppercase font-extrabold text-[10px] tracking-wider text-[#726e63] border-b border-[#ded6c4]">
                    <tr>
                      <th className="p-3.5">Order ID</th>
                      <th className="p-3.5">Customer</th>
                      <th className="p-3.5">Date</th>
                      <th className="p-3.5">Items</th>
                      <th className="p-3.5">Total Amount</th>
                      <th className="p-3.5">Payment</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ded6c4]">
                    {orders
                      .filter(
                        (o) =>
                          orderStatusFilter === "ALL" ||
                          o.status.toUpperCase() === orderStatusFilter
                      )
                      .map((o) => (
                        <tr key={o.id} className="hover:bg-[#f1ede6]/50 transition-colors">
                          <td className="p-3.5 font-mono font-extrabold">{o.id.slice(0, 10)}</td>
                          <td className="p-3.5 font-bold">
                            {o.customer}
                            <div className="text-[10px] text-[#726e63] font-normal">{o.email}</div>
                          </td>
                          <td className="p-3.5 text-[#726e63]">{o.date}</td>
                          <td className="p-3.5 text-[#726e63] max-w-xs truncate">{o.items}</td>
                          <td className="p-3.5 font-bold">LKR {o.total.toLocaleString()}</td>
                          <td className="p-3.5 text-[#726e63]">{o.payment}</td>
                          <td className="p-3.5">
                            <span
                              className={`px-2.5 py-1 rounded text-[10px] font-extrabold uppercase ${
                                o.status === "PENDING"
                                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                                  : o.status === "PROCESSING"
                                  ? "bg-sky-100 text-sky-900 border border-sky-300"
                                  : o.status === "SHIPPED"
                                  ? "bg-indigo-100 text-indigo-900 border border-indigo-300"
                                  : o.status === "DELIVERED"
                                  ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                                  : "bg-red-100 text-red-900 border border-red-300"
                              }`}
                            >
                              {o.status}
                            </span>
                          </td>
                          <td className="p-3.5 text-right">
                            <button
                              onClick={() => setSelectedOrder(o)}
                              className="text-xs font-extrabold text-[#1b3b2b] hover:underline flex items-center justify-end gap-1 ml-auto"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================
              CUSTOMERS TAB
             ======================================================== */}
          {activeTab === "customers" && (
            <div className="space-y-6">
              <div className="bg-[#ece6da] p-4 rounded-lg border border-[#ded6c4] flex items-center justify-between">
                <div className="relative w-72">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#726e63] w-3.5 h-3.5" />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search by customer name or email..."
                    className="w-full pl-9 pr-4 py-1.5 bg-[#f1ede6] border border-[#ded6c4] rounded text-xs text-[#1b3b2b] focus:outline-none"
                  />
                </div>
                <span className="text-xs font-bold text-[#726e63]">
                  {customers.length} Registered buyers
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {customers
                  .filter(
                    (c) =>
                      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                      c.email.toLowerCase().includes(customerSearch.toLowerCase())
                  )
                  .map((c) => (
                    <div
                      key={c.id}
                      className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="w-10 h-10 rounded-full bg-[#e8e0d3] border border-[#ded6c4] flex items-center justify-center font-black text-[#1b3b2b] text-base mb-3">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <h4 className="font-extrabold text-[#1b3b2b] text-sm">{c.name}</h4>
                        <p className="text-xs text-[#726e63] mt-0.5 truncate">{c.email}</p>
                        <p className="text-xs font-bold text-[#1b3b2b] mt-2 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#726e63]" />
                          <span>{c.location}</span>
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#ded6c4] text-xs space-y-1">
                        <div className="flex justify-between text-[#726e63]">
                          <span>Total Orders:</span>{" "}
                          <span className="font-bold text-[#1b3b2b]">{c.ordersCount}</span>
                        </div>
                        <div className="flex justify-between text-[#726e63]">
                          <span>Total Spent:</span>{" "}
                          <span className="font-bold text-[#1b3b2b]">
                            LKR {c.spent.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between text-[#726e63]">
                          <span>Last Order:</span>{" "}
                          <span className="font-bold text-[#1b3b2b]">{c.lastOrder}</span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* ========================================================
              PROMOTIONS TAB
             ======================================================== */}
          {activeTab === "promotions" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-[#ece6da] p-4 rounded-lg border border-[#ded6c4]">
                <div>
                  <h4 className="heading-font text-lg text-[#1b3b2b] uppercase">Active Store Coupons</h4>
                  <p className="text-xs text-[#726e63]">Manage promo codes and checkout discounts</p>
                </div>
                <button
                  onClick={() => setIsAddCouponOpen(true)}
                  className="px-4 py-2 bg-[#1b3b2b] text-[#f1ede6] font-extrabold text-xs uppercase rounded-lg hover:bg-[#1b3b2b]/90 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Coupon</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {coupons.map((cp) => (
                  <div
                    key={cp.id}
                    className={`bg-[#ece6da] border ${
                      cp.active ? "border-[#1b3b2b]" : "border-[#ded6c4]"
                    } rounded-lg p-5 relative`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="px-2 py-0.5 bg-[#f1ede6] border border-[#ded6c4] rounded text-[10px] font-mono font-bold uppercase text-[#1b3b2b]">
                          {cp.code}
                        </span>
                        <h3 className="heading-font text-2xl text-[#1b3b2b] mt-2">{cp.discount}</h3>
                      </div>
                      <button
                        onClick={() => toggleCoupon(cp)}
                        className={`text-[10px] font-black px-2.5 py-1 rounded uppercase ${
                          cp.active ? "bg-emerald-800 text-white" : "bg-gray-300 text-gray-700"
                        }`}
                      >
                        {cp.active ? "ACTIVE" : "PAUSED"}
                      </button>
                    </div>
                    <p className="text-xs text-[#726e63]">
                      Limit: {cp.limit} • {cp.redeemed} Redeemed
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================
              ANALYTICS TAB
             ======================================================== */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              {/* Summary KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#726e63]">
                    TOTAL REVENUE (30D)
                  </p>
                  <h3 className="heading-font text-2xl text-[#1b3b2b] mt-3">
                    LKR {(analytics?.summary?.revenue ?? 0).toLocaleString()}
                  </h3>
                </div>
                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#726e63]">
                    TOTAL ORDERS (30D)
                  </p>
                  <h3 className="heading-font text-2xl text-[#1b3b2b] mt-3">
                    {analytics?.summary?.orders ?? 0}
                  </h3>
                </div>
                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#726e63]">
                    UNITS SOLD (30D)
                  </p>
                  <h3 className="heading-font text-2xl text-[#1b3b2b] mt-3">
                    {analytics?.summary?.units ?? 0}
                  </h3>
                </div>
                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#726e63]">
                    AVG ORDER VALUE
                  </p>
                  <h3 className="heading-font text-2xl text-[#1b3b2b] mt-3">
                    LKR {(analytics?.summary?.averageOrderValue ?? 0).toLocaleString()}
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Visual Category Share */}
                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-6">
                  <h4 className="heading-font text-base uppercase text-[#1b3b2b] mb-4">
                    Category Share
                  </h4>
                  <div className="space-y-3 text-xs">
                    {categoryStats.map((cat) => (
                      <div key={cat.name}>
                        <div className="flex justify-between font-bold mb-1">
                          <span>{cat.name}</span>
                          <span>{cat.percent}%</span>
                        </div>
                        <div className="w-full bg-[#f1ede6] h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-[#1b3b2b] h-full transition-all"
                            style={{ width: `${cat.percent}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Selling Products */}
                <div className="lg:col-span-2 bg-[#ece6da] border border-[#ded6c4] rounded-lg p-6">
                  <h4 className="heading-font text-base uppercase text-[#1b3b2b] mb-4">
                    Top Performing Items
                  </h4>
                  <div className="space-y-3">
                    {topProducts.map((p, i) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 bg-[#f1ede6] rounded border border-[#ded6c4] text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-[#1b3b2b] font-mono">#0{i + 1}</span>
                          <div>
                            <p className="font-extrabold text-[#1b3b2b]">{p.name}</p>
                            <p className="text-[10px] text-[#726e63]">{p.units} units sold</p>
                          </div>
                        </div>
                        <span className="font-bold text-[#1b3b2b]">
                          LKR {p.revenue.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ========================================================
          MODAL: ADD PRODUCT
         ======================================================== */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#1b3b2b]/40 backdrop-blur-xs"
            onClick={() => setIsAddProductOpen(false)}
          />
          <div className="bg-[#ece6da] border-2 border-[#1b3b2b] rounded-xl w-full max-w-md p-6 relative z-10 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="heading-font text-xl text-[#1b3b2b] uppercase">Add New Product</h3>
              <button onClick={() => setIsAddProductOpen(false)}>
                <X className="w-5 h-5 text-[#726e63]" />
              </button>
            </div>
            <form onSubmit={handleAddProduct} className="space-y-3">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">
                  Product Title
                </label>
                <input
                  name="name"
                  required
                  placeholder="e.g. Vintage Oversized Tee"
                  className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">
                    Price (LKR)
                  </label>
                  <input
                    name="price"
                    type="number"
                    required
                    placeholder="3500"
                    className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">
                    Initial Stock
                  </label>
                  <input
                    name="stock"
                    type="number"
                    required
                    placeholder="25"
                    className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">
                    Category
                  </label>
                  <select
                    name="category"
                    className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none"
                  >
                    <option value="tops">Tops & Tees</option>
                    <option value="bottoms">Bottoms & Trousers</option>
                    <option value="outerwear">Outerwear</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">
                    Gender
                  </label>
                  <select
                    name="gender"
                    className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none"
                  >
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="kids">Kids</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">
                  SKU / Product ID
                </label>
                <input
                  name="sku"
                  required
                  placeholder="BZ-TOP-099"
                  className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#ded6c4]">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="px-4 py-2 border border-[#ded6c4] text-[#726e63] font-bold text-xs uppercase rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1b3b2b] text-[#f1ede6] font-extrabold text-xs uppercase rounded hover:bg-[#1b3b2b]/90"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: CREATE COUPON
         ======================================================== */}
      {isAddCouponOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#1b3b2b]/40 backdrop-blur-xs"
            onClick={() => setIsAddCouponOpen(false)}
          />
          <div className="bg-[#ece6da] border-2 border-[#1b3b2b] rounded-xl w-full max-w-md p-6 relative z-10 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="heading-font text-xl text-[#1b3b2b] uppercase">Create Promo Code</h3>
              <button onClick={() => setIsAddCouponOpen(false)}>
                <X className="w-5 h-5 text-[#726e63]" />
              </button>
            </div>
            <form onSubmit={handleAddCoupon} className="space-y-3">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">
                  Coupon Code
                </label>
                <input
                  name="code"
                  required
                  placeholder="SUMMER20"
                  className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs font-mono uppercase text-[#1b3b2b] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">
                    Discount Type
                  </label>
                  <select
                    name="type"
                    className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount (LKR)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">
                    Discount Value
                  </label>
                  <input
                    name="value"
                    type="number"
                    required
                    placeholder="15"
                    className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">
                  Usage Limit (Optional)
                </label>
                <input
                  name="limit"
                  type="number"
                  placeholder="100"
                  className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#ded6c4]">
                <button
                  type="button"
                  onClick={() => setIsAddCouponOpen(false)}
                  className="px-4 py-2 border border-[#ded6c4] text-[#726e63] font-bold text-xs uppercase rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#1b3b2b] text-[#f1ede6] font-extrabold text-xs uppercase rounded hover:bg-[#1b3b2b]/90"
                >
                  Publish Promo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: ORDER DETAILS
         ======================================================== */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#1b3b2b]/40 backdrop-blur-xs"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="bg-[#ece6da] border-2 border-[#1b3b2b] rounded-xl w-full max-w-md p-6 relative z-10 shadow-2xl">
            <div className="flex justify-between items-start mb-4 border-b border-[#ded6c4] pb-3">
              <div>
                <h3 className="heading-font text-xl text-[#1b3b2b] uppercase">
                  {selectedOrder.id}
                </h3>
                <p className="text-xs text-[#726e63]">{selectedOrder.date}</p>
              </div>
              <span className="px-2.5 py-1 rounded text-xs font-bold bg-[#f1ede6] text-[#1b3b2b] border border-[#ded6c4]">
                {selectedOrder.status}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <h5 className="font-extrabold uppercase text-[#726e63] text-[10px]">
                  Customer Details
                </h5>
                <p className="font-bold text-[#1b3b2b]">{selectedOrder.customer}</p>
                <p className="text-[#726e63]">{selectedOrder.email}</p>
                <p className="text-[#726e63] mt-1">{selectedOrder.address}</p>
              </div>

              <div>
                <h5 className="font-extrabold uppercase text-[#726e63] text-[10px] mb-1">
                  Purchased Items
                </h5>
                <div className="bg-[#f1ede6] p-3 rounded border border-[#ded6c4] font-bold text-[#1b3b2b] flex justify-between">
                  <span>{selectedOrder.items}</span>
                  <span>LKR {selectedOrder.total.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-[#ded6c4] text-sm font-bold">
                <span>Total Amount:</span>
                <span className="text-[#1b3b2b] heading-font">
                  LKR {selectedOrder.total.toLocaleString()}
                </span>
              </div>

              {/* Status Update Actions */}
              <div className="pt-3 border-t border-[#ded6c4]">
                <h5 className="font-extrabold uppercase text-[#726e63] text-[10px] mb-2">
                  Update Fulfillment Status
                </h5>
                <div className="flex flex-wrap gap-2">
                  {selectedOrder.status === "PENDING" && (
                    <>
                      <button
                        disabled={updatingOrderStatus}
                        onClick={() => updateOrderStatus(selectedOrder.id, "PROCESSING")}
                        className="px-3 py-1.5 bg-sky-800 text-white font-extrabold text-[10px] uppercase rounded hover:bg-sky-900"
                      >
                        Mark Processing
                      </button>
                      <button
                        disabled={updatingOrderStatus}
                        onClick={() => updateOrderStatus(selectedOrder.id, "CANCELED")}
                        className="px-3 py-1.5 bg-red-800 text-white font-extrabold text-[10px] uppercase rounded hover:bg-red-900"
                      >
                        Cancel Order
                      </button>
                    </>
                  )}
                  {selectedOrder.status === "PROCESSING" && (
                    <>
                      <button
                        disabled={updatingOrderStatus}
                        onClick={() => updateOrderStatus(selectedOrder.id, "SHIPPED")}
                        className="px-3 py-1.5 bg-indigo-800 text-white font-extrabold text-[10px] uppercase rounded hover:bg-indigo-900"
                      >
                        Mark Shipped
                      </button>
                      <button
                        disabled={updatingOrderStatus}
                        onClick={() => updateOrderStatus(selectedOrder.id, "CANCELED")}
                        className="px-3 py-1.5 bg-red-800 text-white font-extrabold text-[10px] uppercase rounded hover:bg-red-900"
                      >
                        Cancel Order
                      </button>
                    </>
                  )}
                  {selectedOrder.status === "SHIPPED" && (
                    <button
                      disabled={updatingOrderStatus}
                      onClick={() => updateOrderStatus(selectedOrder.id, "DELIVERED")}
                      className="px-3 py-1.5 bg-emerald-800 text-white font-extrabold text-[10px] uppercase rounded hover:bg-emerald-900"
                    >
                      Mark Delivered
                    </button>
                  )}
                  {(selectedOrder.status === "DELIVERED" || selectedOrder.status === "CANCELED") && (
                    <span className="text-[10px] font-bold text-[#726e63]">
                      Order is {selectedOrder.status.toLowerCase()} (Final state)
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-[#ded6c4] mt-4">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-1.5 bg-[#1b3b2b] text-[#f1ede6] text-xs font-bold uppercase rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-[#1b3b2b] text-[#f1ede6] px-5 py-3 rounded-lg font-bold text-xs shadow-2xl z-50 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
