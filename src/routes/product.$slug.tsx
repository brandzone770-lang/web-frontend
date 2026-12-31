import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { ProductGrid } from "@/components/product-card";
import { formatPrice, type Product, type ProductVariant } from "@/lib/catalog";
import { getProducts } from "@/lib/products";
import { savePendingCartItem, takeCartFlowMessage } from "@/lib/pending-cart-item";
import { useAuth, useCart, useWishlist } from "@/lib/store";
import { api } from "@/lib/api";
import { Heart, Share2, Truck, Undo2, Ruler, ImageOff, X, ChevronRight, Check } from "lucide-react";

const genderRoutes = {
  men: "/men",
  women: "/women",
  kids: "/kids",
} as const;

const categoryRoutes = {
  men: "/men/$category",
  women: "/women/$category",
  kids: "/kids/$category",
} as const;

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params }) => {
    const products = await getProducts();

    const product = products.find((item) => item.slug === params.slug);

    if (!product) {
      throw notFound();
    }

    const related = products
      .filter(
        (item) =>
          item.id !== product.id &&
          (item.gender === product.gender || item.categorySlug === product.categorySlug),
      )
      .slice(0, 4);

    return {
      product,
      related,
    };
  },
  head: ({ loaderData, params }) => ({
    links: loaderData
      ? [{ rel: "canonical", href: `https://www.brand-zone.lk/product/${loaderData.product.slug || params.slug}` }]
      : [],
    meta: [
      { title: `${loaderData?.product.name ?? "Product"} — Brand Zone Sri Lanka` },
      {
        name: "description",
        content:
          loaderData?.product.description ||
          `Buy ${loaderData?.product.name ?? "clothing"} online at Brand Zone Sri Lanka with islandwide delivery.`,
      },
      { property: "og:title", content: `${loaderData?.product.name ?? "Product"} — Brand Zone` },
      { property: "og:description", content: loaderData?.product.description ?? "" },
      { property: "og:type", content: "product" },
      {
        property: "og:url",
        content: `https://www.brand-zone.lk/product/${loaderData?.product.slug || params.slug}`,
      },
      { property: "og:image", content: loaderData?.product.img ?? "" },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { product, related } = Route.useLoaderData();
  const navigate = useNavigate();
  const { user } = useAuth();
  const cart = useCart();
  const wl = useWishlist();
  const initialVariant =
    product.variants?.find((variant: ProductVariant) => variant.stock > 0) ?? product.variants?.[0];
  const [activeImg, setActiveImg] = useState(product.gallery[0] || product.img);
  const [imageFailed, setImageFailed] = useState(false);
  const [size, setSize] = useState(initialVariant?.size ?? product.sizes[2] ?? product.sizes[0]);
  const [color, setColor] = useState(initialVariant?.color ?? product.colors[0]);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cartActionError, setCartActionError] = useState("");
  const [reviews, setReviews] = useState<Array<{
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    name: string;
    verifiedBuyer: boolean;
  }>>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get<{ reviews: typeof reviews }>(`/api/products/${encodeURIComponent(product.id)}/reviews`, { auth: false })
      .then((response) => {
        if (!cancelled) setReviews(response.reviews);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      });
    return () => {
      cancelled = true;
    };
  }, [product.id]);

  useEffect(() => {
    const message = takeCartFlowMessage();
    if (message) setCartActionError(message);
  }, []);

  useEffect(() => {
    if (!sizeGuideOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSizeGuideOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sizeGuideOpen]);

  const selectedVariant = product.variants?.find(
    (variant: ProductVariant) => variant.size === size && variant.color === color,
  );
  const selectedStock = product.variants ? (selectedVariant?.stock ?? 0) : product.stock;
  const isSelectionInStock = selectedStock > 0;
  type SizeGuideEntry = NonNullable<Product["sizeGuide"]>[number];
  const guideSizes = Array.from(
    new Set([
      ...(product.sizeGuide?.map((row: SizeGuideEntry) => row.size).filter(Boolean) ?? []),
      ...(product.sizes ?? []),
    ]),
  );
  const selectedSizeGuide = product.sizeGuide?.find(
    (row: SizeGuideEntry) => row.size.toLowerCase() === size.toLowerCase(),
  );
  const hasVariant = (variantSize: string, variantColor: string) =>
    product.variants?.some(
      (variant: ProductVariant) =>
        variant.size === variantSize && variant.color === variantColor && variant.stock > 0,
    ) ?? true;
  const handleCartAction = async (redirect: string) => {
    setCartActionError("");
    const item = { productId: product.id, size, color, quantity: qty };

    if (!user) {
      try {
        savePendingCartItem(item, `/product/${product.slug}`);
        await navigate({
          to: "/login",
          search: { redirect },
        });
      } catch (error) {
        setCartActionError(
          error instanceof Error ? error.message : "Unable to continue with this purchase.",
        );
      }
      return;
    }

    try {
      await cart.add(item);
      if (redirect === "/checkout") {
        await navigate({ to: "/checkout" });
      }
    } catch (error) {
      setCartActionError(
        error instanceof Error ? error.message : "Unable to continue with this purchase.",
      );
    }
  };
  const add = () => handleCartAction(`/product/${product.slug}`);
  const buyNow = () => handleCartAction("/checkout");
  const share = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, url });
      } catch {
        return;
      }
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            image: product.gallery?.length ? product.gallery : [product.img],
            description: product.description,
            sku: product.id,
            brand: { "@type": "Brand", name: "Brand Zone" },
            offers: {
              "@type": "Offer",
              url: `https://www.brand-zone.lk/product/${product.slug}`,
              priceCurrency: "LKR",
              price: product.price,
              availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              itemCondition: "https://schema.org/NewCondition",
            },
            ...(product.reviewCount > 0
              ? {
                  aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: product.rating,
                    reviewCount: product.reviewCount,
                  },
                }
              : {}),
          }),
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-14">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="text-xs font-display font-bold uppercase tracking-widest text-neutral-600 flex items-center gap-2 mb-8 flex-wrap"
        >
          <Link to="/" className="min-h-11 inline-flex items-center hover:text-[#111111] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 text-neutral-400" aria-hidden="true" />
          <Link
            to={genderRoutes[product.gender as keyof typeof genderRoutes]}
            className="min-h-11 inline-flex items-center hover:text-[#111111] transition-colors capitalize"
          >
            {product.gender}
          </Link>
          <ChevronRight className="w-3 h-3 text-neutral-400" aria-hidden="true" />
          <Link
            to={categoryRoutes[product.gender as keyof typeof categoryRoutes]}
            params={{ category: product.categorySlug }}
            className="min-h-11 inline-flex items-center hover:text-[#111111] transition-colors"
          >
            {product.categorySlug}
          </Link>
          <ChevronRight className="w-3 h-3 text-neutral-400" aria-hidden="true" />
          <span className="text-[#111111] font-black break-words">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
          {/* Product Gallery */}
          <div>
            <button
              type="button"
              aria-pressed={zoom}
              aria-label={zoom ? "Zoom out product image" : "Zoom in product image"}
              onClick={() => setZoom((z) => !z)}
              className={`relative block w-full aspect-[4/5] bg-[#F5F5F2] rounded-2xl overflow-hidden mb-4 ${
                zoom ? "cursor-zoom-out" : "cursor-zoom-in"
              }`}
            >
              {activeImg && !imageFailed ? (
                <img
                  src={activeImg}
                  alt={product.name}
                  onError={() => setImageFailed(true)}
                  className={`w-full h-full object-cover transition-transform duration-500 ${zoom ? "scale-150" : ""}`}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-neutral-500">
                  <ImageOff className="h-10 w-10" aria-hidden="true" />
                </div>
              )}

              {product.isNew && (
                <span className="absolute top-4 left-4 bg-[#FFD000] text-[#111111] px-3 py-1 text-[10px] font-display font-black uppercase tracking-wider rounded-md shadow-xs pointer-events-none">
                  New Arrival
                </span>
              )}
            </button>

            <div className="flex max-w-full gap-3 overflow-x-auto pb-2">
              {product.gallery.filter(Boolean).map((g: string, i: number) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`View ${product.name} image ${i + 1}`}
                  aria-pressed={activeImg === g}
                  onClick={() => {
                    setActiveImg(g);
                    setImageFailed(false);
                  }}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-[#F5F5F2] transition-all cursor-pointer ${
                    activeImg === g ? "border-[#FFD000] scale-95" : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={g} alt={`${product.name} thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Information */}
          <div className="flex flex-col min-w-0">
            <div className="w-8 h-1 bg-[#FFD000] mb-3" />
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-black uppercase tracking-tight text-[#111111] break-words">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-baseline gap-3 mt-4">
              <span className="text-2xl sm:text-3xl font-display font-black text-[#111111]">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-base text-neutral-600 line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 mt-2 text-sm">
              <span className="text-[#FFD000] text-base" aria-hidden="true">{"★".repeat(Math.round(product.rating))}</span>
              <span className="text-neutral-600 font-display text-xs uppercase tracking-wider">
                {product.rating.toFixed(1)} out of 5 · {product.reviewCount} reviews
              </span>
            </div>

            <p
              className={`mt-4 text-xs font-display font-bold uppercase tracking-wider ${
                isSelectionInStock ? "text-emerald-700" : "text-red-700"
              }`}
            >
              {isSelectionInStock
                ? `● In Stock (${selectedStock} available for this combination)`
                : "○ Out of stock for this size and color"}
            </p>

            {/* Size Selector */}
            <div className="mt-8 pt-6 border-t border-neutral-200">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-display font-bold uppercase tracking-widest text-[#111111]">Size</p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="min-h-11 px-2 text-xs font-display font-bold uppercase tracking-widest text-neutral-600 hover:text-[#111111] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" aria-hidden="true" /> Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((s: string) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={size === s}
                    disabled={
                      product.variants
                        ? !product.variants.some(
                            (variant: ProductVariant) => variant.size === s && variant.stock > 0,
                          )
                        : false
                    }
                    onClick={() => {
                      setSize(s);
                      setQty(1);
                      const matchingVariant = product.variants?.find(
                        (variant: ProductVariant) => variant.size === s && variant.imageUrl,
                      );
                      if (matchingVariant?.imageUrl) {
                        setActiveImg(matchingVariant.imageUrl);
                        setImageFailed(false);
                      }
                    }}
                    className={`min-h-11 min-w-11 px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wider rounded-lg border transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                      size === s
                        ? "bg-[#111111] text-white border-[#111111] shadow-xs"
                        : "border-neutral-200 bg-[#F5F5F2] text-[#111111] hover:border-black"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selector */}
            <div className="mt-6">
              <p className="text-xs font-display font-bold uppercase tracking-widest text-[#111111] mb-3">Color</p>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c: string) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={color === c}
                    disabled={!hasVariant(size, c)}
                    onClick={() => {
                      setColor(c);
                      setQty(1);
                    }}
                    className={`min-h-11 px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wider rounded-lg border transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                      color === c
                        ? "bg-[#111111] text-white border-[#111111] shadow-xs"
                        : "border-neutral-200 bg-[#F5F5F2] text-[#111111] hover:border-black"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mt-6">
              <p className="text-xs font-display font-bold uppercase tracking-widest text-[#111111] mb-3">Quantity</p>
              <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-[#F5F5F2]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="min-h-11 min-w-11 flex items-center justify-center font-bold hover:bg-neutral-200 rounded-l-lg transition-colors cursor-pointer"
                >
                  −
                </button>
                <span aria-live="polite" className="px-6 py-2.5 font-display font-bold text-sm">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!isSelectionInStock || qty >= selectedStock}
                  onClick={() => setQty((q) => Math.min(selectedStock, q + 1))}
                  className="min-h-11 min-w-11 flex items-center justify-center font-bold hover:bg-neutral-200 rounded-r-lg transition-colors cursor-pointer disabled:opacity-30"
                >
                  +
                </button>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="mt-8 flex flex-col gap-3">
              <button
                type="button"
                disabled={!isSelectionInStock || qty > selectedStock}
                onClick={add}
                className="w-full bg-[#FFD000] text-[#111111] py-4 px-8 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all duration-200 shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Add to Cart
              </button>
              <button
                type="button"
                disabled={!isSelectionInStock || qty > selectedStock}
                onClick={buyNow}
                className="w-full bg-[#111111] text-white py-4 px-8 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-neutral-800 transition-all duration-200 shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Buy Now
              </button>
              {cartActionError && (
                <p role="alert" className="text-sm text-red-600">
                  {cartActionError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 mt-1">
                <button
                  type="button"
                  onClick={() => wl.toggle(product.id)}
                  className={`flex items-center justify-center gap-2 rounded-full border min-h-11 py-3 px-4 text-xs font-display font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    wl.has(product.id)
                      ? "border-[#FFD000] bg-[#FFD000]/10 text-[#111111]"
                      : "border-neutral-300 hover:border-[#111111] text-[#111111]"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wl.has(product.id) ? "fill-[#FFD000] text-[#FFD000]" : ""}`} aria-hidden="true" />
                  {wl.has(product.id) ? "In Wishlist" : "Wishlist"}
                </button>
                <button
                  type="button"
                  onClick={share}
                  className="flex items-center justify-center gap-2 rounded-full border border-neutral-300 min-h-11 py-3 px-4 text-xs font-display font-bold uppercase tracking-wider hover:border-[#111111] transition-all cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" /> : <Share2 className="w-4 h-4" aria-hidden="true" />}
                  {copied ? "Copied!" : "Share"}
                </button>
              </div>
            </div>

            {/* Delivery & Returns Value Props */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#F5F5F2] border border-neutral-200/50">
                <Truck className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-display font-bold uppercase tracking-wider text-xs text-[#111111]">
                    Island-wide Delivery
                  </p>
                  <p className="text-neutral-600 text-xs mt-0.5">Est. 3–5 working days</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#F5F5F2] border border-neutral-200/50">
                <Undo2 className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-display font-bold uppercase tracking-wider text-xs text-[#111111]">
                    Hassle-Free Exchange
                  </p>
                  <p className="text-neutral-600 text-xs mt-0.5">14-day exchange window</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Description & Specifications */}
        <div className="mt-20 pt-12 border-t border-neutral-200 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div>
            <div className="w-8 h-1 bg-[#FFD000] mb-3" />
            <h2 className="text-2xl font-display font-black uppercase tracking-tight mb-4 text-[#111111]">
              Product Overview
            </h2>
            <p className="text-neutral-700 leading-relaxed text-sm sm:text-base">{product.description}</p>
          </div>
          <div>
            <div className="w-8 h-1 bg-[#FFD000] mb-3" />
            <h2 className="text-2xl font-display font-black uppercase tracking-tight mb-4 text-[#111111]">
              Specifications
            </h2>
            <dl className="text-sm">
              {[
                ["Department", product.gender],
                ["Category", product.categorySlug],
                ["Sizes Available", product.sizes.length ? product.sizes.join(" · ") : "Standard"],
                ["Colorways", product.colors.length ? product.colors.join(" · ") : "Standard"],
              ].map(([k, v]) => (
                <div
                  key={k as string}
                  className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3 border-b border-neutral-200"
                >
                  <dt className="font-display font-bold uppercase tracking-wider text-xs text-neutral-600">{k}</dt>
                  <dd className="min-w-0 break-words text-left sm:text-right font-display font-bold text-xs uppercase text-[#111111]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Customer Reviews Section */}
        <div className="mt-20 pt-12 border-t border-neutral-200">
          <div className="w-8 h-1 bg-[#FFD000] mb-3" />
          <h2 className="text-2xl font-display font-black uppercase tracking-tight mb-8 text-[#111111]">
            Customer Reviews
          </h2>

          {reviews.length ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((review) => (
                <div key={review.id} className="bg-[#F5F5F2] rounded-2xl p-6 border border-neutral-200/60 shadow-xs">
                  <div className="text-[#FFD000] mb-3 text-base" aria-label={`${review.rating} out of 5 stars`}>
                    {"★".repeat(review.rating)}
                    <span className="text-neutral-300" aria-hidden="true">{"★".repeat(5 - review.rating)}</span>
                  </div>
                  <p className="italic text-neutral-800 leading-relaxed text-sm break-words">
                    "{review.comment}"
                  </p>
                  <p className="mt-4 text-xs font-display font-bold uppercase tracking-wider text-neutral-600">
                    {review.name}
                    {review.verifiedBuyer ? (
                      <span className="text-emerald-700 font-extrabold ml-1">· Verified Buyer</span>
                    ) : null}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#F5F5F2] rounded-2xl p-8 text-center">
              <p className="font-display font-bold uppercase tracking-wider text-xs text-neutral-600">
                No reviews yet. Be the first to share your experience!
              </p>
            </div>
          )}

          {user ? (
            <form
              className="mt-8 max-w-xl bg-[#F5F5F2] rounded-2xl p-6 border border-neutral-200/60"
              onSubmit={async (event) => {
                event.preventDefault();
                setSubmittingReview(true);
                setReviewMessage("");
                try {
                  const response = await api.post<{
                    review: {
                      id: string;
                      rating: number;
                      comment: string;
                      createdAt: string;
                      name: string;
                      verifiedBuyer: boolean;
                    };
                  }>(`/api/products/${encodeURIComponent(product.id)}/reviews`, {
                    rating: reviewRating,
                    comment: reviewComment,
                  });
                  setReviews((current) => [
                    response.review,
                    ...current.filter((review) => review.id !== response.review.id),
                  ]);
                  setReviewComment("");
                  setReviewMessage("Review submitted successfully.");
                } catch (error) {
                  setReviewMessage(error instanceof Error ? error.message : "Unable to submit review.");
                } finally {
                  setSubmittingReview(false);
                }
              }}
            >
              <h3 className="text-sm font-display font-black uppercase tracking-wider mb-4 text-[#111111]">
                Write a Review
              </h3>
              <label className="block text-xs font-display font-bold uppercase tracking-widest mb-2 text-neutral-600">
                Rating
                <select
                  value={reviewRating}
                  onChange={(event) => setReviewRating(Number(event.target.value))}
                  className="mt-2 block w-full bg-white rounded-xl border border-neutral-200 px-4 py-2.5 font-display font-bold text-xs"
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} Star{rating !== 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-display font-bold uppercase tracking-widest mt-4 mb-2 text-neutral-600">
                Your Review
                <textarea
                  name="comment"
                  value={reviewComment}
                  onChange={(event) => setReviewComment(event.target.value)}
                  minLength={3}
                  maxLength={1000}
                  required
                  rows={4}
                  className="mt-2 block w-full bg-white rounded-xl border border-neutral-200 px-4 py-3 normal-case text-sm focus:outline-none focus:border-[#111111]"
                  placeholder="Type your review here. Share your thoughts on the product and shopping experience..."
                />
              </label>
              <p className="mb-3 text-xs text-neutral-600">
                Only verified buyers of this product can submit a review.
              </p>
              {reviewMessage && (
                <p
                  role={reviewMessage.toLowerCase().includes("success") ? "status" : "alert"}
                  className="mb-3 text-xs font-display font-bold text-[#111111]"
                >
                  {reviewMessage}
                </p>
              )}
              <button
                type="submit"
                disabled={submittingReview}
                className="min-h-11 bg-[#FFD000] text-[#111111] px-6 py-3 rounded-full text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all cursor-pointer disabled:opacity-50 mt-2"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          ) : (
            <p className="mt-6 text-sm text-neutral-600">
              <Link to="/login" className="font-bold text-[#111111] underline">
                Sign in
              </Link>{" "}
              with the account used to purchase this product to write a review.
            </p>
          )}
        </div>

        {/* Related Products */}
        <div className="mt-20 pt-12 border-t border-neutral-200">
          <div className="w-8 h-1 bg-[#FFD000] mb-3" />
          <h2 className="text-2xl md:text-3xl font-display font-black uppercase tracking-tight mb-8 text-[#111111]">
            You May Also Like
          </h2>
          <ProductGrid products={related} />
        </div>
      </div>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="size-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setSizeGuideOpen(false)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="mb-6 flex items-center justify-between pb-4 border-b border-neutral-200">
              <h2 id="size-guide-title" className="text-xl font-display font-black uppercase tracking-tight text-[#111111]">
                Size Guide
              </h2>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-[#F5F5F2] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {product.sizeGuideImageUrl && (
              <img
                src={product.sizeGuideImageUrl}
                alt={`${product.name} size guide`}
                className="mb-6 max-h-72 w-full rounded-xl border border-neutral-200 object-contain bg-[#F5F5F2]"
              />
            )}
            {guideSizes.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-2">
                {guideSizes.map((guideSize) => (
                  <button
                    key={guideSize}
                    type="button"
                    aria-pressed={size.toLowerCase() === guideSize.toLowerCase()}
                    onClick={() => setSize(guideSize)}
                    className={`min-h-11 rounded-lg px-3.5 py-2 text-xs font-display font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      size.toLowerCase() === guideSize.toLowerCase()
                        ? "bg-[#111111] text-white"
                        : "bg-[#F5F5F2] text-[#111111] hover:bg-neutral-200"
                    }`}
                  >
                    {guideSize}
                  </button>
                ))}
              </div>
            )}
            {selectedSizeGuide ? (
              <div className="overflow-x-auto rounded-xl border border-neutral-200">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-[#F5F5F2] text-xs font-display font-black uppercase tracking-wider text-[#111111]">
                      <th className="p-3.5">Size</th>
                      <th className="p-3.5">Chest</th>
                      <th className="p-3.5">Waist</th>
                      <th className="p-3.5">Hip</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-neutral-200">
                      <td className="p-3.5 font-display font-black">{selectedSizeGuide.size}</td>
                      <td className="p-3.5">{selectedSizeGuide.chest || "—"}{selectedSizeGuide.chest ? " cm" : ""}</td>
                      <td className="p-3.5">{selectedSizeGuide.waist || "—"}{selectedSizeGuide.waist ? " cm" : ""}</td>
                      <td className="p-3.5">{selectedSizeGuide.hip || "—"}{selectedSizeGuide.hip ? " cm" : ""}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-neutral-600 py-4 text-center bg-[#F5F5F2] rounded-xl">
                No measurements have been added for {size || "this size"}.
              </p>
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
}
