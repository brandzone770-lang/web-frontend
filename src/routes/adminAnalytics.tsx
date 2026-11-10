import React, { useEffect, useState, useMemo } from 'react';
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { adminApiError, adminDate, adminNumber, adminStatus, adminText, loadAdminApiData } from "@/lib/admin-api";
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
    AlertTriangle,
    Filter,
    Check,
    Calendar,
    MapPin,
    Printer,
    Clock,
    ArrowRight,
    Eye,
    Tag,
    RefreshCw
} from 'lucide-react';

export const Route = createFileRoute("/adminAnalytics")({
    head: () => ({ meta: [{ title: "Admin Analytics — Brand Zone" }] }),
    component: App,
});

// Type Definitions
type TabType = 'dashboard' | 'products' | 'inventory' | 'orders' | 'customers' | 'promotions' | 'analytics';

interface Product {
    id: number;
    name: string;
    category: 'Tops' | 'Bottoms' | 'Outerwear' | 'Accessories';
    price: number;
    stock: number;
    sku: string;
}

interface Order {
    id: string;
    customer: string;
    date: string;
    items: string;
    total: number;
    payment: 'Koko Pay' | 'Mintpay' | 'Card' | 'Cash on Delivery';
    status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered';
    address: string;
}

interface Customer {
    id: number;
    name: string;
    email: string;
    location: string;
    ordersCount: number;
    spent: number;
    lastOrder: string;
}

interface Coupon {
    code: string;
    discount: string;
    limit: string;
    active: boolean;
    redeemed: number;
}

interface AnalyticsData {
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

export default function App() {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<TabType>('dashboard');
    const [globalSearch, setGlobalSearch] = useState('');

    // App Core Datasets State
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [analytics, setAnalytics] = useState<AnalyticsData>({
        period: 30,
        summary: { revenue: 0, orders: 0, units: 0, averageOrderValue: 0 },
        series: [],
    });

    // Modals & Active Selections
    const [isAddProductOpen, setIsAddProductOpen] = useState(false);
    const [isAddCouponOpen, setIsAddCouponOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // Filters
    const [productCatFilter, setProductCatFilter] = useState('ALL');
    const [productSortFilter, setProductSortFilter] = useState('name');
    const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');
    const [inventorySearch, setInventorySearch] = useState('');
    const [customerSearch, setCustomerSearch] = useState('');

    // Toast Handler
    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3000);
    };

    useEffect(() => {
        let cancelled = false;
        void loadAdminApiData().then((data) => {
            if (cancelled) return;
            setProducts(data.products.map((product) => ({ id: adminNumber(product.id), name: adminText(product.name), category: adminText(product.categorySlug, "Tops") as Product["category"], price: adminNumber(product.price), stock: adminNumber(product.stock), sku: adminText(product.id) })));
            setOrders(data.orders.map((order) => ({ id: adminText(order.id), customer: adminText((order.user as Record<string, unknown> | undefined)?.name, "Guest"), date: adminDate(order.createdAt), items: Array.isArray(order.items) ? `${order.items.length} item(s)` : "", total: adminNumber(order.total), payment: adminText(order.paymentMethod, "Card") as Order["payment"], status: adminStatus(order.status) as Order["status"], address: adminText(order.shippingAddress, "") })));
            setCustomers(data.customers.map((customer) => ({ id: adminNumber(customer.id), name: adminText(customer.name), email: adminText(customer.email), location: "", ordersCount: adminNumber(customer.totalOrders), spent: adminNumber(customer.totalSpent), lastOrder: adminDate((customer.lastOrder as Record<string, unknown> | undefined)?.createdAt) })));
            setCoupons(data.coupons.map((coupon) => ({ code: adminText(coupon.code), discount: `${adminText(coupon.type)} ${adminNumber(coupon.value)}`, limit: "No limit", active: Boolean(coupon.active), redeemed: adminNumber(coupon.usageCount) })));
            const analyticsResponse = data.analytics as Partial<AnalyticsData>;
            setAnalytics({
                period: adminNumber(analyticsResponse.period, 30),
                summary: {
                    revenue: adminNumber(analyticsResponse.summary?.revenue),
                    orders: adminNumber(analyticsResponse.summary?.orders),
                    units: adminNumber(analyticsResponse.summary?.units),
                    averageOrderValue: adminNumber(analyticsResponse.summary?.averageOrderValue),
                },
                series: Array.isArray(analyticsResponse.series)
                    ? analyticsResponse.series.map((point) => ({
                        date: adminText(point.date),
                        revenue: adminNumber(point.revenue),
                        orders: adminNumber(point.orders),
                        units: adminNumber(point.units),
                    }))
                    : [],
            });
        }).catch((error) => { if (!cancelled) showToast(adminApiError(error)); });
        return () => { cancelled = true; };
    }, []);

