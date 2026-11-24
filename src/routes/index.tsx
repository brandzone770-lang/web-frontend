import { createFileRoute, Link } from "@tanstack/react-router";
import hero from "@/assets/hero.jpg";
import tee from "@/assets/product-tee.jpg";
import denim from "@/assets/product-denim.jpg";
import cargo from "@/assets/product-cargo.jpg";
import deptMen from "@/assets/department-men.jpg";
import deptWomen from "@/assets/department-women.jpg";
import deptKids from "@/assets/department-kids.jpg";
import mapImg from "@/assets/map.jpg";
import { PageShell } from "@/components/page-shell";
import { getProducts } from "@/lib/products";
import { formatPrice, type Product } from "@/lib/catalog";
import { useEffect, useState } from "react";
import { useStorefrontData } from "@/lib/storefront-state";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Brand Zone — Editorial Clothing in Gonawala" },
      { name: "description", content: "Brand Zone is a curated clothing store in Gonawala, Sri Lanka. Streetwear and essentials at CK Auto Parts Pvt Ltd. Open until 9 PM." },
      { property: "og:title", content: "Brand Zone — Editorial Clothing in Gonawala" },
      { property: "og:description", content: "Curated streetwear & essentials in Gonawala." },
      { property: "og:image", content: hero },
    ],
  }),
  component: Home,
});

