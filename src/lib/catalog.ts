import tee from "@/assets/product-tee.jpg";
import denim from "@/assets/product-denim.jpg";
import cargo from "@/assets/product-cargo.jpg";
import hero from "@/assets/hero.jpg";
import heavyweightTeesImg from "@/assets/collection-heavyweight-tees.jpg";
import bestSellersImg from "@/assets/collection-best-sellers.jpg";
import seasonalPicksImg from "@/assets/collection-seasonal-picks.jpg";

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
  sizeGuideImageUrl?: string;
  sizeGuideImagePublicId?: string;
  sizeGuide?: Array<{ size: string; chest: string; waist: string; hip: string }>;
};

export type ProductVariant = {
  id: string;
  sku: string;
  size: string;
  color: string;
  stock: number;
  imageUrl?: string;
  imagePublicId?: string;
};

export type Collection = {
  slug: string;
  name: string;
  blurb: string;
  cover: string;
};

export const COLLECTIONS: Collection[] = [
  { slug: "the-edit", name: "The Edit", blurb: "The buying team's seasonal picks.", cover: "/images/brandzone-hero.webp" },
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
    cover: "/images/product-black-tshirt.webp",
  },
  {
    slug: "best-sellers",
    name: "Best Sellers",
    blurb: "The pieces flying off the rack.",
    cover: "/images/mens-floor.webp",
  },
  {
    slug: "seasonal-picks",
    name: "Seasonal Picks",
    blurb: "Of-the-moment statement layers.",
    cover: "/images/womens-atelier.webp",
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
