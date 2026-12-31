import { Link } from "@tanstack/react-router";
import { Heart, ImageOff } from "lucide-react";
import { useState } from "react";
import { formatPrice, type Product } from "@/lib/catalog";
import { useWishlist } from "@/lib/store";

export function ProductCard({
  product,
  variant = "default",
}: {
  product: Product;
  variant?: "default" | "compact";
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const [secondaryFailed, setSecondaryFailed] = useState(false);
  const wl = useWishlist();
  const liked = wl.has(product.id);
  const secondaryImg = product.gallery?.find((img) => img && img !== product.img);
  const hasDiscount =
    typeof product.compareAtPrice === "number" && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;
  const colorCount = Array.isArray(product.colors) ? product.colors.filter(Boolean).length : 0;
  const isCompact = variant === "compact";

  return (
    <article
      className={
        isCompact
          ? "group relative bg-[#F5F4F0] rounded-xl p-3 flex flex-col justify-between hover:shadow-lg transition-all duration-300 border border-transparent hover:border-[#E5E5E5]"
          : "group relative flex flex-col"
      }
    >
      <div
        className={
          isCompact
            ? "relative aspect-square w-full overflow-hidden rounded-lg mb-3 bg-white/60"
            : "relative w-full aspect-[4/5] bg-[#F5F4F0] rounded-2xl overflow-hidden mb-3.5 transition-colors duration-300 group-hover:bg-[#EAE8E1]"
        }
      >
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className="block w-full h-full relative"
        >
          {product.img && !imageFailed ? (
            <>
              <img
                src={product.img}
                alt={product.name}
                loading="lazy"
                onError={() => setImageFailed(true)}
                className={`w-full h-full ${isCompact ? "object-contain" : "object-cover"} transition-all duration-500 ${
                  secondaryImg && !secondaryFailed
                    ? "group-hover:opacity-0"
                    : "group-hover:scale-105"
                }`}
              />
              {secondaryImg && !secondaryFailed && (
                <img
                  src={secondaryImg}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  onError={() => setSecondaryFailed(true)}
                  className={`absolute inset-0 w-full h-full ${isCompact ? "object-contain" : "object-cover"} opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:scale-105`}
                />
              )}
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-neutral-400" aria-label="Image unavailable">
              <ImageOff className="h-8 w-8" />
            </div>
          )}
        </Link>

        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 pointer-events-none z-10">
          {product.isNew && (
            <span className="bg-[#FDC600] text-[#101010] px-2.5 py-1 text-[10px] font-display font-black uppercase tracking-wider rounded-md shadow-xs">
              New
            </span>
          )}
          {hasDiscount && discountPercent > 0 && (
            <span className="bg-[#101010] text-white px-2.5 py-1 text-[10px] font-display font-black uppercase tracking-wider rounded-md shadow-xs">
              -{discountPercent}%
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            wl.toggle(product.id);
          }}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2 right-2 bg-white/90 backdrop-blur-xs w-11 h-11 flex items-center justify-center rounded-full shadow-sm hover:bg-[#FDC600] hover:text-[#101010] transition-all duration-200 z-10 cursor-pointer"
        >
          <Heart className={`w-4 h-4 transition-colors ${liked ? "fill-[#101010] text-[#101010]" : "text-[#101010]"}`} />
        </button>
      </div>

      {isCompact ? (
        <div className="min-w-0">
          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            className="block text-xs font-bold uppercase text-[#101010] hover:underline decoration-[#FDC600] decoration-2 underline-offset-4 line-clamp-2 transition-colors"
          >
            {product.name}
          </Link>
          <div className="mt-1 flex flex-wrap items-baseline gap-2">
            <span className="text-xs font-black text-[#101010] whitespace-nowrap">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-[11px] text-[#595959] line-through whitespace-nowrap">
                {formatPrice(product.compareAtPrice!)}
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row min-w-0 justify-between items-start gap-1 sm:gap-2 px-1">
          <div className="min-w-0 flex-1">
            <Link to="/product/$slug" params={{ slug: product.slug }}>
              <h3 className="break-words font-display font-bold uppercase text-sm tracking-tight text-[#101010] group-hover:text-neutral-600 transition-colors line-clamp-2">
                {product.name}
              </h3>
            </Link>
            <p className="text-xs text-[#595959] uppercase tracking-wider mt-0.5 line-clamp-1">
              {product.meta || product.categorySlug}
              {colorCount > 1 ? ` · ${colorCount} Colors` : ""}
            </p>
          </div>
          <div className="shrink-0 flex flex-row sm:flex-col items-baseline sm:items-end gap-2 sm:gap-0.5">
            <span className="font-display font-black whitespace-nowrap text-sm text-[#101010]">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-[11px] font-medium text-[#595959] line-through whitespace-nowrap">
                {formatPrice(product.compareAtPrice!)}
              </span>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="text-center py-20 bg-[#F5F5F2] rounded-2xl">
        <p className="font-display font-bold uppercase tracking-widest text-sm text-neutral-500">
          No products match your filters.
        </p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6 lg:gap-8">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