function Home() {
  const { data: storefront } = useStorefrontData();
  const customHero = storefront?.hero;
  const campaigns = storefront?.banners ?? [];
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getProducts()
      .then((items) => setProducts(items.slice(0, 3)))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load products"))
      .finally(() => setLoading(false));
  }, []);

  const issueDate = "Vol. 01 · Issue 06 · Gonawala Edition";
  return (
    <PageShell>
      <div className="border-y border-brand-dark/20 bg-background">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-3 flex items-center justify-between text-[10px] md:text-xs uppercase tracking-[0.25em] font-semibold text-brand-dark/70">
          <span>{issueDate}</span>
          <span className="hidden md:inline">The Brand Zone Quarterly</span>
          <span>Free · Take One</span>
        </div>
      </div>

      <header className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div className="relative aspect-[4/5] lg:aspect-[5/6] overflow-hidden bg-brand-dark">
              <picture>
                {customHero?.mobileImageUrl && <source media="(max-width: 767px)" srcSet={customHero.mobileImageUrl} />}
                <img src={customHero?.desktopImageUrl || hero} alt={customHero?.heading || "Cover story — Wear Your Attitude"} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: customHero?.imagePosition || "center" }} />
              </picture>
              {customHero && <div className="absolute inset-0 bg-black" style={{ opacity: customHero.overlayOpacity }} />}
              <div className="absolute top-4 left-4 bg-brand-accent text-brand-dark px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.25em]">Cover Story</div>
            </div>
          </div>
          <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-muted mb-4">{customHero ? (storefront?.settings?.storeName || "Brand Zone") : "The Edit · Autumn '26"}</p>
              <h1 className="text-5xl md:text-7xl leading-[0.9] uppercase text-brand-dark" style={{ textAlign: customHero?.textAlignment || "left" }}>
                {customHero?.heading || <>Wear Your <span className="italic font-normal" style={{ fontFamily: "Georgia, serif" }}>Attitude</span></>}
              </h1>
              <div className="w-12 h-[3px] bg-brand-accent my-6" />
              <p className="text-base md:text-lg leading-relaxed text-brand-dark/80 font-light">
                {customHero?.subtitle || "Inside the curated streetwear destination tucked behind CK Auto Parts — where Gonawala's most discerning dressers come for raw denim, heavyweight tees, and essentials you'll still wear in a decade."}
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              {customHero?.ctaText ? (
                <a href={customHero.ctaUrl} className="bg-brand-dark text-background px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-accent hover:text-brand-dark transition-colors">{customHero.ctaText}</a>
              ) : (
                <>
                  <Link to="/the-edit" className="bg-brand-dark text-background px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-accent hover:text-brand-dark transition-colors">Read the Edit →</Link>
                  <Link to="/new-arrivals" className="border-2 border-brand-dark text-brand-dark px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-dark hover:text-background transition-colors">Shop New Arrivals</Link>
                </>
              )}
            </div>
            <div className="mt-10 pt-6 border-t border-brand-dark/15 grid grid-cols-3 gap-4 text-center">
              <div><div className="text-2xl text-brand-accent">5.0★</div><div className="text-[10px] uppercase tracking-widest text-brand-dark/60 mt-1">Google Rated</div></div>
              <div><div className="text-2xl text-brand-accent">1000+</div><div className="text-[10px] uppercase tracking-widest text-brand-dark/60 mt-1">Pieces in Store</div></div>
              <div><div className="text-2xl text-brand-accent">'24</div><div className="text-[10px] uppercase tracking-widest text-brand-dark/60 mt-1">Est. Gonawala</div></div>
            </div>
          </div>
        </div>
      </header>

      {campaigns.length > 0 && (
        <section className="mx-auto grid max-w-7xl gap-5 px-6 pb-12 md:grid-cols-2 md:px-8">
          {campaigns.map((campaign) => (
            <a key={campaign.id} href={campaign.destinationUrl} className="group relative block min-h-56 overflow-hidden bg-brand-dark text-background">
              {(campaign.desktopImageUrl || campaign.mobileImageUrl) && <picture>
                {campaign.mobileImageUrl && <source media="(max-width: 767px)" srcSet={campaign.mobileImageUrl} />}
                <img src={campaign.desktopImageUrl || campaign.mobileImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60 transition-transform group-hover:scale-105" />
              </picture>}
              <div className="relative p-6 md:p-8">
                {campaign.discountLabel && <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-accent">{campaign.discountLabel}</p>}
                <h2 className="mt-2 text-3xl font-black uppercase">{campaign.heading}</h2>
                {campaign.description && <p className="mt-2 max-w-lg text-sm">{campaign.description}</p>}
                {campaign.ctaText && <span className="mt-5 inline-block border border-current px-4 py-2 text-xs font-bold uppercase tracking-widest">{campaign.ctaText}</span>}
              </div>
            </a>
          ))}
        </section>
      )}

      <section className="max-w-7xl mx-auto px-6 md:px-8 py-12 md:py-20 border-t border-brand-dark/20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-muted mb-2">Section 01</p>
            <h2 className="text-4xl md:text-5xl uppercase">The Departments</h2>
          </div>
          <span className="hidden md:block text-xs uppercase tracking-[0.25em] text-brand-dark/50">Pages 04 — 18</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
          <Link to="/men" className="md:col-span-7 group block">
            <div className="relative aspect-[5/4] overflow-hidden bg-brand-dark mb-4">
              <img src={deptMen} alt="Men" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <span className="absolute top-4 left-4 bg-background text-brand-dark px-2 py-1 text-[10px] font-bold uppercase tracking-widest">Feature</span>
            </div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-brand-muted font-bold">Department / 01</p>
            <h3 className="text-3xl md:text-4xl uppercase mt-1">Men's Floor</h3>
            <p className="text-brand-dark/70 mt-2 max-w-md">Raw indigo, heavyweight knits, and the cargo silhouettes shaping the season.</p>
          </Link>
          <div className="md:col-span-5 grid grid-cols-1 gap-6 md:gap-8">
            <Link to="/women" className="group block">
              <div className="relative aspect-[16/10] overflow-hidden bg-brand-dark mb-3">
                <img src={deptWomen} alt="Women" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-brand-muted font-bold">Department / 02</p>
              <h3 className="text-2xl md:text-3xl uppercase mt-1">Women's Atelier</h3>
              <p className="text-brand-dark/70 mt-1 text-sm">Soft tailoring meets street utility.</p>
            </Link>
            <Link to="/kids" className="group block">
              <div className="relative aspect-[16/10] overflow-hidden bg-brand-dark mb-3">
                <img src={deptKids} alt="Kids" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              </div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-brand-muted font-bold">Department / 03</p>
              <h3 className="text-2xl md:text-3xl uppercase mt-1">Little Citizens</h3>
              <p className="text-brand-dark/70 mt-1 text-sm">Pint-sized icons, built to outlast play.</p>
            </Link>
          </div>
        </div>
      </section>

      <section id="arrivals" className="bg-brand-dark text-background py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-accent mb-3">Section 02 · The Drop</p>
              <h2 className="text-4xl md:text-6xl uppercase leading-none">Season Essentials</h2>
            </div>
            <p className="max-w-xs text-background/70 font-light">Three pieces hand-selected by the buying team.</p>
          </div>
          {loading && <p className="text-sm uppercase tracking-widest">Loading products...</p>}
          {!loading && error && <p className="text-sm text-red-300">{error}</p>}
          {!loading && !error && products.length === 0 && <p className="text-sm uppercase tracking-widest">No products available.</p>}
          {!loading && !error && products.length > 0 && <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {products.map((p, i) => (
              <Link key={p.id} to="/product/$slug" params={{ slug: p.slug }} className="group">
                <div className="flex items-center justify-between mb-3 text-[10px] uppercase tracking-[0.3em] text-brand-accent">
                  <span>№ 0{i + 1}</span><span>{p.meta}</span>
                </div>
                <div className="relative aspect-[4/5] overflow-hidden bg-background/5 mb-4">
                  <img src={p.img} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                </div>
                <h3 className="text-xl uppercase">{p.name}</h3>
                <p className="text-brand-accent mt-1 font-semibold">{formatPrice(p.price)}</p>
              </Link>
            ))}
          </div>}
          <div className="text-center mt-12">
            <Link to="/collections" className="inline-block border-2 border-brand-accent text-brand-accent px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-accent hover:text-brand-dark">
              Browse All Collections
            </Link>
          </div>
        </div>
      </section>

      <section id="location" className="max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-24 border-t border-brand-dark/20">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-muted mb-3">Section 03 · The Address</p>
        <h2 className="text-4xl md:text-6xl uppercase mb-12">Visit the Zone</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
          <div className="relative">
            <div className="relative aspect-square w-full overflow-hidden border border-brand-dark/15 bg-brand-dark/5">
              <iframe
                title="Brand Zone Location on Google Maps"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.334!2d79.9400832!3d6.9763233!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae257003d8b5b8f%3A0x6e00c4da1b0b9438!2sBRAND%20ZONE!5e0!3m2!1sen!2slk!4v1700000000000!5m2!1sen!2slk"
                className="h-full w-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="absolute -bottom-4 right-0 sm:-right-4 bg-brand-accent text-brand-dark p-5 max-w-[calc(100%-1rem)] sm:max-w-[260px] shadow-xl pointer-events-none">
              <p className="text-[10px] uppercase tracking-[0.3em] font-bold mb-2">Reader Letter</p>
              <p className="text-sm leading-snug italic" style={{ fontFamily: "Georgia, serif" }}>"Best collection in Gonawala. The quality is unmatched for the price."</p>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-widest">— Google Verified</p>
            </div>
          </div>
          <div className="space-y-8">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-brand-muted font-bold mb-2">Location</p>
              <p className="text-xl">CK Auto Parts Pvt Ltd<br />Gonawala, Sri Lanka</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-brand-muted font-bold mb-2">Hours</p>
              <p className="text-xl">Open Daily · Closes 9:00 PM</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-brand-muted font-bold mb-2">Direct Line</p>
              <a href="tel:0755290926" className="text-4xl md:text-5xl uppercase hover:text-brand-accent transition-colors">075 529 0926</a>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <a href="tel:0755290926" className="bg-brand-dark text-background px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-accent hover:text-brand-dark transition-colors">Call Now</a>
              <a href="https://maps.app.goo.gl/4Yu7VsA77wNzwNHB9" target="_blank" rel="noopener noreferrer" className="border-2 border-brand-dark text-brand-dark px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-dark hover:text-background transition-colors">Get Directions ↗</a>
              <Link to="/contact" className="border-2 border-brand-dark text-brand-dark px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-dark hover:text-background transition-colors">Contact Us</Link>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
