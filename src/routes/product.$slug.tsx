import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageShell } from "@/components/page-shell";
import { ProductGrid } from "@/components/product-card";
import { formatPrice, type Product } from "@/lib/catalog";
import { getProducts, getProductBySlug } from "@/lib/products";
import { useAuth, useCart, useWishlist } from "@/lib/store";
import { api } from "@/lib/api";
import { Heart, Share2, Truck, Undo2, Ruler, ImageOff, X } from "lucide-react";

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
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.product.name ?? "Product"} — Brand Zone` },
      { name: "description", content: loaderData?.product.description ?? "" },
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
    product.variants?.find((variant: any) => variant.stock > 0) ?? product.variants?.[0];
  const [activeImg, setActiveImg] = useState(product.gallery[0]);
  const [imageFailed, setImageFailed] = useState(false);
  const [size, setSize] = useState(initialVariant?.size ?? product.sizes[2] ?? product.sizes[0]);
  const [color, setColor] = useState(initialVariant?.color ?? product.colors[0]);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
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

  const selectedVariant = product.variants?.find(
    (variant: any) => variant.size === size && variant.color === color,
  );
  const selectedStock = product.variants ? (selectedVariant?.stock ?? 0) : product.stock;
  const isSelectionInStock = selectedStock > 0;
  const guideSizes = Array.from(
    new Set([
      ...(product.sizeGuide?.map((row: any) => row.size).filter(Boolean) ?? []),
      ...(product.sizes ?? []),
    ]),
  );
  const selectedSizeGuide = product.sizeGuide?.find(
    (row: any) => row.size.toLowerCase() === size.toLowerCase(),
  );
  const hasVariant = (variantSize: string, variantColor: string) =>
    product.variants?.some(
      (variant: any) =>
        variant.size === variantSize && variant.color === variantColor && variant.stock > 0,
    ) ?? true;
  const add = () => cart.add({ productId: product.id, size, color, quantity: qty });
  const buyNow = () => {
    add();
    navigate({ to: "/checkout" });
  };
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
      alert("Link copied");
    }
  };

  return (
    <PageShell>
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-10 md:py-16">
        <nav className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex gap-2 mb-8 flex-wrap">
          <Link to="/" className="hover:text-brand-dark">
            Home
          </Link>
          <span>/</span>
          <Link
            to={genderRoutes[product.gender as keyof typeof genderRoutes]}
            className="hover:text-brand-dark capitalize"
          >
            {product.gender}
          </Link>
          <span>/</span>
          <Link
            to={categoryRoutes[product.gender as keyof typeof categoryRoutes]}
            params={{ category: product.categorySlug }}
            className="hover:text-brand-dark"
          >
            {product.categorySlug}
          </Link>
          <span>/</span>
          <span className="text-brand-dark">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          <div>
            <div
              className={`relative aspect-[4/5] bg-muted overflow-hidden mb-4 cursor-zoom-in ${zoom ? "cursor-zoom-out" : ""}`}
              onClick={() => setZoom((z) => !z)}
            >
              {activeImg && !imageFailed ? (
                <img
                  src={activeImg}
                  alt={product.name}
                  onError={() => setImageFailed(true)}
                  className={`w-full h-full object-cover transition-transform duration-500 ${zoom ? "scale-150" : ""}`}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <ImageOff className="h-10 w-10" />
                </div>
              )}
            </div>
            <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
              {product.gallery.filter(Boolean).map((g: string, i: number) => (
                <button
                  key={i}
                  onClick={() => {
                    setActiveImg(g);
                    setImageFailed(false);
                  }}
                  className={`h-16 w-16 shrink-0 overflow-hidden border-2 bg-muted sm:h-20 sm:w-20 ${activeImg === g ? "border-brand-dark" : "border-transparent"}`}
                >
                  <img src={g} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            {product.isNew && (
              <span className="inline-block bg-brand-accent text-brand-dark px-3 py-1 text-[10px] font-bold uppercase tracking-widest mb-3">
                New Arrival
              </span>
            )}
            <h1 className="text-4xl md:text-5xl uppercase tracking-tighter">{product.name}</h1>
            <div className="flex items-baseline gap-3 mt-3">
              <span className="text-2xl font-bold">{formatPrice(product.price)}</span>
              {product.compareAtPrice && (
                <span className="text-base text-muted-foreground line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 mt-2 text-sm">
              <span className="text-brand-accent">{"★".repeat(Math.round(product.rating))}</span>
              <span className="text-muted-foreground">
                {product.rating.toFixed(1)} · {product.reviewCount} reviews
              </span>
            </div>
            <p
              className={`mt-3 text-xs font-bold uppercase tracking-widest ${isSelectionInStock ? "text-brand-muted" : "text-red-700"}`}
            >
              {isSelectionInStock
                ? `${selectedStock} available for this size and colour`
                : "Selected size and colour sold out"}
            </p>

            <div className="mt-8">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold uppercase tracking-widest">Size</p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-xs font-bold uppercase tracking-widest text-brand-muted hover:text-brand-dark flex items-center gap-1"
                >
                  <Ruler className="w-3 h-3" /> Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s: string) => (
                  <button
                    key={s}
                    disabled={
                      product.variants
                        ? !product.variants.some(
                            (variant: any) => variant.size === s && variant.stock > 0,
                          )
                        : false
                    }
                    onClick={() => {
                      setSize(s);
                      setQty(1);
                      const matchingVariant = product.variants?.find(
                        (variant: any) => variant.size === s && variant.imageUrl,
                      );
                      if (matchingVariant?.imageUrl) {
                        setActiveImg(matchingVariant.imageUrl);
                        setImageFailed(false);
                      }
                    }}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-widest border disabled:opacity-40 disabled:cursor-not-allowed ${size === s ? "bg-brand-dark text-background border-brand-dark" : "border-brand-dark/20 hover:border-brand-dark"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-widest mb-3">Color</p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c: string) => (
                  <button
                    key={c}
                    disabled={!hasVariant(size, c)}
                    onClick={() => {
                      setColor(c);
                      setQty(1);
                    }}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-widest border disabled:opacity-40 disabled:cursor-not-allowed ${color === c ? "bg-brand-dark text-background border-brand-dark" : "border-brand-dark/20 hover:border-brand-dark"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs font-bold uppercase tracking-widest mb-3">Quantity</p>
              <div className="inline-flex border border-brand-dark/20">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-4 py-2 hover:bg-brand-dark hover:text-background"
                >
                  −
                </button>
                <span className="px-6 py-2 font-bold">{qty}</span>
                <button
                  disabled={!isSelectionInStock || qty >= selectedStock}
                  onClick={() => setQty((q) => Math.min(selectedStock, q + 1))}
                  className="px-4 py-2 hover:bg-brand-dark hover:text-background disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3">
              <button
                disabled={!isSelectionInStock || qty > selectedStock}
                onClick={add}
                className="bg-brand-dark text-background px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-accent hover:text-brand-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Add to Cart
              </button>
              <button
                disabled={!isSelectionInStock || qty > selectedStock}
                onClick={buyNow}
                className="border-2 border-brand-dark text-brand-dark px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] hover:bg-brand-dark hover:text-background transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  onClick={() => wl.toggle(product.id)}
                  className="flex-1 flex items-center justify-center gap-2 border border-brand-dark/20 px-4 py-3 text-xs font-bold uppercase tracking-widest hover:border-brand-dark"
                >
                  <Heart className={`w-4 h-4 ${wl.has(product.id) ? "fill-brand-dark" : ""}`} />
                  {wl.has(product.id) ? "In Wishlist" : "Add to Wishlist"}
                </button>
                <button
                  onClick={share}
                  className="flex-1 flex items-center justify-center gap-2 border border-brand-dark/20 px-4 py-3 text-xs font-bold uppercase tracking-widest hover:border-brand-dark"
                >
                  <Share2 className="w-4 h-4" /> Share
                </button>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2 p-3 border border-brand-dark/10">
                <Truck className="w-4 h-4 mt-0.5 text-brand-muted" />
                <div>
                  <p className="font-bold uppercase tracking-widest text-xs">Delivery</p>
                  <p className="text-muted-foreground text-xs">Est. 3–5 days</p>
                </div>
              </div>
              <div className="flex items-start gap-2 p-3 border border-brand-dark/10">
                <Undo2 className="w-4 h-4 mt-0.5 text-brand-muted" />
                <div>
                  <p className="font-bold uppercase tracking-widest text-xs">Returns</p>
                  <p className="text-muted-foreground text-xs">14-day window</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl uppercase tracking-tighter mb-4">Description</h2>
            <p className="text-brand-dark/80 leading-relaxed">{product.description}</p>
          </div>
          <div>
            <h2 className="text-2xl uppercase tracking-tighter mb-4">Specifications</h2>
            <dl className="text-sm">
              {[
                ["Category", product.categorySlug],
                ["Sizes", product.sizes.length ? product.sizes.join(" · ") : "Not configured"],
                ["Colors", product.colors.length ? product.colors.join(" · ") : "Not configured"],
              ].map(([k, v]) => (
                <div
                  key={k as string}
                  className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 border-b border-brand-dark/10"
                >
                  <dt className="font-bold uppercase tracking-widest text-xs">{k}</dt>
                  <dd className="min-w-0 break-words text-right text-brand-dark/80">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-16">
          <h2 className="text-2xl uppercase tracking-tighter mb-6">Customer Reviews</h2>
          {reviews.length ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((review) => (
                <div key={review.id} className="border border-brand-dark/10 p-5">
                  <div className="text-brand-accent mb-2">
                    {"★".repeat(review.rating)}
                    <span className="text-brand-dark/20">{"★".repeat(5 - review.rating)}</span>
                  </div>
                  <p className="italic text-brand-dark/80" style={{ fontFamily: "Georgia, serif" }}>
                    "{review.comment}"
                  </p>
                  <p className="mt-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    {review.name}
                    {review.verifiedBuyer ? " · Verified Buyer" : ""}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="border border-brand-dark/10 p-5 text-sm text-muted-foreground">
              No reviews yet. Be the first to review this product.
            </p>
          )}

          {user ? (
            <form
              className="mt-8 max-w-xl border border-brand-dark/10 p-5"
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
                  setReviews((current) => [response.review, ...current.filter((review) =>
                    review.id !== response.review.id
                  )]);
                  setReviewComment("");
                  setReviewMessage("Review submitted successfully.");
                } catch (error) {
                  setReviewMessage(error instanceof Error ? error.message : "Unable to submit review.");
                } finally {
                  setSubmittingReview(false);
                }
              }}
            >
              <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Write a review</h3>
              <label className="block text-xs font-bold uppercase tracking-widest mb-2">
                Rating
                <select
                  value={reviewRating}
                  onChange={(event) => setReviewRating(Number(event.target.value))}
                  className="mt-2 block w-full border border-brand-dark/20 px-3 py-2"
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>{rating} star{rating !== 1 ? "s" : ""}</option>
                  ))}
                </select>
              </label>
              <label className="block text-xs font-bold uppercase tracking-widest mt-4 mb-2">
                Review
                <textarea
                  value={reviewComment}
                  onChange={(event) => setReviewComment(event.target.value)}
                  minLength={3}
                  maxLength={1000}
                  required
                  rows={4}
                  className="mt-2 block w-full border border-brand-dark/20 px-3 py-2 normal-case"
                  placeholder="Share your experience"
                />
              </label>
              {reviewMessage && (
                <p className="mb-3 text-xs font-bold text-brand-dark">{reviewMessage}</p>
              )}
              <button
                type="submit"
                disabled={submittingReview}
                className="bg-brand-dark text-background px-5 py-3 text-xs font-bold uppercase tracking-widest disabled:opacity-50"
              >
                {submittingReview ? "Submitting..." : "Submit review"}
              </button>
            </form>
          ) : (
            <p className="mt-6 text-sm text-muted-foreground">
              <Link to="/login" className="font-bold text-brand-dark underline">Sign in</Link> to write a review.
            </p>
          )}
        </div>

        <div className="mt-20">
          <h2 className="text-2xl md:text-3xl uppercase tracking-tighter mb-8">
            You may also like
          </h2>
          <ProductGrid products={related} />
        </div>
      </div>
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-brand-dark/50"
            onClick={() => setSizeGuideOpen(false)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-auto border-2 border-brand-dark bg-background p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold uppercase tracking-tight">Size guide</h2>
              <button type="button" onClick={() => setSizeGuideOpen(false)} aria-label="Close size guide">
                <X className="h-5 w-5" />
              </button>
            </div>
            {product.sizeGuideImageUrl && (
              <img
                src={product.sizeGuideImageUrl}
                alt={`${product.name} size guide`}
                className="mb-5 max-h-72 w-full rounded border object-contain"
              />
            )}
            {guideSizes.length > 0 && (
              <div className="mb-5 flex flex-wrap gap-2">
                {guideSizes.map((guideSize) => (
                  <button
                    key={guideSize}
                    type="button"
                    onClick={() => setSize(guideSize)}
                    className={`border px-3 py-2 text-xs font-bold uppercase tracking-widest ${
                      size.toLowerCase() === guideSize.toLowerCase()
                        ? "border-brand-dark bg-brand-dark text-background"
                        : "border-brand-dark/20 hover:border-brand-dark"
                    }`}
                  >
                    {guideSize}
                  </button>
                ))}
              </div>
            )}
            {selectedSizeGuide ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-muted text-xs uppercase tracking-widest">
                      <th className="border p-3">Size</th>
                      <th className="border p-3">Chest</th>
                      <th className="border p-3">Waist</th>
                      <th className="border p-3">Hip</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border p-3 font-bold">{selectedSizeGuide.size}</td>
                      <td className="border p-3">{selectedSizeGuide.chest || "—"}{selectedSizeGuide.chest ? " cm" : ""}</td>
                      <td className="border p-3">{selectedSizeGuide.waist || "—"}{selectedSizeGuide.waist ? " cm" : ""}</td>
                      <td className="border p-3">{selectedSizeGuide.hip || "—"}{selectedSizeGuide.hip ? " cm" : ""}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No measurements have been added for {size || "this size"}.
              </p>
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
}
