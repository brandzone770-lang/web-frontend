import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { getProducts } from "@/lib/products";
import { formatPrice, type Product } from "@/lib/catalog";
import { useStorefrontData } from "@/lib/storefront-state";
import { isPromotionalBannerVisible } from "@/lib/storefront";
import { api } from "@/lib/api";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Shirt,
  Star,
  Store,
  Truck,
  ShieldCheck,
  Heart,
  ImageOff,
  Sparkles,
} from "lucide-react";
import { useWishlist, useCart } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.brand-zone.lk/" }],
    meta: [
      { title: "Brand Zone — Streetwear & Modern Fashion in Makola, Sri Lanka" },
      {
        name: "description",
        content:
          "Shop Brand Zone at 74/3/3, Makola South, Makola, Sri Lanka. Modern streetwear, oversized tees, polos, hoodies, denim, shoes & essentials with islandwide delivery.",
      },
      { property: "og:title", content: "Brand Zone — Streetwear & Modern Fashion in Makola, Sri Lanka" },
      {
        property: "og:description",
        content:
          "Curated streetwear & everyday essentials for Men, Women, and Kids in Makola, Sri Lanka with islandwide delivery.",
      },
      { property: "og:url", content: "https://www.brand-zone.lk/" },
      { property: "og:image", content: "https://www.brand-zone.lk/images/brandzone-hero.webp" },
    ],
  }),
  component: Home,
});

type CustomerReview = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  name: string;
  productName: string;
  verifiedBuyer: boolean;
};

type HomepageSlide = {
  id: string;
  type: "hero" | "campaign";
  desktopImageUrl: string;
  mobileImageUrl?: string;
  heading: string;
  subtitle?: string;
  ctaText: string;
  ctaUrl?: string;
  label: string;
  textAlignment: "left" | "center" | "right";
  imagePosition: string;
  overlayOpacity: number;
  campaignName?: string;
  discountLabel?: string;
  destinationUrl?: string;
};

