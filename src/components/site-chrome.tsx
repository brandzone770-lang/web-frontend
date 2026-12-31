import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import {
  Menu,
  Phone,
  ShoppingBag,
  Heart,
  User,
  Instagram,
  Facebook,
  Mail,
  MapPin,
  Search,
  ChevronDown,
  ArrowRight,
  ImageOff,
  X,
} from "lucide-react";
import { useCart, useAuth, useWishlist } from "@/lib/store";
import { api } from "@/lib/api";
import { getCategories, type Category } from "@/lib/categories";
import { COLLECTIONS, formatPrice, type Product } from "@/lib/catalog";
import { getProducts } from "@/lib/products";
import { useStorefrontData } from "@/lib/storefront-state";
import { useEffect, useMemo, useRef, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";

const FACEBOOK_URL = "https://web.facebook.com/profile.php?id=100063809161220";
const INSTAGRAM_URL = "https://www.instagram.com/brand.zone87/";

export function SiteNav() {
  const { count } = useCart();
  const wl = useWishlist();
  const { user } = useAuth();
  const { data: storefront } = useStorefrontData();
  const settings = storefront?.settings;
  const routerState = useRouterState();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState<Category[]>([]);
  const [departmentsOpen, setDepartmentsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCatalog, setSearchCatalog] = useState<Product[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const departmentsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getCategories()
      .then((items) => setDepartments(items.filter((item) => !item.parentId)))
      .catch(() => setDepartments([]));
  }, []);

  useEffect(() => {
    if (!departmentsOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (departmentsRef.current && !departmentsRef.current.contains(event.target as Node)) {
        setDepartmentsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDepartmentsOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [departmentsOpen]);

  useEffect(() => {
    if (!searchOpen || searchCatalog.length > 0) return;
    let cancelled = false;
    setSearchLoading(true);
    getProducts()
      .then((items) => {
        if (!cancelled) setSearchCatalog(items);
      })
      .catch(() => {
        if (!cancelled) setSearchCatalog([]);
      })
      .finally(() => {
        if (!cancelled) setSearchLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [searchOpen, searchCatalog.length]);

  const searchSuggestions = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (trimmed.length < 2) return [];
    return searchCatalog
      .filter(
        (item) =>
          item.name.toLowerCase().includes(trimmed) ||
          item.meta.toLowerCase().includes(trimmed) ||
          item.categorySlug.toLowerCase().includes(trimmed) ||
          item.gender.toLowerCase().includes(trimmed),
      )
      .slice(0, 5);
  }, [searchCatalog, searchQuery]);

  const departmentColumns = useMemo(() => {
    const defs = [
      { slug: "men" as const, title: "Men's Floor", route: "/men" as const, categoryRoute: "/men/$category" as const },
      { slug: "women" as const, title: "Women's Atelier", route: "/women" as const, categoryRoute: "/women/$category" as const },
      { slug: "kids" as const, title: "Little Citizens", route: "/kids" as const, categoryRoute: "/kids/$category" as const },
    ];
    return defs.map((def) => {
      const found = departments.find((d) => d.slug === def.slug);
      return {
        ...def,
        subcategories: (found?.children ?? []).filter((c) => c.active !== false).slice(0, 5),
      };
    });
  }, [departments]);

  const facebookUrl = getExternalUrl(settings?.facebookUrl, FACEBOOK_URL);
  const instagramUrl = getExternalUrl(settings?.instagramUrl, INSTAGRAM_URL);

  return (
    <>
      {/* Top Black Edition Bar */}
      <div className="bg-[#101010] text-[#FFFFFF] border-b border-white/10 text-[11px] font-medium tracking-wide">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-white/85 font-semibold tracking-wider uppercase truncate">
              {settings?.storeName || "Brand Zone"} • Makola Flagship
            </span>
          </div>

          <div className="flex items-center gap-4 text-white/80">
            <div className="hidden md:flex items-center gap-3">
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="hover:text-[#FFD000] transition-colors"
              >
                <Facebook className="w-3.5 h-3.5" />
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="hover:text-[#FFD000] transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
            </div>

            <span className="hidden md:inline-block w-px h-3 bg-white/20" />

            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 hover:text-[#FFD000] transition-colors font-semibold"
            >
              <MapPin className="w-3.5 h-3.5 text-[#FFD000]" />
              <span>Makola</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <nav className="site-header sticky top-0 z-50 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E5E5E0]">
        <div className="max-w-7xl mx-auto px-6 md:px-8 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="inline-flex items-center group">
            <BrandLogo
              variant="light"
              size="default"
              logoUrl={settings?.logoUrl}
              storeName={settings?.storeName || "Brand Zone"}
            />
          </Link>

          {/* Center Navigation Links */}
          <div className="hidden lg:flex items-center gap-8 text-[13px] font-bold uppercase tracking-wider text-[#111111]">
            <Link to="/" className="relative py-2 hover:text-black transition-colors">
              {({ isActive }) => (
                <>
                  <span>Home</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#FFD000] rounded-full" />
                  )}
                </>
              )}
            </Link>

            {/* Departments Mega-Menu Dropdown */}
            <div
              ref={departmentsRef}
              className="relative py-2 group"
              onMouseEnter={() => setDepartmentsOpen(true)}
              onMouseLeave={() => setDepartmentsOpen(false)}
            >
              <button
                type="button"
                aria-expanded={departmentsOpen}
                aria-haspopup="true"
                onClick={() => setDepartmentsOpen((open) => !open)}
                className="inline-flex items-center gap-1 hover:text-black transition-colors uppercase cursor-pointer"
              >
                <span>Departments</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${
                    departmentsOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {departmentsOpen && (
                <div className="absolute top-full left-0 mt-1 w-[min(640px,90vw)] bg-white border border-[#E5E5E5] shadow-2xl rounded-xl p-6 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="grid grid-cols-3 gap-6">
                    {departmentColumns.map((col) => (
                      <div key={col.slug} className="space-y-2.5">
                        <Link
                          to={col.route}
                          onClick={() => setDepartmentsOpen(false)}
                          className="block text-xs font-black uppercase tracking-wider text-[#101010] pb-2 border-b border-[#E5E5E5] hover:text-[#595959] transition-colors"
                        >
                          {col.title}
                        </Link>
                        <ul className="space-y-1.5">
                          {col.subcategories.length > 0 ? (
                            col.subcategories.map((sub) => (
                              <li key={sub.id}>
                                <Link
                                  to={col.categoryRoute}
                                  params={{ category: sub.slug }}
                                  onClick={() => setDepartmentsOpen(false)}
                                  className="block py-1 text-xs font-semibold normal-case text-[#595959] hover:text-[#101010] transition-colors"
                                >
                                  {sub.name}
                                </Link>
                              </li>
                            ))
                          ) : (
                            <li>
                              <Link
                                to={col.route}
                                onClick={() => setDepartmentsOpen(false)}
                                className="block py-1 text-xs font-semibold normal-case text-[#595959] hover:text-[#101010] transition-colors"
                              >
                                Explore {col.title}
                              </Link>
                            </li>
                          )}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-4">
                      {COLLECTIONS.slice(0, 3).map((c) => (
                        <Link
                          key={c.slug}
                          to="/collections/$slug"
                          params={{ slug: c.slug }}
                          onClick={() => setDepartmentsOpen(false)}
                          className="text-[11px] font-bold uppercase tracking-wider text-[#595959] hover:text-[#101010] transition-colors"
                        >
                          {c.name}
                        </Link>
                      ))}
                    </div>
                    <Link
                      to="/new-arrivals"
                      onClick={() => setDepartmentsOpen(false)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-[11px] font-black uppercase tracking-wider text-[#101010] bg-[#FDC600] rounded-full hover:bg-[#101010] hover:text-white transition-colors"
                    >
                      <span>All New Arrivals</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link to="/collections" className="relative py-2 hover:text-black transition-colors">
              {({ isActive }) => (
                <>
                  <span>Collections</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#FDC600] rounded-full" />
                  )}
                </>
              )}
            </Link>

            <Link to="/new-arrivals" className="relative py-2 hover:text-black transition-colors">
              {({ isActive }) => (
                <>
                  <span>New Arrivals</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#FDC600] rounded-full" />
                  )}
                </>
              )}
            </Link>

            <Link to="/contact" className="relative py-2 hover:text-black transition-colors">
              {({ isActive }) => (
                <>
                  <span>Contact</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#FFD000] rounded-full" />
                  )}
                </>
              )}
            </Link>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2 md:gap-3 text-[#111111]">
            {/* Search Button */}
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Search products"
              aria-expanded={searchOpen}
              className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-[#111111] hover:bg-[#F5F5F2] transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5 stroke-[2.2]" />
            </button>

            {/* Vertical Divider */}
            <span className="w-px h-5 bg-[#E5E5E0] hidden sm:block" />

            {/* Wishlist Icon */}
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="hidden sm:inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-[#111111] hover:bg-[#F5F5F2] transition-colors relative"
            >
              <Heart className="w-5 h-5 stroke-[2.2]" />
              {wl.ids.length > 0 && (
                <span className="absolute top-1 right-1 bg-[#FFD000] text-[#111111] text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center">
                  {wl.ids.length}
                </span>
              )}
            </Link>

            {/* Cart Button */}
            <Link
              to="/cart"
              aria-label="Shopping Cart"
              className="relative min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-[#111111] hover:bg-[#F5F5F2] transition-colors"
            >
              <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
              <span className="absolute top-1 right-1 bg-[#FFD000] text-[#111111] text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center border border-white">
                {count}
              </span>
            </Link>

            {/* Account / User Icon */}
            <Link
              to={user ? "/account" : "/login"}
              aria-label={user ? "Account" : "Sign in"}
              className="hidden sm:inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-[#111111] hover:bg-[#F5F5F2] transition-colors"
            >
              <User className="w-5 h-5 stroke-[2.2]" />
            </Link>

            {/* Mobile Menu Hamburger */}
            <Sheet>
              <SheetTrigger
                className="lg:hidden min-h-11 min-w-11 inline-flex items-center justify-center rounded-full text-[#111111] hover:bg-[#F5F5F2] transition-colors"
                aria-label="Open menu"
              >
                <Menu className="w-6 h-6 stroke-[2.2]" />
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[min(320px,calc(100vw-1rem))] bg-[#FFFFFF] border-l border-[#E5E5E0] p-0 flex flex-col justify-between"
              >
                <div className="flex flex-col h-full">
                  <div className="p-6 border-b border-[#E5E5E0]">
                    <BrandLogo
                      variant="light"
                      size="default"
                      logoUrl={settings?.logoUrl}
                      storeName={settings?.storeName || "Brand Zone"}
                    />
                    <p className="text-[11px] text-[#777777] mt-1.5 font-bold uppercase tracking-widest">
                      Editorial Streetwear
                    </p>
                  </div>

                  <div className="flex-1 p-6 flex flex-col gap-1 overflow-auto">
                    <SheetClose asChild>
                      <Link
                        to="/"
                        className="text-base font-bold uppercase tracking-wider text-[#111111] py-3 border-b border-[#E5E5E0] hover:text-[#FFD000] transition-colors"
                      >
                        Home
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        to="/men"
                        className="text-base font-bold uppercase tracking-wider text-[#111111] py-3 border-b border-[#E5E5E0] hover:text-[#FFD000] transition-colors"
                      >
                        Men's Floor
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        to="/women"
                        className="text-base font-bold uppercase tracking-wider text-[#111111] py-3 border-b border-[#E5E5E0] hover:text-[#FFD000] transition-colors"
                      >
                        Women's Atelier
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        to="/kids"
                        className="text-base font-bold uppercase tracking-wider text-[#111111] py-3 border-b border-[#E5E5E0] hover:text-[#FFD000] transition-colors"
                      >
                        Little Citizens
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        to="/new-arrivals"
                        className="text-base font-bold uppercase tracking-wider text-[#101010] py-3 border-b border-[#E5E5E5] hover:text-[#595959] transition-colors"
                      >
                        New Arrivals
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        to="/collections"
                        className="text-base font-bold uppercase tracking-wider text-[#101010] py-3 border-b border-[#E5E5E5] hover:text-[#595959] transition-colors"
                      >
                        Collections
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        to="/policies"
                        className="text-base font-bold uppercase tracking-wider text-[#101010] py-3 border-b border-[#E5E5E5] hover:text-[#595959] transition-colors"
                      >
                        Delivery & Policies
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        to="/contact"
                        className="text-base font-bold uppercase tracking-wider text-[#101010] py-3 border-b border-[#E5E5E5] hover:text-[#595959] transition-colors"
                      >
                        Contact & Store
                      </Link>
                    </SheetClose>

                    <div className="pt-4 flex flex-col gap-2">
                      <SheetClose asChild>
                        <Link
                          to="/wishlist"
                          className="flex items-center justify-between py-2 text-sm font-bold uppercase text-[#111111] hover:text-[#FFD000]"
                        >
                          <span>Wishlist</span>
                          <span className="bg-[#FFD000] text-[#111111] px-2 py-0.5 rounded-full text-xs font-black">
                            {wl.ids.length}
                          </span>
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link
                          to="/cart"
                          className="flex items-center justify-between py-2 text-sm font-bold uppercase text-[#111111] hover:text-[#FFD000]"
                        >
                          <span>Cart</span>
                          <span className="bg-[#FFD000] text-[#111111] px-2 py-0.5 rounded-full text-xs font-black">
                            {count}
                          </span>
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link
                          to={user ? "/account" : "/login"}
                          className="flex items-center justify-between py-2 text-sm font-bold uppercase text-[#111111] hover:text-[#FFD000]"
                        >
                          <span>{user ? `Account (${user.name})` : "Sign In"}</span>
                          <User className="w-4 h-4" />
                        </Link>
                      </SheetClose>
                    </div>
                  </div>

                  <div className="p-6 border-t border-[#E5E5E0] bg-[#F5F5F2]">
                    <a
                      href={`tel:${(storefront?.settings?.phone || "0760121943").replace(/\s+/g, "")}`}
                      className="flex items-center justify-center gap-2 w-full bg-[#FFD000] text-[#111111] px-4 py-3 font-black uppercase tracking-wider text-xs rounded hover:bg-black hover:text-[#FFD000] transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{storefront?.settings?.phone || "076 0121943"}</span>
                    </a>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Expandable Search Bar with Backend Suggestions */}
        {searchOpen && (
          <div className="border-t border-[#E5E5E5] bg-[#F5F4F0] py-4 px-6 md:px-8 animate-in fade-in slide-in-from-top-2">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-[#595959]" aria-hidden="true" />
                <input
                  type="text"
                  autoFocus
                  aria-label="Search store products"
                  placeholder="Search streetwear, tees, hoodies, departments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setSearchOpen(false);
                    } else if (e.key === "Enter") {
                      setSearchOpen(false);
                      void navigate({ to: "/new-arrivals", search: { q: searchQuery.trim() } });
                    }
                  }}
                  className="flex-1 bg-transparent border-0 text-sm font-medium focus:ring-0 text-[#101010] placeholder:text-[#595959] outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                    className="min-h-11 min-w-11 inline-flex items-center justify-center text-[#595959] hover:text-black cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <Link
                  to="/new-arrivals"
                  search={{ q: searchQuery.trim() }}
                  onClick={() => setSearchOpen(false)}
                  className="inline-flex min-h-11 items-center bg-[#101010] text-[#FDC600] px-5 py-2 text-xs font-bold uppercase tracking-wider rounded hover:bg-black transition-colors"
                >
                  Search
                </Link>
              </div>

              {searchQuery.trim().length >= 2 && (
                <div className="mt-3 pt-3 border-t border-[#E5E5E5]">
                  {searchLoading ? (
                    <p className="text-xs font-display font-bold uppercase tracking-wider text-[#595959] py-2">
                      Searching catalog...
                    </p>
                  ) : searchSuggestions.length > 0 ? (
                    <ul className="divide-y divide-[#E5E5E5] bg-white rounded-xl border border-[#E5E5E5] overflow-hidden">
                      {searchSuggestions.map((item) => (
                        <li key={item.id}>
                          <Link
                            to="/product/$slug"
                            params={{ slug: item.slug }}
                            onClick={() => setSearchOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F5F4F0] transition-colors min-h-11"
                          >
                            {item.img ? (
                              <img
                                src={item.img}
                                alt=""
                                className="w-10 h-10 rounded-lg object-cover bg-[#F5F4F0] shrink-0"
                              />
                            ) : (
                              <span className="w-10 h-10 rounded-lg bg-[#F5F4F0] flex items-center justify-center text-[#595959] shrink-0">
                                <ImageOff className="w-4 h-4" aria-hidden="true" />
                              </span>
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block text-xs font-display font-bold uppercase text-[#101010] truncate">
                                {item.name}
                              </span>
                              <span className="block text-[11px] uppercase tracking-wider text-[#595959]">
                                {item.gender} · {item.categorySlug}
                              </span>
                            </span>
                            <span className="text-xs font-display font-black text-[#101010] shrink-0">
                              {formatPrice(item.price)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#595959] py-2">
                      No quick matches for "{searchQuery.trim()}". Press Search to browse full catalog.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}

export function SiteFooter() {
  const { data: storefront } = useStorefrontData();
  const settings = storefront?.settings;
  const facebookUrl = getExternalUrl(settings?.facebookUrl, FACEBOOK_URL);
  const instagramUrl = getExternalUrl(settings?.instagramUrl, INSTAGRAM_URL);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeError, setSubscribeError] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setSubscribing(true);
    setSubscribeError("");
    try {
      await api.post(
        "/api/users/contact",
        {
          name: "Newsletter Subscriber",
          email: trimmed,
          message: "Newsletter signup from Brand Zone website footer.",
        },
        { auth: false },
      );
      setSubscribed(true);
      setEmail("");
    } catch (error) {
      setSubscribeError(
        error instanceof Error ? error.message : "Unable to subscribe right now. Please try again.",
      );
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="site-footer bg-[#080808] text-white pt-16 pb-8 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        {/* Main 4-column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-16">
          {/* Column 1: Brand & Tagline */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-block">
              <BrandLogo
                variant="dark"
                size="xl"
                logoUrl={settings?.logoUrl}
                storeName={settings?.storeName || "Brand Zone"}
              />
            </Link>
            <p className="text-sm font-semibold tracking-wider text-white/80">
              Fashion. Style. Attitude.
            </p>
            <p className="text-xs text-white/70 leading-relaxed max-w-sm">
              {settings?.description ||
                "A curated streetwear and editorial apparel destination in Makola, Sri Lanka. Built for individuality, comfort, and enduring style."}
            </p>
          </div>

          {/* Column 2: Contact Us */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-white">
              Contact Us
            </h4>
            <ul className="space-y-2.5 text-xs text-white/70">
              <li>
                <a
                  href={`tel:${(settings?.phone || "0760121943").replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#FFD000] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#FFD000]" />
                  <span>{settings?.phone || "076 0121943"}</span>
                </a>
              </li>
              <li>
                <div className="inline-flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FFD000] mt-0.5 shrink-0" />
                  <span>{settings?.address || "74/3/3, Makola South, Makola."}</span>
                </div>
              </li>
              <li>
                <a
                  href={`mailto:${settings?.email || "hello@brandzone.lk"}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#FFD000] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#FFD000]" />
                  <span>{settings?.email || "hello@brandzone.lk"}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Follow Us */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-white">
              Follow Us
            </h4>
            <div className="flex items-center gap-3">
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-11 h-11 rounded-full border border-white/20 flex items-center justify-center text-white/85 hover:bg-[#FFD000] hover:border-[#FFD000] hover:text-[#111111] transition-all"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-11 h-11 rounded-full border border-white/20 flex items-center justify-center text-white/85 hover:bg-[#FFD000] hover:border-[#FFD000] hover:text-[#111111] transition-all"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 4: Stay in the Zone */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-white">
              Stay in the Zone
            </h4>
            <p className="text-xs text-white/75">Get the latest updates and offers.</p>
            {subscribed ? (
              <p role="status" className="text-xs font-bold text-[#FFD000]">✓ Subscribed! Welcome to the Zone.</p>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative flex items-center">
                  <input
                    type="email"
                    required
                    aria-label="Email address for updates"
                    autoComplete="email"
                    placeholder="Your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full min-h-11 bg-[#FFFFFF] text-[#111111] placeholder:text-[#595959] rounded-md px-4 py-2.5 text-xs font-medium pr-14 outline-none focus:ring-2 focus:ring-[#FFD000]"
                  />
                  <button
                    type="submit"
                    disabled={subscribing}
                    aria-label="Subscribe"
                    className="absolute right-1 top-1 bottom-1 min-w-11 bg-[#FFD000] text-[#111111] px-3 rounded-md hover:bg-white transition-colors flex items-center justify-center disabled:opacity-50 cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                  </button>
                </div>
                {subscribeError && (
                  <p role="alert" className="text-xs text-red-400">
                    {subscribeError}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Yellow Horizontal Accent Line */}
        <div className="w-full h-px bg-[#FFD000] opacity-80" />

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] font-medium text-white/70">
          <p>© 2026 {settings?.storeName || "Brand Zone"}. All rights reserved.</p>

          <div className="flex items-center gap-6">
            <a href="/policies#privacyPolicy" className="hover:text-[#FFD000] transition-colors">
              Privacy Policy
            </a>
            <a
              href="/policies#termsAndConditions"
              className="hover:text-[#FFD000] transition-colors"
            >
              Terms & Conditions
            </a>
            <Link to="/contact" className="hover:text-[#FFD000] transition-colors">
              Contact
            </Link>
          </div>

          <div className="inline-flex items-center gap-2">
            <span className="text-white/60">Created by</span>
            <a
              href="https://www.code-ministry.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Code Ministry"
              className="inline-flex items-center transition-opacity hover:opacity-80"
            >
              <img
                src="/code-ministry-logo.png"
                alt="Code Ministry"
                className="h-7 w-auto max-w-[10rem] object-contain"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function getExternalUrl(value: string | undefined, fallback: string) {
  return value && /^https?:\/\//i.test(value) ? value : fallback;
}
