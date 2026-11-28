import { Link } from "@tanstack/react-router";
import type { Product } from "@/lib/catalog";
import { getCategories, type Category } from "@/lib/categories";
import { getProducts } from "@/lib/products";
import { PageShell, PageHero } from "@/components/page-shell";
import { ProductGrid } from "@/components/product-card";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronRight, SlidersHorizontal } from "lucide-react";

const categoryDefaultImages: Record<string, string> = {
  // Men's Floor Categories
  "men-clothing": "/images/mens-floor.webp",
  "men-shoes": "/images/category-men-shoes.webp",
  "men-accessories": "/images/category-men-accessories.webp",
  "men-tshirts": "/images/product-black-tshirt.webp",
  "men-hoodies-sweatshirts": "/images/product-white-hoodie.webp",
  "men-jackets-coats": "/images/product-sweatshirt.webp",
  "men-polo-shirts": "/images/product-polo-shirt.webp",
  "men-caps-hats": "/images/category-men-accessories.webp",
  "men-sneakers": "/images/category-men-shoes.webp",
  "men-boots": "/images/category-men-shoes.webp",
  "men-sandals": "/images/category-men-shoes.webp",
  "men-slippers": "/images/category-men-shoes.webp",
  "men-sports-shoes": "/images/category-men-shoes.webp",
  "men-formal-shoes": "/images/category-men-shoes.webp",
  "men-jeans": "/images/mens-floor.webp",
  "men-trousers": "/images/mens-floor.webp",
  "men-shorts": "/images/mens-floor.webp",
  "men-activewear": "/images/mens-floor.webp",
  "men-shirts": "/images/product-polo-shirt.webp",
  "men-sunglasses": "/images/category-women-accessories.webp",
  "men-watches": "/images/category-men-accessories.webp",
  "men-wallets": "/images/category-men-accessories.webp",
  "men-belts": "/images/category-men-accessories.webp",
  "men-bags": "/images/category-men-accessories.webp",
  "men-jewellery": "/images/category-women-accessories.webp",

  // Women's Atelier Categories
  "women-clothing": "/images/womens-atelier.webp",
  "women-shoes": "/images/category-women-shoes.webp",
  "women-accessories": "/images/category-women-accessories.webp",
  "women-tops-tshirts": "/images/womens-atelier.webp",
  "women-shirts-blouses": "/images/womens-atelier.webp",
  "women-dresses": "/images/womens-atelier.webp",
  "women-skirts": "/images/womens-atelier.webp",
  "women-jeans": "/images/womens-atelier.webp",
  "women-trousers": "/images/womens-atelier.webp",
  "women-shorts": "/images/womens-atelier.webp",
  "women-jackets-coats": "/images/product-sweatshirt.webp",
  "women-activewear": "/images/womens-atelier.webp",
  "women-sneakers": "/images/category-women-shoes.webp",
  "women-heels": "/images/category-women-shoes.webp",
  "women-sandals": "/images/category-women-shoes.webp",
  "women-boots": "/images/category-women-shoes.webp",
  "women-flats": "/images/category-women-shoes.webp",
  "women-sunglasses": "/images/category-women-accessories.webp",
  "women-handbags": "/images/category-women-accessories.webp",
  "women-jewellery": "/images/category-women-accessories.webp",
  "women-watches": "/images/category-women-accessories.webp",
  "women-belts": "/images/category-women-accessories.webp",
  "women-scarves": "/images/category-women-accessories.webp",

  // Little Citizens (Kids) Categories
  "kids-boys-clothing": "/images/little-citizens.webp",
  "boys-clothing": "/images/little-citizens.webp",
  "kids-girls-clothing": "/images/category-kids-girls.webp",
  "girls-clothing": "/images/category-kids-girls.webp",
  "kids-baby-clothing": "/images/little-citizens.webp",
  "baby-clothing": "/images/little-citizens.webp",
  "kids-school-wear": "/images/little-citizens.webp",
  "school-wear": "/images/little-citizens.webp",
  "kids-party-wear": "/images/category-kids-girls.webp",
  "party-wear": "/images/category-kids-girls.webp",
  "kids-casual-wear": "/images/little-citizens.webp",
  "casual-wear": "/images/little-citizens.webp",
  "kids-activewear": "/images/little-citizens.webp",
  "activewear": "/images/little-citizens.webp",
  "kids-shoes": "/images/category-kids-shoes.webp",
  "kids-bags-backpacks": "/images/category-men-accessories.webp",
  "bags-backpacks": "/images/category-men-accessories.webp",
  "kids-accessories": "/images/category-men-accessories.webp",

  // Generic Fallbacks
  clothing: "/images/mens-floor.webp",
  shoes: "/images/category-men-shoes.webp",
  accessories: "/images/category-men-accessories.webp",
};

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

