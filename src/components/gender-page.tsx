import { Link } from "@tanstack/react-router";
import type { Product } from "@/lib/catalog";
import { getCategories, type Category } from "@/lib/categories";
import { getProducts } from "@/lib/products";
import { PageShell, PageHero } from "@/components/page-shell";
import { ProductGrid } from "@/components/product-card";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronRight, SlidersHorizontal } from "lucide-react";

const genderTitles = {
  men: "Men's",
  women: "Women's",
  kids: "Kids'",
} as const;

/** Builds canonical, title, description, and Open Graph tags for a department category route. */
export function buildCategoryHead(gender: "men" | "women" | "kids", categorySlug: string) {
  const label =
    categorySlug
      .replace(new RegExp(`^${gender}-`), "")
      .split("-")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ") || "Collection";
  const title = `${genderTitles[gender]} ${label} — Brand Zone Makola`;
  const url = `https://www.brand-zone.lk/${gender}/${categorySlug}`;
  return {
    links: [{ rel: "canonical", href: url }],
    meta: [
      { title },
      {
        name: "description",
        content: `Shop ${genderTitles[gender].toLowerCase()} ${label.toLowerCase()} at Brand Zone in Makola, Sri Lanka with islandwide delivery.`,
      },
      { property: "og:title", content: title },
      { property: "og:url", content: url },
    ],
  };
}
import menClothingImg from "@/assets/men-clothing.jpg";
import menShoesImg from "@/assets/men-shoes.jpg";
import menAccessoriesImg from "@/assets/men-accessories.jpg";
import womenClothingImg from "@/assets/women-clothing.jpg";
import womenShoesImg from "@/assets/women-shoes.jpg";
import womenAccessoriesImg from "@/assets/women-accessories.jpg";
import kidsBoysClothingImg from "@/assets/kids-boys-clothing.jpg";
import kidsGirlsClothingImg from "@/assets/kids-girls-clothing.jpg";
import kidsBabyClothingImg from "@/assets/kids-baby-clothing.jpg";
import kidsSchoolWearImg from "@/assets/kids-school-wear.jpg";
import kidsPartyWearImg from "@/assets/kids-party-wear.jpg";
import kidsCasualWearImg from "@/assets/kids-casual-wear.jpg";
import kidsActivewearImg from "@/assets/kids-activewear.jpg";
import kidsShoesImg from "@/assets/kids-shoes.jpg";
import kidsBagsBackpacksImg from "@/assets/kids-bags-backpacks.jpg";
import kidsAccessoriesImg from "@/assets/kids-accessories.jpg";

