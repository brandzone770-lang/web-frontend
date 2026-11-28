import { Link, useRouterState } from "@tanstack/react-router";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import {
  Menu,
  Phone,
  ShoppingBag,
  Heart,
  User,
  Instagram,
  Facebook,
  Youtube,
  Mail,
  MapPin,
  Search,
  ChevronDown,
  ArrowRight,
  X,
} from "lucide-react";
import { useCart, useAuth, useWishlist } from "@/lib/store";
import { getCategories, type Category } from "@/lib/categories";
import { useStorefrontData } from "@/lib/storefront-state";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";

export function SiteNav() {
  const { count } = useCart();
  const wl = useWishlist();
  const { user } = useAuth();
  const { data: storefront } = useStorefrontData();
  const routerState = useRouterState();

  const [departments, setDepartments] = useState<Category[]>([]);
  const [departmentsOpen, setDepartmentsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    getCategories()
      .then((items) => setDepartments(items.filter((item) => !item.parentId)))
      .catch(() => setDepartments([]));
  }, []);

  const announcement = storefront?.announcement;
  const announcementLink = announcement?.ctaUrl || "/";
  const externalLink = announcementLink.startsWith("https://");

  return (
    <>
      {/* Top Black Edition & Announcement Bar */}
      <div className="bg-[#111111] text-[#FFFFFF] border-b border-white/10 text-[11px] font-medium tracking-wide">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-white/80 font-semibold tracking-wider uppercase">
              Vol. 01 - Issue 06 • Gonawala Edition
            </span>
            {announcement?.enabled && (
              <span className="hidden sm:inline-flex items-center gap-2 pl-3 border-l border-white/20 text-[#FFD000] font-semibold">
                <span>{announcement.text}</span>
                {announcement.ctaText && (
                  <a
                    href={announcementLink}
                    target={externalLink ? "_blank" : undefined}
                    rel={externalLink ? "noopener noreferrer" : undefined}
                    className="underline underline-offset-2 hover:text-white transition-colors"
                  >
                    {announcement.ctaText}
                  </a>
                )}
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-white/80">
            <div className="hidden md:flex items-center gap-3">
              <a
                href={storefront?.settings?.facebookUrl || "https://facebook.com/brandzone.lk"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="hover:text-[#FFD000] transition-colors"
              >
                <Facebook className="w-3.5 h-3.5" />
              </a>
              <a
                href={storefront?.settings?.instagramUrl || "https://instagram.com/brandzone.lk"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="hover:text-[#FFD000] transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://tiktok.com/@brandzone.lk"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="hover:text-[#FFD000] transition-colors"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.42a6.37 6.37 0 0 0-.86-.06A6.33 6.33 0 0 0 3 15.69a6.34 6.34 0 0 0 10.82 4.47 6.3 6.3 0 0 0 1.86-4.49V8.52a8.27 8.27 0 0 0 4.84 1.55v-3.38h-.93z"/>
                </svg>
              </a>
              <a
                href="https://youtube.com/@brandzone"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="hover:text-[#FFD000] transition-colors"
              >
                <Youtube className="w-3.5 h-3.5" />
              </a>
            </div>

            <span className="hidden md:inline-block w-px h-3 bg-white/20" />

            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 hover:text-[#FFD000] transition-colors font-semibold"
            >
              <MapPin className="w-3.5 h-3.5 text-[#FFD000]" />
              <span>Gonawala</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <nav className="site-header sticky top-0 z-50 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E5E5E0]">
        <div className="max-w-7xl mx-auto px-6 md:px-8 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="inline-flex items-center group">
            <BrandLogo variant="light" size="default" />
          </Link>

          {/* Center Navigation Links */}
          <div className="hidden lg:flex items-center gap-8 text-[13px] font-bold uppercase tracking-wider text-[#111111]">
            <Link
              to="/"
              className="relative py-2 hover:text-black transition-colors"
            >
              {({ isActive }) => (
                <>
                  <span>Home</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#FFD000] rounded-full" />
                  )}
                </>
              )}
            </Link>

            {/* Departments Dropdown */}
            <div
              className="relative py-2 group"
              onMouseEnter={() => setDepartmentsOpen(true)}
              onMouseLeave={() => setDepartmentsOpen(false)}
            >
              <button
                type="button"
                className="inline-flex items-center gap-1 hover:text-black transition-colors uppercase"
              >
                <span>Departments</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-60 group-hover:rotate-180 transition-transform duration-200" />
              </button>

              {departmentsOpen && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-[#E5E5E0] shadow-xl rounded-md py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <Link
                    to="/men"
                    onClick={() => setDepartmentsOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 text-xs font-bold uppercase hover:bg-[#F5F5F2] hover:text-[#111111] transition-colors"
                  >
                    <span>Men's Floor</span>
                    <span className="text-[10px] text-muted-foreground tracking-widest font-normal">Explore</span>
                  </Link>
                  <Link
                    to="/women"
                    onClick={() => setDepartmentsOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 text-xs font-bold uppercase hover:bg-[#F5F5F2] hover:text-[#111111] transition-colors"
                  >
                    <span>Women's Atelier</span>
                    <span className="text-[10px] text-muted-foreground tracking-widest font-normal">Explore</span>
                  </Link>
                  <Link
                    to="/kids"
                    onClick={() => setDepartmentsOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 text-xs font-bold uppercase hover:bg-[#F5F5F2] hover:text-[#111111] transition-colors"
                  >
                    <span>Little Citizens</span>
                    <span className="text-[10px] text-muted-foreground tracking-widest font-normal">Explore</span>
                  </Link>
                  <div className="my-1 border-t border-[#E5E5E0]" />
                  <Link
                    to="/new-arrivals"
                    onClick={() => setDepartmentsOpen(false)}
                    className="flex items-center px-4 py-2 text-xs font-bold uppercase text-[#FFD000] bg-[#111111] mx-2 rounded hover:bg-black transition-colors"
                  >
                    <span>All New Arrivals</span>
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/new-arrivals"
              className="relative py-2 hover:text-black transition-colors"
            >
              {({ isActive }) => (
                <>
                  <span>Season Essentials</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#FFD000] rounded-full" />
                  )}
                </>
              )}
            </Link>

            <Link
              to="/the-edit"
              className="relative py-2 hover:text-black transition-colors"
            >
              {({ isActive }) => (
                <>
                  <span>About</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#FFD000] rounded-full" />
                  )}
                </>
              )}
            </Link>

            <Link
              to="/contact"
              className="relative py-2 hover:text-black transition-colors"
            >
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
          <div className="flex items-center gap-3 md:gap-4 text-[#111111]">
            {/* Search Button */}
            <button
              type="button"
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Search products"
              className="p-2 text-[#111111] hover:text-[#FFD000] transition-colors"
            >
              <Search className="w-5 h-5 stroke-[2.2]" />
            </button>

            {/* Vertical Divider */}
            <span className="w-px h-5 bg-[#E5E5E0] hidden sm:block" />

            {/* Wishlist Icon */}
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="hidden sm:inline-flex p-2 text-[#111111] hover:text-[#FFD000] transition-colors relative"
            >
              <Heart className="w-5 h-5 stroke-[2.2]" />
              {wl.ids.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#FFD000] text-[#111111] text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center">
                  {wl.ids.length}
                </span>
              )}
            </Link>

            {/* Cart Button */}
            <Link
              to="/cart"
              aria-label="Shopping Cart"
              className="relative p-2 text-[#111111] hover:text-[#FFD000] transition-colors inline-flex items-center"
            >
              <ShoppingBag className="w-5 h-5 stroke-[2.2]" />
              <span className="absolute -top-0.5 -right-0.5 bg-[#FFD000] text-[#111111] text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center border border-white">
                {count}
              </span>
            </Link>

            {/* Account / User Icon */}
            <Link
              to={user ? "/account" : "/login"}
              aria-label={user ? "Account" : "Sign in"}
              className="hidden sm:inline-flex p-2 text-[#111111] hover:text-[#FFD000] transition-colors"
            >
              <User className="w-5 h-5 stroke-[2.2]" />
            </Link>

            {/* Mobile Menu Hamburger */}
            <Sheet>
              <SheetTrigger
                className="lg:hidden p-2 text-[#111111] hover:text-[#FFD000] transition-colors"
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
                    <BrandLogo variant="light" size="default" />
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
                        className="text-base font-bold uppercase tracking-wider text-[#111111] py-3 border-b border-[#E5E5E0] hover:text-[#FFD000] transition-colors"
                      >
                        Season Essentials
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        to="/the-edit"
                        className="text-base font-bold uppercase tracking-wider text-[#111111] py-3 border-b border-[#E5E5E0] hover:text-[#FFD000] transition-colors"
                      >
                        About The Edit
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        to="/contact"
                        className="text-base font-bold uppercase tracking-wider text-[#111111] py-3 border-b border-[#E5E5E0] hover:text-[#FFD000] transition-colors"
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
                      href={`tel:${storefront?.settings?.phone || "0755290926"}`}
                      className="flex items-center justify-center gap-2 w-full bg-[#FFD000] text-[#111111] px-4 py-3 font-black uppercase tracking-wider text-xs rounded hover:bg-black hover:text-[#FFD000] transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      <span>{storefront?.settings?.phone || "075 529 0926"}</span>
                    </a>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#E5E5E0] bg-[#F5F5F2] py-4 px-6 md:px-8 animate-in fade-in slide-in-from-top-2">
            <div className="max-w-3xl mx-auto flex items-center gap-3">
              <Search className="w-5 h-5 text-[#777777]" />
              <input
                type="text"
                autoFocus
                placeholder="Search streetwear, tees, hoodies, departments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim()) {
                    window.location.href = `/new-arrivals?q=${encodeURIComponent(searchQuery.trim())}`;
                  }
                }}
                className="flex-1 bg-transparent border-0 text-sm font-medium focus:ring-0 text-[#111111] placeholder:text-[#777777] outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="p-1 text-[#777777] hover:text-black"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <Link
                to="/new-arrivals"
                search={{ q: searchQuery }}
                onClick={() => setSearchOpen(false)}
                className="bg-[#111111] text-[#FFD000] px-4 py-2 text-xs font-bold uppercase tracking-wider rounded hover:bg-black transition-colors"
              >
                Search
              </Link>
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
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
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
              <BrandLogo variant="dark" size="xl" />
            </Link>
            <p className="text-sm font-semibold tracking-wider text-white/80">
              Fashion. Style. Attitude.
            </p>
            <p className="text-xs text-white/50 leading-relaxed max-w-sm">
              {settings?.description ||
                "A curated streetwear and editorial apparel destination in Gonawala, Sri Lanka. Built for individuality, comfort, and enduring style."}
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
                  href={`tel:${settings?.phone || "+94771234567"}`}
                  className="inline-flex items-center gap-2.5 hover:text-[#FFD000] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#FFD000]" />
                  <span>{settings?.phone || "+94 77 123 4567"}</span>
                </a>
              </li>
              <li>
                <div className="inline-flex items-start gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FFD000] mt-0.5 shrink-0" />
                  <span>{settings?.address || "Gonawala, Sri Lanka"}</span>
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
                href={settings?.facebookUrl || "https://facebook.com/brandzone.lk"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-[#FFD000] hover:border-[#FFD000] hover:text-[#111111] transition-all"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={settings?.instagramUrl || "https://instagram.com/brandzone.lk"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-[#FFD000] hover:border-[#FFD000] hover:text-[#111111] transition-all"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://tiktok.com/@brandzone.lk"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-[#FFD000] hover:border-[#FFD000] hover:text-[#111111] transition-all"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.42a6.37 6.37 0 0 0-.86-.06A6.33 6.33 0 0 0 3 15.69a6.34 6.34 0 0 0 10.82 4.47 6.3 6.3 0 0 0 1.86-4.49V8.52a8.27 8.27 0 0 0 4.84 1.55v-3.38h-.93z"/>
                </svg>
              </a>
              <a
                href="https://youtube.com/@brandzone"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center text-white/80 hover:bg-[#FFD000] hover:border-[#FFD000] hover:text-[#111111] transition-all"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 4: Stay in the Zone */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-white">
              Stay in the Zone
            </h4>
            <p className="text-xs text-white/60">
              Get the latest updates and offers.
            </p>
            {subscribed ? (
              <p className="text-xs font-bold text-[#FFD000]">
                ✓ Welcome to the Zone!
              </p>
            ) : (
              <form onSubmit={handleSubscribe} className="relative flex items-center">
                <input
                  type="email"
                  required
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#FFFFFF] text-[#111111] placeholder:text-[#777777] rounded-md px-4 py-2.5 text-xs font-medium pr-12 outline-none focus:ring-2 focus:ring-[#FFD000]"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="absolute right-1 top-1 bottom-1 bg-[#FFD000] text-[#111111] px-3 rounded-md hover:bg-white transition-colors flex items-center justify-center"
                >
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Yellow Horizontal Accent Line */}
        <div className="w-full h-px bg-[#FFD000] opacity-80" />

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] font-medium text-white/50">
          <p>© 2026 Brand Zone. All rights reserved.</p>

          <div className="flex items-center gap-6">
            <a href="/policies#privacyPolicy" className="hover:text-[#FFD000] transition-colors">
              Privacy Policy
            </a>
            <a href="/policies#termsAndConditions" className="hover:text-[#FFD000] transition-colors">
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
