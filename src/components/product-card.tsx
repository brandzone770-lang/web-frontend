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
    <article className="group relative">
      <Link
        to="/product/$slug"
        params={{ slug: product.slug }}
        className="block"
      >
        <div className="relative w-full aspect-[4/5] bg-muted overflow-hidden mb-4">
          {product.img && !imageFailed ? (
            <img
              src={product.img}
              alt={product.name}
              loading="lazy"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground" aria-label="Image unavailable">
              <ImageOff className="h-8 w-8" />
            </div>
          )}
          {product.isNew && (
            <span className="absolute top-3 left-3 bg-brand-accent text-brand-dark px-2 py-1 text-[10px] font-bold uppercase tracking-widest">
              New
            </span>
          )}
        </div>
      </Link>
      <button
        type="button"
        onClick={(e) => { e.preventDefault(); wl.toggle(product.id); }}
        aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
        className="absolute top-3 right-3 bg-background/90 backdrop-blur p-2 hover:bg-brand-accent transition-colors"
      >
        <Heart className={`w-4 h-4 ${liked ? "fill-brand-dark text-brand-dark" : "text-brand-dark"}`} />
      </button>
      <div className="flex min-w-0 justify-between items-start gap-2">
        <div className="min-w-0">
          <Link to="/product/$slug" params={{ slug: product.slug }}>
            <h3 className="break-words font-bold uppercase text-sm hover:text-brand-muted">{product.name}</h3>
          </Link>
          <p className="text-xs text-muted-foreground">{product.meta}</p>
        </div>
        <span className="shrink-0 font-black whitespace-nowrap text-sm">{formatPrice(product.price)}</span>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return <p className="text-center text-muted-foreground py-20 uppercase tracking-widest text-sm">No products match your filters.</p>;
  }
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}