const categoryDefaultImages: Record<string, string> = {
  "men-clothing": menClothingImg,
  "men-shoes": menShoesImg,
  "men-accessories": menAccessoriesImg,
  "women-clothing": womenClothingImg,
  "women-shoes": womenShoesImg,
  "women-accessories": womenAccessoriesImg,
  clothing: menClothingImg,
  shoes: menShoesImg,
  accessories: menAccessoriesImg,
  "kids-boys-clothing": kidsBoysClothingImg,
  "boys-clothing": kidsBoysClothingImg,
  "kids-girls-clothing": kidsGirlsClothingImg,
  "girls-clothing": kidsGirlsClothingImg,
  "kids-baby-clothing": kidsBabyClothingImg,
  "baby-clothing": kidsBabyClothingImg,
  "kids-school-wear": kidsSchoolWearImg,
  "school-wear": kidsSchoolWearImg,
  "kids-party-wear": kidsPartyWearImg,
  "party-wear": kidsPartyWearImg,
  "kids-casual-wear": kidsCasualWearImg,
  "casual-wear": kidsCasualWearImg,
  "kids-activewear": kidsActivewearImg,
  "activewear": kidsActivewearImg,
  "kids-shoes": kidsShoesImg,
  "kids-bags-backpacks": kidsBagsBackpacksImg,
  "bags-backpacks": kidsBagsBackpacksImg,
  "kids-accessories": kidsAccessoriesImg,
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
      <section className="py-12 md:py-20 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <div>
            <div className="w-8 h-1 bg-[#FFD000] mb-3" />
            <h2 className="text-2xl md:text-3xl font-display font-black uppercase tracking-tight text-[#111111]">
              Browse Categories
            </h2>
          </div>
          <span className="text-xs font-display font-bold uppercase tracking-widest text-[#595959]">
            {groups.length} Collections
          </span>
        </div>

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="animate-pulse rounded-2xl bg-[#F5F5F2] aspect-[4/5]" />
            ))}
          </div>
        )}

        {error && (
          <div className="p-5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex flex-wrap items-center justify-between gap-3" role="alert">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-11 px-5 py-2 rounded-full bg-[#111111] text-[#FFD000] text-xs font-display font-bold uppercase tracking-wider cursor-pointer"
            >
              Try Again
            </button>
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
                  <div className="min-w-0 flex-1">
                    <span className="inline-block text-[#FFD000] text-xs font-display font-bold uppercase tracking-widest mb-1.5">
                      Explore
                    </span>
                    <h3 className="text-2xl md:text-3xl font-display font-black uppercase text-white tracking-tight break-words">
                      {cat.name}
                    </h3>
                    {cat.description && (
                      <p className="text-neutral-200 text-xs mt-1 line-clamp-2 max-w-xs">
                        {cat.description}
                      </p>
                    )}
                  </div>
                  <div className="w-11 h-11 rounded-full bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-200">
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
      <header className="bg-[#111111] text-white py-12 md:py-20 px-4 sm:px-6 md:px-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto">
          <nav aria-label="Breadcrumb" className="text-xs font-display font-bold uppercase tracking-widest text-white/75 flex items-center gap-1 mb-6 flex-wrap">
            <Link to="/" className="inline-flex min-h-11 items-center py-1 px-1 hover:text-[#FFD000] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3 text-white/40" aria-hidden="true" />
            <Link to={genderRoutes[slug]} className="inline-flex min-h-11 items-center py-1 px-1 hover:text-[#FFD000] transition-colors capitalize">
              {slug}
            </Link>
            <ChevronRight className="w-3 h-3 text-white/40" aria-hidden="true" />
            <span className="text-[#FFD000] px-1">{found?.name}</span>
          </nav>

          <div className="w-10 h-1 bg-[#FFD000] mb-4" />
          <h1 className="text-[clamp(1.875rem,8vw,3.75rem)] font-display font-black uppercase tracking-tight text-white break-words">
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
        <section className="py-12 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 md:gap-6 lg:gap-8">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="animate-pulse rounded-2xl bg-[#F5F5F2] aspect-[4/5]" />
          ))}
        </section>
      )}

      {!loading && error && (
        <section className="py-16 px-6 max-w-xl mx-auto text-center" role="alert">
          <div className="p-5 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl space-y-3">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-11 px-6 py-2.5 rounded-full bg-[#111111] text-[#FFD000] text-xs font-display font-bold uppercase tracking-wider cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </section>
      )}

      {!loading && !error && subcategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 pt-8">
          <h2 className="text-xs font-display font-bold uppercase tracking-widest text-[#595959] mb-3">
            Subcategories
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {subcategories.map((category) => (
              <Link
                key={category.id}
                to={categoryRoutes[slug]}
                params={{ category: category.slug }}
                className="inline-flex min-h-11 items-center rounded-full border border-neutral-300 px-4 py-2 text-xs font-display font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-white transition-colors"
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
  initialQuery = "",
}: {
  initialProducts: Product[];
  showSearch?: boolean;
  initialQuery?: string;
}) {
  const [sort, setSort] = useState<"featured" | "price-asc" | "price-desc" | "new">("featured");
  const [size, setSize] = useState<string>("");
  const [color, setColor] = useState<string>("");
  const [q, setQ] = useState(initialQuery);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setQ(initialQuery);
    setPage(1);
  }, [initialQuery]);

  const filtered = useMemo(() => {
    let list = [...initialProducts];
    if (size) list = list.filter((p) => p.sizes.includes(size));
    if (color) list = list.filter((p) => p.colors.includes(color));
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          (p.meta || "").toLowerCase().includes(needle) ||
          p.categorySlug.toLowerCase().includes(needle) ||
          p.gender.toLowerCase().includes(needle),
      );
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
    <section className="py-10 md:py-14 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 pb-4 border-b border-neutral-200">
        <p className="text-xs font-display font-bold uppercase tracking-widest text-neutral-600">
          Showing <span className="text-[#111111]">{filtered.length}</span> pieces
        </p>

        <div className="flex flex-wrap gap-2.5 items-center">
          {showSearch && (
            <input
              type="search"
              aria-label="Search products"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search products..."
              className="w-full sm:w-auto min-h-11 bg-[#F5F5F2] border border-transparent rounded-full px-4 py-2 text-xs font-display font-bold tracking-wider focus:outline-none focus:border-[#111111]"
            />
          )}

          {allSizes.length > 0 && (
            <select
              aria-label="Filter by size"
              value={size}
              onChange={(e) => {
                setSize(e.target.value);
                setPage(1);
              }}
              className="min-h-11 bg-[#F5F5F2] border border-transparent rounded-full px-4 py-2 text-xs font-display font-bold uppercase tracking-wider text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
            >
              <option value="">All sizes</option>
              {allSizes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          )}

          {allColors.length > 0 && (
            <select
              aria-label="Filter by color"
              value={color}
              onChange={(e) => {
                setColor(e.target.value);
                setPage(1);
              }}
              className="min-h-11 bg-[#F5F5F2] border border-transparent rounded-full px-4 py-2 text-xs font-display font-bold uppercase tracking-wider text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
            >
              <option value="">All colors</option>
              {allColors.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="min-h-11 bg-[#F5F5F2] border border-transparent rounded-full px-4 py-2 text-xs font-display font-bold uppercase tracking-wider text-[#111111] focus:outline-none focus:border-[#111111] cursor-pointer"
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
        <div className="flex flex-wrap justify-center gap-2 mt-12">
          {Array.from({ length: pageCount }).map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Page ${i + 1}`}
              aria-current={safePage === i + 1 ? "page" : undefined}
              onClick={() => setPage(i + 1)}
              className={`w-11 h-11 rounded-full text-xs font-display font-bold uppercase tracking-wider transition-colors cursor-pointer ${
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
