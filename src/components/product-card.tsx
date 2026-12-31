import { Link } from "@tanstack/react-router";
import { Heart, ImageOff } from "lucide-react";
import { useState } from "react";
import { formatPrice, type Product } from "@/lib/catalog";
import { useWishlist } from "@/lib/store";

export function ProductCard({ product }: { product: Product }) {
  const [imageFailed, setImageFailed] = useState(false);
  const wl = useWishlist();
  const liked = wl.has(product.id);

  return (
    <article className="group relative flex flex-col">
      <div className="relative w-full aspect-[4/5] bg-[#F5F5F2] rounded-2xl overflow-hidden mb-3.5 transition-all duration-300 group-hover:bg-[#EBEBE6]">
        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className="block w-full h-full"
        >
          {product.img && !imageFailed ? (
            <img
              src={product.img}
              alt={product.name}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-neutral-400" aria-label="Image unavailable">
              <ImageOff className="h-8 w-8" />
            </div>
          )}
        </Link>

        {product.isNew && (
          <span className="absolute top-3 left-3 bg-[#FFD000] text-[#111111] px-2.5 py-1 text-[10px] font-display font-black uppercase tracking-wider rounded-md shadow-xs pointer-events-none z-10">
            New
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            wl.toggle(product.id);
          }}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-xs w-11 h-11 flex items-center justify-center rounded-full shadow-sm hover:bg-[#FFD000] hover:text-[#111111] transition-all duration-200 z-10 cursor-pointer"
        >
          <Heart className={`w-4 h-4 transition-colors ${liked ? "fill-[#111111] text-[#111111]" : "text-[#111111]"}`} />
        </button>
      </div>

      <div className="flex flex-col sm:flex-row min-w-0 justify-between items-start gap-1 sm:gap-2 px-1">
        <div className="min-w-0 flex-1">
          <Link to="/product/$slug" params={{ slug: product.slug }}>
            <h3 className="break-words font-display font-bold uppercase text-sm tracking-tight text-[#111111] group-hover:text-neutral-600 transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>
          {product.meta && (
            <p className="text-xs text-neutral-600 uppercase tracking-wider mt-0.5 line-clamp-1">{product.meta}</p>
          )}
        </div>
        <span className="shrink-0 font-display font-black whitespace-nowrap text-sm text-[#111111]">
          {formatPrice(product.price)}
        </span>
      </div>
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
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