function Home() {
  const { data: storefront } = useStorefrontData();
  const customHero = storefront?.hero;
  const storeName = storefront?.settings?.storeName || "Brand Zone";
  const campaigns = (storefront?.banners ?? [])
    .filter((banner) => isPromotionalBannerVisible(banner))
    .sort((left, right) => left.displayOrder - right.displayOrder);
  const defaultHeroSlide: HomepageSlide = {
    id: "brand-zone-home",
    type: "hero",
    desktopImageUrl: "/images/brandzone-hero.webp",
    mobileImageUrl: "/images/brandzone-hero.webp",
    heading: "",
    subtitle: "A curated streetwear destination in Makola.",
    ctaText: "Shop New Arrivals",
    ctaUrl: "/new-arrivals",
    label: storeName,
    textAlignment: "left",
    imagePosition: "75% center",
    overlayOpacity: 0.2,
  };
  const customHeroSlide: HomepageSlide | undefined =
    customHero?.enabled && customHero.published
      ? {
          id: "homepage-hero",
          type: "hero",
          desktopImageUrl:
            customHero.desktopImageUrl ||
            customHero.mobileImageUrl ||
            "/images/brandzone-hero.webp",
          mobileImageUrl: customHero.mobileImageUrl || customHero.desktopImageUrl || undefined,
          heading: customHero.heading || "",
          subtitle: customHero.subtitle,
          ctaText: customHero.ctaText,
          ctaUrl: customHero.ctaUrl,
          label: storeName,
          textAlignment: customHero.textAlignment,
          imagePosition: customHero.imagePosition,
          overlayOpacity: Math.max(0, Math.min(1, Number(customHero.overlayOpacity) || 0)),
        }
      : undefined;
  const slides: HomepageSlide[] = [
    defaultHeroSlide,
    ...(customHeroSlide ? [customHeroSlide] : []),
    ...campaigns.map((banner) => ({
      id: banner.id,
      type: "campaign" as const,
      desktopImageUrl:
        banner.desktopImageUrl || banner.mobileImageUrl || "/images/brandzone-hero.webp",
      mobileImageUrl: banner.mobileImageUrl || banner.desktopImageUrl || undefined,
      heading: banner.heading,
      subtitle: banner.description,
      ctaText: banner.ctaText || "Shop Campaign",
      ctaUrl: banner.destinationUrl,
      destinationUrl: banner.destinationUrl,
      label: storeName,
      campaignName: banner.campaignName || "Featured Campaign",
      discountLabel: banner.discountLabel,
      textAlignment: "left" as const,
      imagePosition: "center",
      overlayOpacity: 0.4,
    })),
  ];
  const slideCount = slides.length;
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const activeSlideIndex = heroSlideIndex % slideCount;
  const currentSlide = slides[activeSlideIndex] ?? defaultHeroSlide;
  const activeCampaign = currentSlide.type === "campaign" ? currentSlide : undefined;
  const heroAlignment = currentSlide.textAlignment;
  const heroPositionClass =
    heroAlignment === "center"
      ? "justify-center text-center"
      : heroAlignment === "right"
        ? "justify-end text-right"
        : "justify-start text-left";
  const heroContentAlignClass =
    heroAlignment === "center"
      ? "items-center"
      : heroAlignment === "right"
        ? "items-end"
        : "items-start";
  const heroImage = currentSlide.desktopImageUrl;
  const mobileHeroImage = currentSlide.mobileImageUrl;
  const heroOpacity = currentSlide.overlayOpacity;
  const heroCtaUrl = getSafeDestination(
    activeCampaign?.destinationUrl || currentSlide.ctaUrl,
    "/new-arrivals",
  );
  const heroHeading = currentSlide.heading;
  const heroSubtitle = currentSlide.subtitle;
  const heroCtaText = currentSlide.ctaText;
  const [backendProducts, setBackendProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");
  const [customerReviews, setCustomerReviews] = useState<CustomerReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState("");
  const [reviewIndex, setReviewIndex] = useState(0);

  const wl = useWishlist();

  useEffect(() => {
    setHeroSlideIndex((index) => index % slideCount);
  }, [slideCount]);

  const loadHomepageProducts = () => {
    setLoadingProducts(true);
    setProductsError("");
    getProducts()
      .then((items) => setBackendProducts(items.slice(0, 6)))
      .catch((error) => {
        setBackendProducts([]);
        setProductsError(error instanceof Error ? error.message : "Unable to load products");
      })
      .finally(() => setLoadingProducts(false));
  };

  useEffect(() => {
    loadHomepageProducts();
  }, []);

  // Display only real products from the backend database
  const displayProducts = backendProducts.slice(0, 6);

  const currentReview = customerReviews[reviewIndex];
  const averageReviewRating = customerReviews.length
    ? (customerReviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / customerReviews.length).toFixed(1)
    : "";

  const loadHomepageReviews = () => {
    setLoadingReviews(true);
    setReviewsError("");
    api
      .get<{ reviews: CustomerReview[] }>("/api/products/reviews", { auth: false })
      .then((response) => setCustomerReviews(response.reviews))
      .catch((error) =>
        setReviewsError(error instanceof Error ? error.message : "Unable to load customer reviews"),
      )
      .finally(() => setLoadingReviews(false));
  };

  useEffect(() => {
    loadHomepageReviews();
  }, []);

  return (
    <PageShell>
      <section
        key={activeSlideIndex}
        className="relative isolate flex min-h-[570px] items-center overflow-hidden bg-[#080808] text-white animate-in fade-in duration-500 sm:min-h-[620px] lg:min-h-[700px]"
      >
        <div className="absolute inset-0">
          <picture>
            {mobileHeroImage && <source media="(max-width: 767px)" srcSet={mobileHeroImage} />}
            <img
              src={heroImage}
              alt={currentSlide.heading || currentSlide.label || "Brand Zone Streetwear Campaign"}
              className="w-full h-full object-cover"
              style={{ objectPosition: currentSlide.imagePosition }}
            />
          </picture>
          <div className="absolute inset-0 bg-black" style={{ opacity: heroOpacity }} />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                heroAlignment === "center"
                  ? "linear-gradient(90deg, rgba(8,8,8,.42), rgba(8,8,8,.72) 50%, rgba(8,8,8,.42))"
                  : heroAlignment === "right"
                    ? "linear-gradient(270deg, rgba(8,8,8,.92), rgba(8,8,8,.55) 42%, rgba(8,8,8,.08))"
                    : "linear-gradient(90deg, rgba(8,8,8,.92), rgba(8,8,8,.55) 42%, rgba(8,8,8,.08))",
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/35 to-transparent" />
        </div>

        <div
          className={`relative z-10 mx-auto flex w-full max-w-7xl px-6 pt-20 pb-28 sm:py-24 md:px-10 lg:px-12 lg:py-32 ${heroPositionClass}`}
        >
          <div
            className={`min-w-0 flex w-full flex-col ${heroContentAlignClass} ${
              activeCampaign
                ? "max-w-4xl rounded-3xl border border-white/15 bg-black/35 p-6 shadow-[0_24px_80px_rgba(0,0,0,.35)] backdrop-blur-md sm:p-10 lg:p-12"
                : "max-w-2xl"
            }`}
            style={{ containerType: "inline-size" }}
          >
            <div className="mb-5 inline-flex items-center gap-2.5">
              <span className="h-px w-9 bg-[#FFD000]" />
              <span className="text-[11px] font-black uppercase tracking-[0.24em] text-white/85 sm:text-xs">
                {currentSlide.label}
              </span>
            </div>

            {activeCampaign && (
              <>
                <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-white/80 sm:text-[10px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FFD000] shadow-[0_0_12px_#FFD000]" />
                  {activeCampaign.campaignName || "Featured campaign"}
                </span>
                <div className="mb-6 flex w-full max-w-sm items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md sm:mb-7 sm:gap-4 sm:p-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFD000] text-[#111111] shadow-lg shadow-black/20 sm:h-14 sm:w-14">
                    <Sparkles className="h-5 w-5 sm:h-6 sm:w-6" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[9px] font-black uppercase tracking-[0.2em] text-white/65 sm:text-[10px]">
                      Limited-time offer
                    </span>
                    <span className="mt-0.5 block text-base font-black uppercase tracking-wide text-[#FFD000] sm:text-lg">
                      {activeCampaign.discountLabel || "Shop the campaign"}
                    </span>
                  </span>
                </div>
              </>
            )}

            <h1 className="w-full max-w-full break-words text-balance text-[clamp(2.25rem,11cqi,6.5rem)] font-black uppercase leading-[0.95] sm:leading-[0.9] tracking-[-0.05em] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
              {heroHeading ? (
                heroHeading
              ) : (
                <>
                  Wear Your <span className="text-[#FFD000]">Attitude</span>
                </>
              )}
            </h1>

            {heroSubtitle && (
              <p className="mt-6 max-w-lg text-sm font-medium leading-relaxed text-white/85 drop-shadow sm:mt-7 sm:text-lg">
                {heroSubtitle}
              </p>
            )}

            {heroCtaText && (
              <div className="mt-8 flex flex-wrap items-center gap-4 sm:mt-10">
                <a
                  href={heroCtaUrl}
                  target={/^https?:\/\//i.test(heroCtaUrl) ? "_blank" : undefined}
                  rel={/^https?:\/\//i.test(heroCtaUrl) ? "noopener noreferrer" : undefined}
                  className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-[#FFD000] py-1.5 pl-5 pr-1.5 text-xs font-black uppercase tracking-[0.08em] text-[#111111] shadow-[0_12px_35px_rgba(0,0,0,.3)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(0,0,0,.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:min-h-14 sm:gap-4 sm:pl-8 sm:pr-2 sm:tracking-[0.14em]"
                  style={{
                    backgroundColor: "#FFD000",
                    color: "#111111",
                  }}
                >
                  <span>{heroCtaText}</span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/10 transition group-hover:bg-black/15 sm:h-11 sm:w-11">
                    <ArrowRight className="h-4 w-4 stroke-[2.5] transition-transform group-hover:translate-x-0.5" />
                  </span>
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="absolute bottom-5 right-5 z-20 flex items-center gap-2 rounded-full border border-white/15 bg-black/35 p-1.5 pl-4 shadow-lg backdrop-blur-md sm:bottom-8 sm:right-8 sm:gap-3 sm:p-2 sm:pl-5">
          <span className="mr-1 text-xs font-black tracking-[0.16em] text-white/85">
            <span className="text-white">{String(activeSlideIndex + 1).padStart(2, "0")}</span>
            <span className="mx-1.5 text-white/40">/</span>
            {String(slideCount).padStart(2, "0")}
          </span>
          <button
            type="button"
            aria-label="Previous hero slide"
            onClick={() => setHeroSlideIndex((index) => (index - 1 + slideCount) % slideCount)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-[#FFD000] hover:bg-[#FFD000] hover:text-[#111111] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next hero slide"
            onClick={() => setHeroSlideIndex((index) => (index + 1) % slideCount)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:border-[#FFD000] hover:bg-[#FFD000] hover:text-[#111111] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* 2. STATS COUNTER STRIP */}
      <section className="bg-white border-b border-[#E5E5E0] py-8">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x divide-[#E5E5E0]">
            {/* Stat 1 */}
            <div className="flex items-center gap-4 px-2 sm:px-4 py-2 min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#F5F5F2] flex items-center justify-center text-[#111111] shrink-0">
                <Shirt className="w-6 h-6 stroke-[1.8]" />
              </div>
              <div className="min-w-0">
                <p className="text-xl lg:text-2xl font-black text-[#111111] tracking-tight">3</p>
                <p className="text-xs text-[#595959] font-bold uppercase tracking-wider">
                  Departments
                </p>
              </div>
            </div>

            {/* Stat 2 */}
            <div className="flex items-center gap-4 px-2 sm:px-4 py-2 min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#F5F5F2] flex items-center justify-center text-[#111111] shrink-0">
                {averageReviewRating ? (
                  <Star className="w-6 h-6 fill-[#FFD000] stroke-[#111111] stroke-[1.2]" />
                ) : (
                  <Truck className="w-6 h-6 stroke-[1.8]" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xl lg:text-2xl font-black text-[#111111] tracking-tight uppercase">
                  {averageReviewRating || "Islandwide"}
                </p>
                <p className="text-xs text-[#595959] font-bold uppercase tracking-wider">
                  {averageReviewRating ? `${customerReviews.length} Verified Rating` : "Delivery Across SL"}
                </p>
              </div>
            </div>

            {/* Stat 3 */}
            <div className="flex items-center gap-4 px-2 sm:px-4 py-2 min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#F5F5F2] flex items-center justify-center text-[#111111] shrink-0">
                <ShieldCheck className="w-6 h-6 stroke-[1.8]" />
              </div>
              <div className="min-w-0">
                <p className="text-xl lg:text-2xl font-black text-[#111111] tracking-tight uppercase">
                  14-Day
                </p>
                <p className="text-xs text-[#595959] font-bold uppercase tracking-wider">
                  Easy Exchange
                </p>
              </div>
            </div>

            {/* Stat 4 */}
            <div className="flex items-center gap-4 px-2 sm:px-4 py-2 min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#F5F5F2] flex items-center justify-center text-[#111111] shrink-0">
                <Store className="w-6 h-6 stroke-[1.8]" />
              </div>
              <div className="min-w-0">
                <p className="text-xl lg:text-2xl font-black text-[#111111] tracking-tight">1</p>
                <p className="text-xs text-[#595959] font-bold uppercase tracking-wider">
                  Store in Makola
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THE DEPARTMENTS SHOWCASE */}
      <section className="max-w-7xl mx-auto px-6 md:px-8 py-16 md:py-24">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <div className="w-10 h-[3px] bg-[#FFD000] mb-2" />
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-[#111111]">
              The Departments
            </h2>
          </div>
          <Link
            to="/collections"
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#111111] hover:underline decoration-[#FFD000] decoration-2 underline-offset-4 transition-colors group"
          >
            <span>Explore All</span>
            <ArrowRight className="w-4 h-4 text-[#111111] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 3 Department Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {/* Men's Floor */}
          <Link
            to="/men"
            className="group relative rounded-xl overflow-hidden aspect-[4/5] bg-[#111111] block shadow-md hover:shadow-xl transition-shadow"
          >
            <img
              src="/images/mens-floor.webp"
              alt="Men's Floor Department"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            {/* Subtle Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            {/* Bottom Caption & Action Button */}
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight leading-none drop-shadow">
                Men's
                <br />
                Floor
              </h3>
              <div className="w-10 h-10 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-white transition-all shadow-md">
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </div>
            </div>
          </Link>

          {/* Women's Atelier */}
          <Link
            to="/women"
            className="group relative rounded-xl overflow-hidden aspect-[4/5] bg-[#111111] block shadow-md hover:shadow-xl transition-shadow"
          >
            <img
              src="/images/womens-atelier.webp"
              alt="Women's Atelier Department"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight leading-none drop-shadow">
                Women's
                <br />
                Atelier
              </h3>
              <div className="w-10 h-10 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-white transition-all shadow-md">
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </div>
            </div>
          </Link>

          {/* Little Citizens */}
          <Link
            to="/kids"
            className="group relative rounded-xl overflow-hidden aspect-[4/5] bg-[#111111] block shadow-md hover:shadow-xl transition-shadow"
          >
            <img
              src="/images/little-citizens.webp"
              alt="Little Citizens Kids Department"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
              <h3 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight leading-none drop-shadow">
                Little
                <br />
                Citizens
              </h3>
              <div className="w-10 h-10 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0 group-hover:scale-110 group-hover:bg-white transition-all shadow-md">
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* 5. NEW ARRIVALS */}
      <section id="essentials" className="bg-[#FFFFFF] py-16 md:py-24 border-t border-[#E5E5E0]">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div>
              <div className="w-10 h-[3px] bg-[#FFD000] mb-2" />
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-[#111111]">
                New Arrivals
              </h2>
            </div>
            <Link
              to="/new-arrivals"
              className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#111111] hover:underline decoration-[#FFD000] decoration-2 underline-offset-4 transition-colors group"
            >
              <span>Shop New Arrivals</span>
              <ArrowRight className="w-4 h-4 text-[#111111] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Loading Skeleton */}
          {loadingProducts && (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 md:gap-5">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse bg-[#F5F5F2] rounded-lg p-3 aspect-[3/4] flex flex-col justify-between"
                >
                  <div className="w-full aspect-square bg-[#EBEBE6] rounded" />
                  <div className="space-y-2 pt-2">
                    <div className="h-3 bg-[#EBEBE6] rounded w-3/4" />
                    <div className="h-3 bg-[#EBEBE6] rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!loadingProducts && productsError && (
            <div className="py-10 px-6 text-center bg-red-50 rounded-xl border border-red-200 space-y-3" role="alert">
              <p className="font-bold text-red-700 text-sm uppercase tracking-wide">
                Unable to load products
              </p>
              <p className="text-xs text-red-700">{productsError}</p>
              <button
                type="button"
                onClick={loadHomepageProducts}
                className="min-h-11 px-6 py-2 rounded-full bg-[#111111] text-[#FFD000] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State when DB has no products */}
          {!loadingProducts && !productsError && displayProducts.length === 0 && (
            <div className="py-12 px-6 text-center text-[#595959] bg-[#F5F5F2] rounded-xl border border-[#E5E5E0]">
              <p className="font-bold text-[#111111] text-sm uppercase tracking-wide">
                No products published yet
              </p>
              <p className="mt-1 text-xs">
                New season drops will appear here once added to the catalog.
              </p>
            </div>
          )}

          {/* Real Products Grid from DB */}
          {!loadingProducts && !productsError && displayProducts.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 md:gap-5">
              {displayProducts.map((item) => {
                const liked = wl.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="group relative bg-[#F5F5F2] rounded-lg p-3 flex flex-col justify-between hover:shadow-lg transition-all duration-300 border border-transparent hover:border-[#E5E5E0]"
                  >
                    {/* Top Wishlist Heart */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        wl.toggle(item.id);
                      }}
                      aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                      className="absolute top-2.5 right-2.5 z-10 w-11 h-11 rounded-full bg-white/85 backdrop-blur flex items-center justify-center text-[#111111] hover:bg-[#FFD000] transition-colors cursor-pointer"
                    >
                      <Heart className={`w-4 h-4 ${liked ? "fill-[#111111]" : ""}`} />
                    </button>

                    {/* Clean Product Cutout Image */}
                    <Link
                      to="/product/$slug"
                      params={{ slug: item.slug }}
                      className="block aspect-square w-full overflow-hidden rounded mb-3 flex items-center justify-center"
                    >
                      {item.img ? (
                        <img
                          src={item.img}
                          alt={item.name}
                          loading="lazy"
                          className="w-full h-full object-contain group-hover:scale-108 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-neutral-500">
                          <ImageOff className="w-8 h-8" />
                        </div>
                      )}
                    </Link>

                    {/* Name & Price */}
                    <div className="min-w-0">
                      <Link
                        to="/product/$slug"
                        params={{ slug: item.slug }}
                        className="block text-xs font-bold uppercase text-[#111111] hover:underline decoration-[#FFD000] decoration-2 underline-offset-4 line-clamp-2 transition-colors"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs font-black text-[#111111]">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 6. VISIT THE ZONE (PROMOTIONAL STORE SHOWCASE) */}
      <section className="bg-[#111111] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="md:col-span-5 space-y-4">
              <div className="w-10 h-[3px] bg-[#FFD000]" />
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight text-white leading-none">
                Visit the Zone
              </h2>
              <p className="text-sm md:text-base text-white/85 leading-relaxed font-normal max-w-md">
                Experience the latest trends at our store in Makola.
              </p>
              <div className="pt-2">
                <Link
                  to="/contact"
                  className="inline-flex min-h-11 items-center gap-2 bg-[#FFD000] text-[#111111] px-7 py-3 text-xs font-black uppercase tracking-widest rounded-md hover:bg-white hover:text-black transition-colors"
                >
                  <span>Find Us</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </Link>
              </div>
            </div>

            {/* Right Store Interior Image */}
            <div className="md:col-span-7">
              <div className="relative rounded-xl overflow-hidden aspect-[16/9] shadow-2xl border border-white/10">
                <img
                  src="/images/store-interior.webp"
                  alt="Brand Zone Store Interior in Makola"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CUSTOMER REVIEWS */}
      <section className="bg-white py-16 md:py-24 border-b border-[#E5E5E0]">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="w-8 h-1 bg-[#FFD000] mx-auto mb-4" />
          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-[#111111] mb-8">
            Customer Reviews
          </h2>
          {loadingReviews && (
            <div className="py-8 max-w-md mx-auto space-y-3 animate-pulse" aria-busy="true">
              <div className="h-4 bg-[#F5F5F2] rounded w-3/4 mx-auto" />
              <div className="h-4 bg-[#F5F5F2] rounded w-1/2 mx-auto" />
              <div className="w-12 h-12 rounded-full bg-[#F5F5F2] mx-auto mt-4" />
            </div>
          )}
          {!loadingReviews && reviewsError && (
            <div className="py-8 space-y-3" role="alert">
              <p className="text-sm text-red-700">{reviewsError}</p>
              <button
                type="button"
                onClick={loadHomepageReviews}
                className="min-h-11 px-5 py-2 rounded-full bg-[#111111] text-[#FFD000] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Try Again
              </button>
            </div>
          )}
          {!loadingReviews && !reviewsError && customerReviews.length === 0 && (
            <p className="py-8 text-sm text-[#595959]">
              No customer reviews yet. Reviews from verified buyers will appear here.
            </p>
          )}
          {!loadingReviews && !reviewsError && currentReview && (
            <>
              <div className="relative flex items-center justify-between gap-3 sm:gap-4">
                {customerReviews.length > 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setReviewIndex((index) =>
                        index === 0 ? customerReviews.length - 1 : index - 1,
                      )
                    }
                    aria-label="Previous customer review"
                    className="hidden sm:flex w-11 h-11 rounded-full border border-[#E5E5E0] bg-[#F5F5F2] items-center justify-center text-[#111111] hover:bg-[#FFD000] hover:border-[#FFD000] transition-colors shrink-0 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                ) : (
                  <span className="hidden sm:inline-block w-11" />
                )}
                <div className="flex-1 min-w-0 px-1 sm:px-4 py-2">
                  <p className="text-lg md:text-xl font-medium italic text-[#111111] leading-relaxed font-serif break-words">
                    “{currentReview.comment}”
                  </p>
                  <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#595959]">
                    Review for {currentReview.productName}
                  </p>
                  <div className="mt-6 flex flex-col items-center">
                    <div className="w-13 h-13 rounded-full bg-[#111111] text-[#FFD000] border-2 border-[#FFD000] flex items-center justify-center font-display font-black text-sm tracking-wider shadow-sm mb-2.5 select-none">
                      {currentReview.name
                        .split(/\s+/)
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </div>
                    <h3 className="text-sm font-extrabold uppercase text-[#111111] tracking-wide">
                      {currentReview.name}
                    </h3>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#595959] mt-0.5">
                      {currentReview.verifiedBuyer ? "Verified Customer" : "Customer"}
                    </span>
                    <div
                      role="img"
                      aria-label={`${currentReview.rating} out of 5 stars`}
                      className="flex items-center gap-1 mt-1.5"
                    >
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          aria-hidden="true"
                          className={`w-3.5 h-3.5 ${index < currentReview.rating ? "fill-[#FFD000] stroke-[#111111] stroke-[0.75]" : "fill-none stroke-[#A3A39C]"}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                {customerReviews.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => setReviewIndex((index) => (index + 1) % customerReviews.length)}
                    aria-label="Next customer review"
                    className="hidden sm:flex w-11 h-11 rounded-full border border-[#E5E5E0] bg-[#F5F5F2] items-center justify-center text-[#111111] hover:bg-[#FFD000] hover:border-[#FFD000] transition-colors shrink-0 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                ) : (
                  <span className="hidden sm:inline-block w-11" />
                )}
              </div>
              {customerReviews.length > 1 && (
                <div className="flex items-center justify-center gap-1 mt-6">
                  <button
                    type="button"
                    onClick={() =>
                      setReviewIndex((index) =>
                        index === 0 ? customerReviews.length - 1 : index - 1,
                      )
                    }
                    aria-label="Previous customer review"
                    className="sm:hidden flex w-11 h-11 rounded-full border border-[#E5E5E0] bg-[#F5F5F2] items-center justify-center text-[#111111] hover:bg-[#FFD000] transition-colors shrink-0"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  {customerReviews.map((review, index) => (
                    <button
                      key={review.id}
                      type="button"
                      onClick={() => setReviewIndex(index)}
                      aria-label={`Go to customer review ${index + 1}`}
                      className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer"
                    >
                      <span
                        className={`h-2 rounded-full transition-all duration-300 ${
                          index === reviewIndex ? "w-6 bg-[#FFD000]" : "w-2 bg-[#D4D4CC]"
                        }`}
                      />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setReviewIndex((index) => (index + 1) % customerReviews.length)}
                    aria-label="Next customer review"
                    className="sm:hidden flex w-11 h-11 rounded-full border border-[#E5E5E0] bg-[#F5F5F2] items-center justify-center text-[#111111] hover:bg-[#FFD000] transition-colors shrink-0"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </PageShell>
  );
}

function getSafeDestination(destination: string | undefined, fallback: string) {
  const value = destination?.trim();
  return value &&
    ((value.startsWith("/") && !value.startsWith("//")) || /^https?:\/\//i.test(value))
    ? value
    : fallback;
}