export function GenderView({
  slug,
  initialCategories,
}: {
  slug: "men" | "women" | "kids";
  initialCategories?: Category[];
}) {
  const [categories, setCategories] = useState<Category[]>(initialCategories ?? []);
  const [loading, setLoading] = useState(!initialCategories || initialCategories.length === 0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialCategories && initialCategories.length > 0) {
      setCategories(initialCategories);
      setLoading(false);
      return;
    }
    getCategories(slug)
      .then((cats) => {
        setCategories(cats);
        setError("");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load categories"))
      .finally(() => setLoading(false));
  }, [slug, initialCategories]);

  const department = { men: "Men", women: "Women", kids: "Kids" }[slug];
  const groups = useMemo(() => {
    const directGroups = categories.filter(
      (category) =>
        category.parent?.slug === slug ||
        (category.parentId && categories.find((c) => c.id === category.parentId)?.slug === slug),
    );
    return directGroups.length > 0 ? directGroups : categories;
  }, [categories, slug]);

  return (
    <PageShell>
      <PageHero
        eyebrow={`The Department · ${department}`}
        title={department}
        subtitle="Curated streetwear and luxury casuals crafted for effortless personal expression."
      />
      <section className="py-14 md:py-20 px-6 md:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="w-8 h-1 bg-[#FFD000] mb-3" />
            <h2 className="text-2xl md:text-3xl font-display font-black uppercase tracking-tight text-[#111111]">
              Browse Categories
            </h2>
          </div>
          <span className="text-xs font-display font-bold uppercase tracking-widest text-neutral-400">
            {groups.length} Collections
          </span>
        </div>

        {loading && (
          <div className="py-16 text-center">
            <p className="text-xs font-display font-bold uppercase tracking-widest text-neutral-400 animate-pulse">
              Loading categories...
            </p>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {groups.map((cat) => {
            const imageSrc =
              cat.image ||
              categoryDefaultImages[cat.slug] ||
              categoryDefaultImages[cat.legacySlug || ""] ||
              categoryDefaultImages[`${slug}-${cat.slug}`];
            return (
              <Link
                key={cat.id}
                to={categoryRoutes[slug]}
                params={{ category: cat.slug }}
                className="group relative block overflow-hidden rounded-2xl bg-neutral-900 aspect-[4/5] shadow-xs"
              >
                {imageSrc ? (
                  <img
                    src={imageSrc}
                    alt={cat.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 opacity-90"
                  />
                ) : (
                  <div className="absolute inset-0 bg-neutral-900" aria-hidden="true" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-4">
                  <div>
                    <span className="inline-block text-[#FFD000] text-[10px] font-display font-bold uppercase tracking-widest mb-1.5">
                      Explore
                    </span>
                    <h3 className="text-2xl md:text-3xl font-display font-black uppercase text-white tracking-tight">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="text-neutral-300 text-xs mt-1 line-clamp-2 max-w-xs">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-200">
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </PageShell>
  );
}

export function CategoryView({
  slug,
  categorySlug,
}: {
  slug: "men" | "women" | "kids";
  categorySlug: string;
}) {
  const [found, setFound] = useState<Category | null>(null);
  const [subcategories, setSubcategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const categories = await getCategories(slug);
        const category =
          categories.find(
            (item) =>
              item.slug === categorySlug ||
              item.legacySlug === categorySlug ||
              item.slug === `${slug}-${categorySlug}` ||
              (item.legacySlug && item.legacySlug === `${slug}-${categorySlug}`),
          ) ?? null;
        if (!category) throw new Error("Category not found");
        const backendProducts = await getProducts(category.slug, slug);

        if (!cancelled) {
          setFound(category);
          setSubcategories(categories.filter((item) => item.parentId === category.id));
          setProducts(backendProducts.filter((product) => product.gender === slug));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load products");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [slug, categorySlug]);

  if (!found && !loading && !error) {
    return (
      <PageShell>
        <section className="py-20 px-6 text-center">
          <p className="text-sm font-display font-bold uppercase tracking-widest text-neutral-500">
            Category not found.
          </p>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <header className="bg-[#111111] text-white py-14 md:py-20 px-6 md:px-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto">
          <nav className="text-xs font-display font-bold uppercase tracking-widest text-white/50 flex items-center gap-2 mb-6 flex-wrap">
            <Link to="/" className="hover:text-[#FFD000] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-white/30" />
            <Link to={genderRoutes[slug]} className="hover:text-[#FFD000] transition-colors capitalize">
              {slug}
            </Link>
            <ChevronRight className="w-3 h-3 text-white/30" />
            <span className="text-[#FFD000]">{found?.name}</span>
          </nav>

          <div className="w-10 h-1 bg-[#FFD000] mb-4" />
          <h1 className="text-4xl md:text-6xl font-display font-black uppercase tracking-tight text-white">
            {found?.name}
          </h1>

          {found?.description && (
            <p className="mt-4 text-base md:text-lg max-w-2xl font-light text-white/80 leading-relaxed">
              {found?.description}
            </p>
          )}
        </div>
      </header>

      {loading && (
        <section className="py-20 px-6 text-center">
          <p className="text-xs font-display font-bold uppercase tracking-widest text-neutral-400 animate-pulse">
            Loading products...
          </p>
        </section>
      )}

      {!loading && error && (
        <section className="py-16 px-6 max-w-xl mx-auto text-center">
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl">
            {error}
          </div>
        </section>
      )}

      {!loading && !error && subcategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 md:px-8 pt-8">
          <h2 className="text-xs font-display font-bold uppercase tracking-widest text-neutral-400 mb-3">
            Subcategories
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {subcategories.map((category) => (
              <Link
                key={category.id}
                to={categoryRoutes[slug]}
                params={{ category: category.slug }}
                className="rounded-full border border-neutral-300 px-4 py-2 text-xs font-display font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {!loading && !error && <FilterableGrid initialProducts={products} />}
    </PageShell>
  );
}

const PAGE_SIZE = 12;

export function FilterableGrid({
  initialProducts,
  showSearch = false,
}: {
  initialProducts: Product[];
  showSearch?: boolean;
}) {
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc" | "new">("featured");
  const [size, setSize] = useState<string>("");
  const [color, setColor] = useState<string>("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = [...initialProducts];
    if (size) list = list.filter((p) => p.sizes.includes(size));
    if (color) list = list.filter((p) => p.colors.includes(color));
    if (q.trim()) {
      const needle = q.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(needle));
    }
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "new") list.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    return list;
  }, [initialProducts, size, color, q, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const allSizes = Array.from(new Set(initialProducts.flatMap((p) => p.sizes)));
  const allColors = Array.from(new Set(initialProducts.flatMap((p) => p.colors)));

  return (
    <section className="py-10 md:py-14 px-6 md:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 pb-4 border-b border-neutral-200">
        <p className="text-xs font-display font-bold uppercase tracking-widest text-neutral-500">
          Showing <span className="text-[#111111]">{filtered.length}</span> pieces
        </p>

        <div className="flex flex-wrap gap-2.5 items-center">
          {showSearch && (
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search..."
              className="bg-[#F5F5F2] border border-transparent rounded-full px-4 py-2 text-xs font-display font-bold tracking-wider focus:outline-none focus:border-[#111111]"
            />
          )}

          {allSizes.length > 0 && (
            <select
              value={size}
              onChange={(e) => {
                setSize(e.target.value);
                setPage(1);
              }}
              className="bg-[#F5F5F2] border border-transparent rounded-full px-4 py-2 text-xs font-display font-bold uppercase tracking-wider text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
            >
              <option value="">All sizes</option>
              {allSizes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          )}

          {allColors.length > 0 && (
            <select
              value={color}
              onChange={(e) => {
                setColor(e.target.value);
                setPage(1);
              }}
              className="bg-[#F5F5F2] border border-transparent rounded-full px-4 py-2 text-xs font-display font-bold uppercase tracking-wider text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
            >
              <option value="">All colors</option>
              {allColors.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="bg-[#F5F5F2] border border-transparent rounded-full px-4 py-2 text-xs font-display font-bold uppercase tracking-wider text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
          >
            <option value="featured">Sort: Featured</option>
            <option value="new">Sort: New First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <ProductGrid products={paged} />

      {pageCount > 1 && (
        <div className="flex justify-center gap-2 mt-12">
          {Array.from({ length: pageCount }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`w-9 h-9 rounded-full text-xs font-display font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                safePage === i + 1
                  ? "bg-[#FFD000] text-[#111111] font-black"
                  : "bg-[#F5F5F2] text-[#111111] hover:bg-neutral-200"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
