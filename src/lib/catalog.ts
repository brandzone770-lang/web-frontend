import tee from "@/assets/product-tee.jpg";
import denim from "@/assets/product-denim.jpg";
import cargo from "@/assets/product-cargo.jpg";
import hero from "@/assets/hero.jpg";

export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  meta: string;
  description: string;
  img: string;
  gallery: string[];
  sizes: string[];
  colors: string[];
  variants?: ProductVariant[];
  stock: number;
  inStock: boolean;
  gender: "men" | "women" | "kids";
  categorySlug: string;
  isNew?: boolean;
  rating: number;
  reviewCount: number;
  createdAt?: string;
};

export type ProductVariant = {
  id: string;
  sku: string;
  size: string;
  color: string;
  stock: number;
};

export type Collection = {
  slug: string;
  name: string;
  blurb: string;
  cover: string;
};

export const COLLECTIONS: Collection[] = [
  { slug: "the-edit", name: "The Edit", blurb: "The buying team's seasonal picks.", cover: hero },
  {
    slug: "premium-denim",
    name: "Premium Denim",
    blurb: "Raw indigo and vintage washes.",
    cover: denim,
  },
  {
    slug: "cargo-essentials",
    name: "Cargo Essentials",
    blurb: "Utility cuts for every wardrobe.",
    cover: cargo,
  },
  {
    slug: "heavyweight-tees",
    name: "Heavyweight Tees",
    blurb: "Premium cotton, built to last.",
    cover: tee,
  },
  {
    slug: "best-sellers",
    name: "Best Sellers",
    blurb: "The pieces flying off the rack.",
    cover: tee,
  },
  {
    slug: "seasonal-picks",
    name: "Seasonal Picks",
    blurb: "Of-the-moment statement layers.",
    cover: denim,
  },
];

export const getCollection = (slug: string): Collection | null =>
  COLLECTIONS.find((collection) => collection.slug === slug) ?? null;

let storeCurrency = "LKR";

export const setStoreCurrency = (currency: string) => {
  if (/^[A-Z]{3}$/.test(currency)) storeCurrency = currency;
};

export const formatPrice = (n: number, currency = storeCurrency): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(n);
