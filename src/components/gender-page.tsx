import { Link } from "@tanstack/react-router";
import type { Product } from "@/lib/catalog";
import { getCategories, type Category } from "@/lib/categories";
import { getProducts } from "@/lib/products";
import { PageShell, PageHero } from "@/components/page-shell";
import { ProductGrid } from "@/components/product-card";
import { useEffect, useMemo, useState } from "react";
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
        eyebrow={`Shop / ${department}`}
        title={department}
        subtitle="Curated pieces for every part of your wardrobe."
      />
      <section className="py-16 md:py-20 px-6 md:px-8 max-w-7xl mx-auto">
        <h2 className="text-2xl md:text-3xl uppercase tracking-tighter mb-10">Categories</h2>
        {loading && <p className="text-sm uppercase tracking-widest">Loading categories...</p>}
        {error && <p className="text-sm text-red-700">{error}</p>}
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
                className="group block relative overflow-hidden bg-muted aspect-[4/5]"
              >
                {imageSrc ? (
                  <img
                    src={imageSrc}
                    alt={cat.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                ) : (
                  <div className="absolute inset-0 bg-brand-dark/20" aria-hidden="true" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-2xl md:text-3xl uppercase text-background tracking-tighter">
                    {cat.name}
                  </h3>
                  <p className="text-background/80 text-sm mt-1">{cat.description}</p>
                  <span className="inline-block mt-4 text-brand-accent text-xs font-bold uppercase tracking-widest border-b-2 border-brand-accent pb-1">
                    Shop {cat.name} →
                  </span>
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
        <section className="py-16 px-6 text-center">
          <p className="text-sm">Category not found.</p>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <header className="bg-brand-dark text-background py-16 md:py-20 px-6 md:px-8">
        <div className="max-w-7xl mx-auto">
          <nav className="text-xs font-bold uppercase tracking-widest text-background/60 flex gap-2 mb-6">
            <Link to="/" className="hover:text-brand-accent">
              Home
            </Link>
            <span>/</span>
            <Link to={genderRoutes[slug]} className="hover:text-brand-accent">
              {slug}
            </Link>
            <span>/</span>
            <span className="text-brand-accent">{found?.name}</span>
          </nav>

          <h1 className="text-5xl md:text-7xl uppercasetracking-tighter text-background">
            {found?.name}
          </h1>

          <p className="mt-4 text-lg max-w-xl font-light text-background/80">
            {found?.description}
          </p>
        </div>
      </header>

      {loading && (
        <section className="py-16 px-6 text-center">
          <p className="text-sm uppercase tracking-widest">Loading products...</p>
        </section>
      )}

      {!loading && error && (
        <section className="py-16 px-6 text-center">
          <p className="text-sm text-red-700">{error}</p>
        </section>
      )}

      {!loading && !error && subcategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-6 md:px-8 pt-10">
          <h2 className="text-xl md:text-2xl uppercase tracking-tighter mb-5">
            Shop subcategories
          </h2>
          <div className="flex flex-wrap gap-3">
            {subcategories.map((category) => (
              <Link
                key={category.id}
                to={categoryRoutes[slug]}
                params={{ category: category.slug }}
                className="border border-brand-dark/20 px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-brand-dark hover:text-background transition-colors"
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
    <section className="py-12 md:py-16 px-6 md:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
          {filtered.length} Items
        </p>
        <div className="flex flex-wrap gap-3 items-center">
          {showSearch && (
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search"
              className="bg-background border border-brand-dark/20 px-3 py-2 text-sm uppercase tracking-widest font-bold focus:outline-none focus:border-brand-dark"
            />
          )}
          <select
            value={size}
            onChange={(e) => {
              setSize(e.target.value);
              setPage(1);
            }}
            className="bg-background border border-brand-dark/20 px-3 py-2 text-xs uppercase tracking-widest font-bold"
          >
            <option value="">All sizes</option>
            {allSizes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select
            value={color}
            onChange={(e) => {
              setColor(e.target.value);
              setPage(1);
            }}
            className="bg-background border border-brand-dark/20 px-3 py-2 text-xs uppercase tracking-widest font-bold"
          >
            <option value="">All colors</option>
            {allColors.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            className="bg-background border border-brand-dark/20 px-3 py-2 text-xs uppercase tracking-widest font-bold"
          >
            <option value="featured">Featured</option>
            <option value="new">New First</option>
            <option value="price-asc">Price ↑</option>
            <option value="price-desc">Price ↓</option>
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
              className={`w-9 h-9 text-xs font-bold uppercase tracking-widest border ${safePage === i + 1 ? "bg-brand-dark text-background border-brand-dark" : "border-brand-dark/20 text-brand-dark hover:border-brand-dark"}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