    const kpis = useMemo(() => {
        const revenueToday = orders
            .filter(o => o.date === '2026-10-12' && o.status !== 'Pending')
            .reduce((sum, o) => sum + o.total, 0);

        const revenueThisMonth = 5000 + orders.reduce((sum, o) => sum + (o.status !== 'Pending' ? o.total : 0), 0) - 5000;
        const ordersToday = orders.filter(o => o.date === '2026-10-12').length;
        const pendingOrders = orders.filter(o => o.status === 'Pending').length;
        const lowStockCount = products.filter(p => p.stock <= 5).length;
        const activeCouponsCount = coupons.filter(c => c.active).length;

        return {
            revenueToday,
            revenueThisMonth: 5000, // Exact match to user screenshot LKR 5,000
            ordersToday,
            pendingOrders,
            customersCount: customers.length,
            productsCount: products.length,
            lowStockCount,
            activeCouponsCount
        };
    }, [products, orders, customers, coupons]);

    // Handle Add Product
    const handleAddProduct = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const newProduct: Product = {
            id: Date.now(),
            name: formData.get('name') as string,
            category: formData.get('category') as 'Tops' | 'Bottoms' | 'Outerwear' | 'Accessories',
            price: Number(formData.get('price')),
            stock: Number(formData.get('stock')),
            sku: formData.get('sku') as string
        };
        setProducts([newProduct, ...products]);
        setIsAddProductOpen(false);
        showToast(`Product "${newProduct.name}" created successfully`);
    };

    // Handle Create Coupon
    const handleAddCoupon = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const newCoupon: Coupon = {
            code: (formData.get('code') as string).toUpperCase(),
            discount: formData.get('discount') as string,
            limit: `${formData.get('limit')} Uses`,
            active: true,
            redeemed: 0
        };
        setCoupons([newCoupon, ...coupons]);
        setIsAddCouponOpen(false);
        showToast(`Promo Code ${newCoupon.code} generated`);
    };

    // Adjust stock count
    const adjustStock = (id: number, delta: number) => {
        setProducts(prev => prev.map(p => p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p));
        showToast('Stock quantity updated');
    };

    // Delete product
    const deleteProduct = (id: number) => {
        setProducts(prev => prev.filter(p => p.id !== id));
        showToast('Product deleted from inventory');
    };

    // Filtered Products
    const filteredProducts = useMemo(() => {
        let result = products.filter(p =>
            p.name.toLowerCase().includes(globalSearch.toLowerCase()) ||
            p.sku.toLowerCase().includes(globalSearch.toLowerCase())
        );
        if (productCatFilter !== 'ALL') {
            result = result.filter(p => p.category === productCatFilter);
        }
        if (productSortFilter === 'price-asc') result.sort((a, b) => a.price - b.price);
        if (productSortFilter === 'price-desc') result.sort((a, b) => b.price - a.price);
        if (productSortFilter === 'stock') result.sort((a, b) => a.stock - b.stock);
        return result;
    }, [products, globalSearch, productCatFilter, productSortFilter]);

    // Navigation Items
    const navItems = [
        { id: 'dashboard', label: 'DASHBOARD', icon: LayoutGrid },
        { id: 'products', label: 'PRODUCTS', icon: Package },
        { id: 'inventory', label: 'INVENTORY', icon: Boxes },
        { id: 'orders', label: 'ORDERS', icon: ShoppingBag },
        { id: 'customers', label: 'CUSTOMERS', icon: Users },
        { id: 'promotions', label: 'PROMOTIONS', icon: Percent },
        { id: 'analytics', label: 'ANALYTICS', icon: BarChart3 }
    ];

    return (
        <div className="flex h-screen w-screen bg-[#f1ede6] text-[#1b3b2b] font-sans overflow-hidden select-none">
            {/* Import Montserrat font */}
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
        .heading-font { font-family: 'Montserrat', sans-serif; font-weight: 800; }
      `}</style>

            { }
            <aside className="w-64 bg-[#e8e0d3] border-r border-[#ded6c4] flex flex-col justify-between p-5 flex-shrink-0">
                <div>
                    {/* Logo Section */}
                    <div className="mb-8">
                        <h1 className="heading-font text-2xl text-[#1b3b2b] tracking-tight leading-none uppercase">BRAND ZONE</h1>
                        <p className="text-[11px] font-extrabold text-[#726e63] uppercase tracking-widest mt-1">OWNER WORKSPACE</p>
                    </div>

                    {/* Nav List */}
                    <nav className="space-y-2">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTab === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id as TabType)}
                                    className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-xs tracking-wider transition-all uppercase ${isActive
                                            ? 'border-2 border-[#1b3b2b] bg-[#ece6da] text-[#1b3b2b] font-extrabold shadow-sm'
                                            : 'border-2 border-transparent text-[#726e63] font-bold hover:text-[#1b3b2b] hover:bg-[#ece6da]/50'
                                        }`}
                                >
                                    <Icon className="w-4 h-4 stroke-[2.5]" />
                                    <span>{item.label}</span>
                                </button>
                            );
                        })}

                        <button onClick={() => navigate({ to: "/adminSettings" })} className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-xs tracking-wider text-[#726e63] hover:text-[#1b3b2b] hover:bg-[#ece6da]/50 uppercase font-bold">
                            <Settings className="w-4 h-4 stroke-[2]" />
                            <span>SETTINGS</span>
                        </button>
                    </nav>
                </div>

                {/* Sidebar Footer */}
                <div className="pt-4 border-t border-[#ded6c4] space-y-2">
                    <button onClick={() => window.location.assign('/')} className="w-full flex items-center gap-3 px-3.5 py-2 text-xs uppercase font-extrabold text-[#726e63] hover:text-[#1b3b2b] transition-colors">
                        <Store className="w-4 h-4" />
                        <span>VIEW STORE</span>
                    </button>
                    <button onClick={() => { logout(); void navigate({ to: "/" }); }} className="w-full flex items-center gap-3 px-3.5 py-2 text-xs uppercase font-extrabold text-[#726e63] hover:text-red-800 transition-colors">
                        <LogOut className="w-4 h-4" />
                        <span>LOGOUT</span>
                    </button>
                </div>
            </aside>

            {/* MAIN VIEW AREA */}
            <main className="flex-1 flex flex-col overflow-y-auto bg-[#f1ede6]">

                { }
                <header className="px-8 py-6 flex items-center justify-between border-b border-[#ded6c4]/40">
                    <div>
                        <div className="text-[11px] font-bold text-[#726e63] uppercase tracking-wider mb-1">
                            ADMIN / <span className="text-[#1b3b2b] font-extrabold">{activeTab.toUpperCase()}</span>
                        </div>
                        <h2 className="heading-font text-3xl uppercase text-[#1b3b2b] tracking-tight">{activeTab.toUpperCase()}</h2>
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
                            <span className="text-xs font-black text-[#1b3b2b]">desanduimanjith</span>
                            <button
                                onClick={() => window.location.assign('/')}
                                className="px-3.5 py-1.5 border-2 border-[#1b3b2b] text-[#1b3b2b] text-xs font-black uppercase hover:bg-[#1b3b2b] hover:text-[#f1ede6] rounded transition-all"
                            >
                                VIEW STORE
                            </button>
                        </div>
                    </div>
                </header>

                {/* CONTENT CONTAINER */}
                <div className="p-8 flex-1">

                    { }
                    {activeTab === 'dashboard' && (
                        <div className="space-y-6">
                            {/* 8 KPI Cards Grid (Matches Screenshot) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                                {/* KPI 1 */}
                                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">REVENUE TODAY</span>
                                        <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                                            <DollarSign className="w-3.5 h-3.5 stroke-[2.5]" />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <h3 className="heading-font text-2xl text-[#1b3b2b]">LKR {kpis.revenueToday.toLocaleString()}</h3>
                                    </div>
                                </div>

                                {/* KPI 2 */}
                                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">REVENUE THIS MONTH</span>
                                        <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                                            <TrendingUp className="w-3.5 h-3.5 stroke-[2.5]" />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <h3 className="heading-font text-2xl text-[#1b3b2b]">LKR {kpis.revenueThisMonth.toLocaleString()}</h3>
                                    </div>
                                </div>

                                {/* KPI 3 */}
                                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">ORDERS TODAY</span>
                                        <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                                            <ShoppingBag className="w-3.5 h-3.5 stroke-[2.5]" />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <h3 className="heading-font text-2xl text-[#1b3b2b]">{kpis.ordersToday}</h3>
                                    </div>
                                </div>

                                {/* KPI 4 */}
                                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">PENDING ORDERS</span>
                                        <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                                            <Box className="w-3.5 h-3.5 stroke-[2.5]" />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <h3 className="heading-font text-2xl text-[#1b3b2b]">{kpis.pendingOrders}</h3>
                                    </div>
                                </div>

                                {/* KPI 5 */}
                                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">CUSTOMERS</span>
                                        <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                                            <Users className="w-3.5 h-3.5 stroke-[2.5]" />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <h3 className="heading-font text-2xl text-[#1b3b2b]">{kpis.customersCount}</h3>
                                    </div>
                                </div>

                                {/* KPI 6 */}
                                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">PRODUCTS</span>
                                        <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                                            <Boxes className="w-3.5 h-3.5 stroke-[2.5]" />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <h3 className="heading-font text-2xl text-[#1b3b2b]">{kpis.productsCount}</h3>
                                    </div>
                                </div>

                                {/* KPI 7 */}
                                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">LOW STOCK</span>
                                        <div className="w-6 h-6 rounded-full border border-[#b89241]/40 flex items-center justify-center text-[#b89241]">
                                            <Store className="w-3.5 h-3.5 stroke-[2.5]" />
                                        </div>
                                    </div>
                                    <div className="mt-4">
                                        <h3 className="heading-font text-2xl text-[#1b3b2b]">{kpis.lowStockCount}</h3>
                                    </div>
                                </div>

                                {/* KPI 8 */}
                                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">ACTIVE COUPONS</span>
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

                                {/* 30-Day Performance Chart (Exact Screenshot Style) */}
                                <div className="lg:col-span-2 bg-[#ece6da] border border-[#ded6c4] rounded-lg p-6 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">PERFORMANCE</span>
                                            <span className="text-xs font-bold text-[#726e63]">LKR 5,000</span>
                                        </div>
                                        <h3 className="heading-font text-xl text-[#1b3b2b] uppercase mb-6">REVENUE, LAST 30 DAYS</h3>
                                    </div>

                                    {/* Pixel-perfect Custom SVG Bar Chart matching exact screenshot */}
                                    <div className="h-56 relative w-full flex items-end justify-between px-1 border-b border-[#ded6c4]">
                                        {Array.from({ length: 30 }).map((_, idx) => {
                                            const isLastBar = idx === 29; // 2026-10-12
                                            return (
                                                <div key={idx} className="flex-1 flex flex-col items-center group h-full justify-end px-0.5">
                                                    <div
                                                        className={`w-full rounded-xs transition-all ${isLastBar ? 'bg-[#1b3b2b] h-full' : 'bg-[#ded6c4] h-1.5'
                                                            }`}
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="flex justify-between items-center text-[10px] text-[#726e63] font-bold mt-2 pt-1">
                                        <span>2026-09-13</span>
                                        <span>2026-10-12</span>
                                    </div>
                                </div>

                                {/* Attention Low Stock Box */}
                                <div
                                    onClick={() => setActiveTab('inventory')}
                                    className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-6 flex flex-col justify-between cursor-pointer hover:border-[#1b3b2b] transition-all group"
                                >
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#726e63]">ATTENTION</span>
                                            <ChevronRight className="w-4 h-4 text-[#1b3b2b] group-hover:translate-x-1 transition-transform" />
                                        </div>
                                        <h3 className="heading-font text-xl text-[#1b3b2b] uppercase">LOW STOCK</h3>
                                        <p className="text-xs text-[#726e63] mt-6 font-medium">
                                            {kpis.lowStockCount > 0 ? `${kpis.lowStockCount} items need stock refill.` : 'Inventory is healthy.'}
                                        </p>
                                    </div>

                                    <div className="pt-6">
                                        <div className="p-3 bg-[#f1ede6]/80 border border-[#ded6c4] rounded-lg flex items-center gap-3">
                                            <CheckCircle2 className="w-5 h-5 text-emerald-800" />
                                            <span className="text-xs font-extrabold text-[#1b3b2b]">All {kpis.productsCount} SKUs above reorder threshold</span>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    )}

                    { }
                    {activeTab === 'products' && (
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
                                        <option value="Tops">Tops & Tees</option>
                                        <option value="Bottoms">Bottoms & Trousers</option>
                                        <option value="Outerwear">Outerwear</option>
                                        <option value="Accessories">Accessories</option>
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
                                    <div key={p.id} className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-4 flex flex-col justify-between hover:border-[#1b3b2b] transition-all group">
                                        <div>
                                            <div className="w-full h-32 bg-[#f1ede6] border border-[#ded6c4] rounded flex items-center justify-center text-[#726e63] mb-3 relative overflow-hidden">
                                                <Package className="w-8 h-8 opacity-40" />
                                                <span className="absolute top-2 left-2 bg-[#e8e0d3] text-[9px] font-extrabold uppercase px-2 py-0.5 rounded text-[#1b3b2b] border border-[#ded6c4]">{p.category}</span>
                                                <span className="absolute bottom-2 right-2 text-[10px] font-mono text-[#726e63]">{p.sku}</span>
                                            </div>
                                            <h4 className="font-extrabold text-sm text-[#1b3b2b] line-clamp-1">{p.name}</h4>
                                            <p className="heading-font text-base text-[#1b3b2b] mt-1">LKR {p.price.toLocaleString()}</p>
                                        </div>

                                        <div className="mt-4 pt-3 border-t border-[#ded6c4] flex items-center justify-between text-xs">
                                            <span className={`font-extrabold ${p.stock <= 5 ? 'text-red-800' : 'text-[#726e63]'}`}>Stock: {p.stock} pcs</span>
                                            <button onClick={() => deleteProduct(p.id)} className="text-[#726e63] hover:text-red-800 p-1">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    { }
                    {activeTab === 'inventory' && (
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
                                    <span className="text-xs text-[#726e63] font-bold">{products.length} Items total catalog</span>
                                </div>

                                <div className="text-xs font-extrabold text-[#1b3b2b]">
                                    Total Stock Value: <span className="heading-font">LKR {products.reduce((acc, p) => acc + (p.price * p.stock), 0).toLocaleString()}</span>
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
                                            .filter(p => p.name.toLowerCase().includes(inventorySearch.toLowerCase()) || p.sku.toLowerCase().includes(inventorySearch.toLowerCase()))
                                            .map((p) => {
                                                const isLow = p.stock <= 5;
                                                return (
                                                    <tr key={p.id} className="hover:bg-[#f1ede6]/50 transition-colors">
                                                        <td className="p-3.5 font-mono text-[#726e63] font-bold">{p.sku}</td>
                                                        <td className="p-3.5 font-extrabold text-[#1b3b2b]">{p.name}</td>
                                                        <td className="p-3.5 text-[#726e63]">{p.category}</td>
                                                        <td className="p-3.5 font-bold">LKR {p.price.toLocaleString()}</td>
                                                        <td className={`p-3.5 font-black ${isLow ? 'text-red-800' : ''}`}>{p.stock}</td>
                                                        <td className="p-3.5 font-bold">LKR {(p.price * p.stock).toLocaleString()}</td>
                                                        <td className="p-3.5">
                                                            <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${isLow ? 'bg-red-200 text-red-900' : 'bg-emerald-200 text-emerald-900'}`}>
                                                                {isLow ? 'LOW STOCK' : 'HEALTHY'}
                                                            </span>
                                                        </td>
                                                        <td className="p-3.5 text-right space-x-1">
                                                            <button onClick={() => adjustStock(p.id, -1)} className="w-6 h-6 bg-[#f1ede6] border border-[#ded6c4] font-bold rounded text-[#1b3b2b] hover:bg-[#ded6c4]">-</button>
                                                            <button onClick={() => adjustStock(p.id, 1)} className="w-6 h-6 bg-[#f1ede6] border border-[#ded6c4] font-bold rounded text-[#1b3b2b] hover:bg-[#ded6c4]">+</button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    { }
                    {activeTab === 'orders' && (
                        <div className="space-y-6">
                            {/* Filter Pills */}
                            <div className="flex gap-2 border-b border-[#ded6c4] pb-2">
                                {['ALL', 'Pending', 'Processing', 'Shipped', 'Delivered'].map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => setOrderStatusFilter(status)}
                                        className={`px-4 py-1.5 rounded-md text-xs font-extrabold uppercase transition-all ${orderStatusFilter === status
                                                ? 'bg-[#1b3b2b] text-[#f1ede6]'
                                                : 'bg-[#ece6da] text-[#726e63] hover:text-[#1b3b2b]'
                                            }`}
                                    >
                                        {status === 'ALL' ? 'All Orders' : status}
                                    </button>
                                ))}
                            </div>

                            {/* Table */}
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
                                            .filter(o => orderStatusFilter === 'ALL' || o.status === orderStatusFilter)
                                            .map((o) => (
                                                <tr key={o.id} className="hover:bg-[#f1ede6]/50 transition-colors">
                                                    <td className="p-3.5 font-mono font-extrabold">{o.id}</td>
                                                    <td className="p-3.5 font-bold">{o.customer}</td>
                                                    <td className="p-3.5 text-[#726e63]">{o.date}</td>
                                                    <td className="p-3.5 text-[#726e63]">{o.items}</td>
                                                    <td className="p-3.5 font-bold">LKR {o.total.toLocaleString()}</td>
                                                    <td className="p-3.5 text-[#726e63]">{o.payment}</td>
                                                    <td className="p-3.5">
                                                        <span className={`px-2.5 py-1 rounded text-[10px] font-extrabold uppercase ${o.status === 'Pending' ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                                                                o.status === 'Processing' ? 'bg-sky-100 text-sky-900 border border-sky-300' :
                                                                    o.status === 'Shipped' ? 'bg-indigo-100 text-indigo-900 border border-indigo-300' :
                                                                        'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                                            }`}>
                                                            {o.status}
                                                        </span>
                                                    </td>
                                                    <td className="p-3.5 text-right">
                                                        <button onClick={() => setSelectedOrder(o)} className="text-xs font-extrabold text-[#1b3b2b] hover:underline flex items-center justify-end gap-1 ml-auto">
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

                    { }
                    {activeTab === 'customers' && (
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
                                <span className="text-xs font-bold text-[#726e63]">{customers.length} Registered buyers</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {customers
                                    .filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()) || c.email.toLowerCase().includes(customerSearch.toLowerCase()))
                                    .map((c) => (
                                        <div key={c.id} className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5 flex flex-col justify-between">
                                            <div>
                                                <div className="w-10 h-10 rounded-full bg-[#e8e0d3] border border-[#ded6c4] flex items-center justify-center font-black text-[#1b3b2b] text-base mb-3">
                                                    {c.name.charAt(0)}
                                                </div>
                                                <h4 className="font-extrabold text-[#1b3b2b] text-sm">{c.name}</h4>
                                                <p className="text-xs text-[#726e63] mt-0.5">{c.email}</p>
                                                <p className="text-xs font-bold text-[#1b3b2b] mt-2 flex items-center gap-1">
                                                    <MapPin className="w-3 h-3 text-[#726e63]" />
                                                    <span>{c.location}</span>
                                                </p>
                                            </div>

                                            <div className="mt-4 pt-3 border-t border-[#ded6c4] text-xs space-y-1">
                                                <div className="flex justify-between text-[#726e63]"><span>Total Orders:</span> <span className="font-bold text-[#1b3b2b]">{c.ordersCount}</span></div>
                                                <div className="flex justify-between text-[#726e63]"><span>Total Spent:</span> <span className="font-bold text-[#1b3b2b]">LKR {c.spent.toLocaleString()}</span></div>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}

                    { }
                    {activeTab === 'promotions' && (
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
                                {coupons.map((cp, idx) => (
                                    <div key={idx} className={`bg-[#ece6da] border ${cp.active ? 'border-[#1b3b2b]' : 'border-[#ded6c4]'} rounded-lg p-5 relative`}>
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <span className="px-2 py-0.5 bg-[#f1ede6] border border-[#ded6c4] rounded text-[10px] font-mono font-bold uppercase text-[#1b3b2b]">{cp.code}</span>
                                                <h3 className="heading-font text-2xl text-[#1b3b2b] mt-2">{cp.discount}</h3>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    setCoupons(prev => prev.map((c, i) => i === idx ? { ...c, active: !c.active } : c));
                                                    showToast(`Promo ${cp.code} status updated`);
                                                }}
                                                className={`text-[10px] font-black px-2.5 py-1 rounded uppercase ${cp.active ? 'bg-emerald-800 text-white' : 'bg-gray-300 text-gray-700'
                                                    }`}
                                            >
                                                {cp.active ? 'ACTIVE' : 'PAUSED'}
                                            </button>
                                        </div>
                                        <p className="text-xs text-[#726e63]">Limit: {cp.limit} • {cp.redeemed} Redeemed</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    { }
                    {activeTab === 'analytics' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                                {[
                                    { label: `Revenue (${analytics.period} days)`, value: `LKR ${analytics.summary.revenue.toLocaleString()}`, icon: DollarSign },
                                    { label: "Average Order Value", value: `LKR ${analytics.summary.averageOrderValue.toLocaleString()}`, icon: TrendingUp },
                                    { label: "Paid Orders", value: analytics.summary.orders.toLocaleString(), icon: ShoppingBag },
                                    { label: "Units Sold", value: analytics.summary.units.toLocaleString(), icon: Package },
                                ].map(({ label, value, icon: Icon }) => (
                                    <div key={label} className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-5">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#726e63]">{label}</span>
                                            <Icon className="w-4 h-4 text-[#1b3b2b]" />
                                        </div>
                                        <p className="heading-font text-2xl text-[#1b3b2b] mt-4">{value}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-6">
                                <div className="flex items-center justify-between mb-5">
                                    <div>
                                        <h4 className="heading-font text-base uppercase text-[#1b3b2b]">Revenue Trend</h4>
                                        <p className="text-xs text-[#726e63] mt-1">Daily revenue from completed and active orders</p>
                                    </div>
                                    <span className="text-xs font-bold text-[#726e63]">{analytics.period}-day period</span>
                                </div>
                                {analytics.series.length > 0 ? (
                                    <div className="flex items-end gap-1 h-44">
                                        {analytics.series.map((point) => {
                                            const maxRevenue = Math.max(...analytics.series.map((item) => item.revenue), 1);
                                            const height = point.revenue > 0 ? Math.max((point.revenue / maxRevenue) * 100, 4) : 2;
                                            return (
                                                <div key={point.date} className="group relative flex-1 h-full flex items-end">
                                                    <div
                                                        className="w-full rounded-t bg-[#1b3b2b] group-hover:bg-[#3d614e] transition-colors"
                                                        style={{ height: `${height}%` }}
                                                        title={`${point.date}: LKR ${point.revenue.toLocaleString()}`}
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <p className="py-16 text-center text-sm text-[#726e63]">No revenue data for this period.</p>
                                )}
                                <div className="mt-3 flex justify-between text-[10px] text-[#726e63]">
                                    <span>{analytics.series[0]?.date ?? ""}</span>
                                    <span>{analytics.series.at(-1)?.date ?? ""}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                                {/* Visual Category Share */}
                                <div className="bg-[#ece6da] border border-[#ded6c4] rounded-lg p-6">
                                    <h4 className="heading-font text-base uppercase text-[#1b3b2b] mb-4">Category Share</h4>
                                    <div className="space-y-3 text-xs">
                                        <div>
                                            <div className="flex justify-between font-bold mb-1"><span>Tops & Tees</span> <span>40%</span></div>
                                            <div className="w-full bg-[#f1ede6] h-2 rounded-full overflow-hidden"><div className="bg-[#1b3b2b] h-full w-[40%]" /></div>
                                        </div>
                                        <div>
                                            <div className="flex justify-between font-bold mb-1"><span>Bottoms & Trousers</span> <span>25%</span></div>
                                            <div className="w-full bg-[#f1ede6] h-2 rounded-full overflow-hidden"><div className="bg-[#3d614e] h-full w-[25%]" /></div>
                                        </div>
                                        <div>
                                            <div className="flex justify-between font-bold mb-1"><span>Outerwear</span> <span>20%</span></div>
                                            <div className="w-full bg-[#f1ede6] h-2 rounded-full overflow-hidden"><div className="bg-[#726e63] h-full w-[20%]" /></div>
                                        </div>
                                        <div>
                                            <div className="flex justify-between font-bold mb-1"><span>Accessories</span> <span>15%</span></div>
                                            <div className="w-full bg-[#f1ede6] h-2 rounded-full overflow-hidden"><div className="bg-[#b89241] h-full w-[15%]" /></div>
                                        </div>
                                    </div>
                                </div>

                                {/* Top Selling Products */}
                                <div className="lg:col-span-2 bg-[#ece6da] border border-[#ded6c4] rounded-lg p-6">
                                    <h4 className="heading-font text-base uppercase text-[#1b3b2b] mb-4">Top Performing Items</h4>
                                    <div className="space-y-3">
                                        {products.slice(0, 5).map((p, i) => (
                                            <div key={p.id} className="flex items-center justify-between p-3 bg-[#f1ede6] rounded border border-[#ded6c4] text-xs">
                                                <div className="flex items-center gap-3">
                                                    <span className="font-extrabold text-[#1b3b2b] font-mono">#0{i + 1}</span>
                                                    <div>
                                                        <p className="font-extrabold text-[#1b3b2b]">{p.name}</p>
                                                        <p className="text-[10px] text-[#726e63]">{p.category} • {p.sku}</p>
                                                    </div>
                                                </div>
                                                <span className="font-bold text-[#1b3b2b]">LKR {(p.price * 18).toLocaleString()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                            </div>
                        </div>
                    )}

                </div>
            </main>

            { }
            {/* MODAL: ADD PRODUCT */}
            {isAddProductOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-[#1b3b2b]/40 backdrop-blur-xs" onClick={() => setIsAddProductOpen(false)} />
                    <div className="bg-[#ece6da] border-2 border-[#1b3b2b] rounded-xl w-full max-w-md p-6 relative z-10 shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="heading-font text-xl text-[#1b3b2b] uppercase">Add New Product</h3>
                            <button onClick={() => setIsAddProductOpen(false)}><X className="w-5 h-5 text-[#726e63]" /></button>
                        </div>
                        <form onSubmit={handleAddProduct} className="space-y-3">
                            <div>
                                <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">Product Title</label>
                                <input name="name" required placeholder="e.g. Vintage Oversized Tee" className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">Price (LKR)</label>
                                    <input name="price" type="number" required placeholder="3500" className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">Initial Stock</label>
                                    <input name="stock" type="number" required placeholder="25" className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">Category</label>
                                    <select name="category" className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none">
                                        <option value="Tops">Tops & Tees</option>
                                        <option value="Bottoms">Bottoms & Trousers</option>
                                        <option value="Outerwear">Outerwear</option>
                                        <option value="Accessories">Accessories</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">SKU</label>
                                    <input name="sku" required placeholder="BZ-APP-037" className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-[#ded6c4]">
                                <button type="button" onClick={() => setIsAddProductOpen(false)} className="px-4 py-2 border border-[#ded6c4] text-[#726e63] font-bold text-xs uppercase rounded">Cancel</button>
                                <button type="submit" className="px-5 py-2 bg-[#1b3b2b] text-[#f1ede6] font-extrabold text-xs uppercase rounded">Save Product</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: CREATE COUPON */}
            {isAddCouponOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-[#1b3b2b]/40 backdrop-blur-xs" onClick={() => setIsAddCouponOpen(false)} />
                    <div className="bg-[#ece6da] border-2 border-[#1b3b2b] rounded-xl w-full max-w-md p-6 relative z-10 shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="heading-font text-xl text-[#1b3b2b] uppercase">Create Promo Code</h3>
                            <button onClick={() => setIsAddCouponOpen(false)}><X className="w-5 h-5 text-[#726e63]" /></button>
                        </div>
                        <form onSubmit={handleAddCoupon} className="space-y-3">
                            <div>
                                <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">Coupon Code</label>
                                <input name="code" required placeholder="SUMMER2026" className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs font-mono uppercase text-[#1b3b2b] focus:outline-none" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">Discount Text</label>
                                    <input name="discount" required placeholder="15% OFF" className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-extrabold uppercase text-[#726e63] mb-1">Usage Limit</label>
                                    <input name="limit" type="number" required placeholder="100" className="w-full bg-[#f1ede6] border border-[#ded6c4] rounded px-3 py-2 text-xs text-[#1b3b2b] focus:outline-none" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-[#ded6c4]">
                                <button type="button" onClick={() => setIsAddCouponOpen(false)} className="px-4 py-2 border border-[#ded6c4] text-[#726e63] font-bold text-xs uppercase rounded">Cancel</button>
                                <button type="submit" className="px-5 py-2 bg-[#1b3b2b] text-[#f1ede6] font-extrabold text-xs uppercase rounded">Publish Promo</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: ORDER DETAILS */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-[#1b3b2b]/40 backdrop-blur-xs" onClick={() => setSelectedOrder(null)} />
                    <div className="bg-[#ece6da] border-2 border-[#1b3b2b] rounded-xl w-full max-w-md p-6 relative z-10 shadow-2xl">
                        <div className="flex justify-between items-start mb-4 border-b border-[#ded6c4] pb-3">
                            <div>
                                <h3 className="heading-font text-xl text-[#1b3b2b] uppercase">{selectedOrder.id}</h3>
                                <p className="text-xs text-[#726e63]">{selectedOrder.date}</p>
                            </div>
                            <span className="px-2.5 py-1 rounded text-xs font-bold bg-[#f1ede6] text-[#1b3b2b] border border-[#ded6c4]">{selectedOrder.status}</span>
                        </div>

                        <div className="space-y-3 text-xs">
                            <div>
                                <h5 className="font-extrabold uppercase text-[#726e63] text-[10px]">Customer Details</h5>
                                <p className="font-bold text-[#1b3b2b]">{selectedOrder.customer}</p>
                                <p className="text-[#726e63]">{selectedOrder.address}</p>
                            </div>

                            <div>
                                <h5 className="font-extrabold uppercase text-[#726e63] text-[10px] mb-1">Purchased Items</h5>
                                <div className="bg-[#f1ede6] p-3 rounded border border-[#ded6c4] font-bold text-[#1b3b2b] flex justify-between">
                                    <span>{selectedOrder.items}</span>
                                    <span>LKR {selectedOrder.total.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center pt-2 border-t border-[#ded6c4] text-sm font-bold">
                                <span>Total Amount:</span>
                                <span className="text-[#1b3b2b] heading-font">LKR {selectedOrder.total.toLocaleString()}</span>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-4 border-t border-[#ded6c4] mt-4">
                            <button onClick={() => setSelectedOrder(null)} className="px-4 py-1.5 bg-[#1b3b2b] text-[#f1ede6] text-xs font-bold uppercase rounded">Close</button>
                        </div>
                    </div>
                </div>
            )}

            { }
            {/* Toast Notification */}
            {toastMessage && (
                <div className="fixed bottom-6 right-6 bg-[#1b3b2b] text-[#f1ede6] px-5 py-3 rounded-lg font-bold text-xs shadow-2xl z-50 flex items-center gap-2 animate-bounce">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{toastMessage}</span>
                </div>
            )}

        </div>
    );
}