import { Link } from "@tanstack/react-router";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Menu, Phone, ShoppingBag, Heart, User, Instagram, Facebook, Twitter, Youtube, Mail, MapPin } from "lucide-react";
import { useCart, useAuth } from "@/lib/store";
import { getCategories, type Category } from "@/lib/categories";
import { useStorefrontData } from "@/lib/storefront-state";
import { useEffect, useState } from "react";

const navLinks = [
  { to: "/men", label: "Men" },
  { to: "/women", label: "Women" },
  { to: "/kids", label: "Kids" },
  { to: "/new-arrivals", label: "New Arrivals" },
  { to: "/collections", label: "Collections" },
  { to: "/contact", label: "Contact" },
];

export function SiteNav() {
  const { count } = useCart();
  const { user } = useAuth();
  const { data: storefront } = useStorefrontData();
  const storeName = storefront?.settings?.storeName || "Brand Zone";
  const [departments, setDepartments] = useState<Category[]>([]);

  useEffect(() => {
    getCategories().then((items) => setDepartments(items.filter((item) => !item.parentId))).catch(() => setDepartments([]));
  }, []);
  const departmentNames = new Map(departments.map((item) => [item.slug, item.name]));
  const visibleNavLinks = navLinks.map((link) => (
    link.label === "Men" || link.label === "Women" || link.label === "Kids"
      ? { ...link, label: departmentNames.get(link.label.toLowerCase()) ?? link.label }
      : link
  ));

  return (
    <nav className="site-header flex items-center justify-between px-6 md:px-8 py-5 sticky top-0 bg-background/90 backdrop-blur-md z-50 border-b border-black/5">
      <Link to="/" className="inline-flex items-center gap-2 text-brand-dark">
        <img src="/brand-logo.png" alt={storeName} className="h-12 w-auto max-w-16 object-contain" />
        <span className="text-xl font-black tracking-tighter uppercase">Brand Zone</span>
      </Link>

      <div className="hidden md:flex items-center gap-5 lg:gap-7 text-xs lg:text-sm font-bold uppercase tracking-widest text-brand-dark">
        {visibleNavLinks.map((link) => (
          <Link
            key={link.label}
            to={link.to}
            className="hover:text-brand-accent transition-colors"
            activeProps={{ className: "text-brand-accent" }}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        <Link to="/wishlist" aria-label="Wishlist" className="hidden sm:inline-flex p-2 text-brand-dark hover:text-brand-accent transition-colors">
          <Heart className="w-5 h-5" />
        </Link>
        <Link to="/cart" aria-label="Cart" className="relative p-2 text-brand-dark hover:text-brand-accent transition-colors">
          <ShoppingBag className="w-5 h-5" />
          {count > 0 && (
            <span className="absolute -top-0.5 -right-0.5 bg-brand-accent text-brand-dark text-[10px] font-black rounded-full w-4 h-4 flex items-center justify-center">
              {count}
            </span>
          )}
        </Link>
        <Link
          to={user ? "/account" : "/login"}
          aria-label={user ? "Account" : "Sign in"}
          className="hidden sm:inline-flex p-2 text-brand-dark hover:text-brand-accent transition-colors"
        >
          <User className="w-5 h-5" />
        </Link>

        <Sheet>
          <SheetTrigger className="md:hidden p-2 -mr-2 text-brand-dark hover:text-brand-accent transition-colors" aria-label="Open menu">
            <Menu className="w-6 h-6" />
          </SheetTrigger>
          <SheetContent side="right" className="w-[min(280px,calc(100vw-1rem))] bg-background border-l border-black/5 p-0">
            <div className="flex flex-col h-full">
              <div className="p-6 border-b border-black/5">
                <Link to="/" className="inline-flex items-center gap-2 text-brand-dark">
                  <img src="/brand-logo.png" alt={storeName} className="h-12 w-auto max-w-16 object-contain" />
                  <span className="text-xl font-black tracking-tighter uppercase">Brand Zone</span>
                </Link>
                <p className="text-xs text-muted-foreground mt-1 font-medium tracking-widest uppercase">
                  Gonawala Clothing Store
                </p>
              </div>
              <div className="flex-1 p-6 flex flex-col gap-1 overflow-auto">
                {visibleNavLinks.map((link) => (
                  <SheetClose asChild key={link.label}>
                    <Link
                      to={link.to}
                      className="text-lg font-bold uppercase tracking-widest text-brand-dark py-3 border-b border-black/5 hover:text-brand-accent transition-colors"
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <Link to="/wishlist" className="text-lg font-bold uppercase tracking-widest text-brand-dark py-3 border-b border-black/5 hover:text-brand-accent">Wishlist</Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link to="/cart" className="text-lg font-bold uppercase tracking-widest text-brand-dark py-3 border-b border-black/5 hover:text-brand-accent">Cart ({count})</Link>
                </SheetClose>
                <SheetClose asChild>
                  <Link to={user ? "/account" : "/login"} className="text-lg font-bold uppercase tracking-widest text-brand-dark py-3 border-b border-black/5 hover:text-brand-accent">
                    {user ? "Account" : "Sign In"}
                  </Link>
                </SheetClose>
              </div>
              <div className="p-6 border-t border-black/5 space-y-3">
                <a
                  href={`tel:${storefront?.settings?.phone || "0755290926"}`}
                  className="flex items-center justify-center gap-2 w-full bg-brand-accent text-brand-dark px-4 py-3 font-black uppercase tracking-widest text-xs rounded-md hover:scale-[1.02] transition-transform"
                >
                  <Phone className="w-4 h-4" />
                  {storefront?.settings?.phone || "075 529 0926"}
                </a>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}

export function SiteFooter() {
  const { data: storefront } = useStorefrontData();
  const settings = storefront?.settings;
  const socialLinks = [
    { Icon: Instagram, href: settings?.instagramUrl || "https://instagram.com/brandzone.lk", label: "Instagram" },
    { Icon: Facebook, href: settings?.facebookUrl || "https://facebook.com/brandzone.lk", label: "Facebook" },
  ].filter(({ href }) => href.startsWith("https://"));

  return (
    <footer className="site-footer border-t border-brand-dark/10 bg-brand-dark text-background">
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-accent mb-3">The Brand Zone Social Desk</p>
          <div className="text-4xl md:text-5xl font-black tracking-tighter uppercase">{settings?.storeName || "Brand Zone"}</div>
          <p className="text-sm mt-4 text-background/70 max-w-sm leading-relaxed">{settings?.description || "Follow the latest drops, shop-floor edits, and Gonawala street style moments across our social channels."}</p>
          <div className="grid grid-cols-2 sm:flex gap-3 mt-6">
            {socialLinks.map(({ Icon, href, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                className="inline-flex items-center justify-center gap-2 border border-background/20 px-4 py-3 text-xs font-bold uppercase tracking-widest hover:bg-brand-accent hover:border-brand-accent hover:text-brand-dark transition-colors">
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-accent mb-4">Shop</p>
          <ul className="space-y-2 text-sm font-bold uppercase tracking-widest">
            <li><Link to="/men" className="text-background/75 hover:text-brand-accent">Men</Link></li>
            <li><Link to="/women" className="text-background/75 hover:text-brand-accent">Women</Link></li>
            <li><Link to="/kids" className="text-background/75 hover:text-brand-accent">Kids</Link></li>
            <li><Link to="/new-arrivals" className="text-background/75 hover:text-brand-accent">New Arrivals</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-accent mb-4">Discover</p>
          <ul className="space-y-2 text-sm font-bold uppercase tracking-widest">
            <li><Link to="/the-edit" className="text-background/75 hover:text-brand-accent">The Edit</Link></li>
            <li><Link to="/collections" className="text-background/75 hover:text-brand-accent">Collections</Link></li>
            <li><Link to="/wishlist" className="text-background/75 hover:text-brand-accent">Wishlist</Link></li>
            <li><Link to="/contact" className="text-background/75 hover:text-brand-accent">Contact</Link></li>
            <li><Link to="/policies" className="text-background/75 hover:text-brand-accent">Store Policies</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-3">
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-brand-accent mb-4">Visit Us</p>
          <p className="flex gap-2 text-sm text-background/75"><MapPin className="w-4 h-4 mt-0.5 shrink-0 text-brand-accent" /> {settings?.address || "Gonawala 11640, Sri Lanka"}</p>
          <a href={`tel:${settings?.phone || "0755290926"}`} className="flex gap-2 text-sm mt-2 text-background/75 hover:text-brand-accent"><Phone className="w-4 h-4 mt-0.5 shrink-0" /> {settings?.phone || "075 529 0926"}</a>
          <a href={`mailto:${settings?.email || "hello@brandzone.lk"}`} className="flex gap-2 text-sm mt-2 text-background/75 hover:text-brand-accent"><Mail className="w-4 h-4 mt-0.5 shrink-0" /> {settings?.email || "hello@brandzone.lk"}</a>
        </div>
      </div>
      <div className="border-t border-background/10 py-5 px-6 md:px-8 flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] uppercase tracking-[0.3em] font-bold text-background/55">
        <p>© 2026 Brand Zone · All Rights Reserved</p>
        <div className="inline-flex items-center gap-2">
          <span>Created by</span>
          <a
            href="https://www.code-ministry.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Code Ministry"
            className="inline-flex items-center rounded-sm transition-opacity hover:opacity-80"
          >
            <img
              src="/code-ministry-logo.png"
              alt="Code Ministry"
              className="h-8 w-auto max-w-[11rem] object-contain"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
