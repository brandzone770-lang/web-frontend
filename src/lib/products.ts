import { api } from "@/lib/api";
import type { Product, ProductVariant } from "@/lib/catalog";

type BackendProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice?: number | null;
  meta: string;
  description: string;
  img: string;
  sizes: string[];
  colors: string[];
  variants?: ProductVariant[];
  stock: number;
  createdAt?: string;
  gender: "men" | "women" | "kids";
  categorySlug: string;
  isNew: boolean;
  rating: number;
  reviewCount: number;
  images?: Array<{ url: string; sortOrder?: number }>;
  sizeGuideImageUrl?: string;
  sizeGuideImagePublicId?: string;
  sizeGuide?: Array<{ size: string; chest: string; waist: string; hip: string }>;
};

const pendingProductRequests = new Map<string, Promise<Product[]>>();

function mapProduct(product: BackendProduct): Product {
  const gallery = (product.images ?? []).map((image) => image.url).filter(Boolean);

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? undefined,
    meta: product.meta,
    description: product.description,
    img: product.img,
    gallery: gallery.length ? gallery : [product.img],
    sizes: product.sizes,
    colors: product.colors,
    variants: product.variants,
    stock: product.stock,
    inStock: product.stock > 0,
    gender: product.gender,
    categorySlug: product.categorySlug,
    isNew: product.isNew,
    rating: product.rating,
    reviewCount: product.reviewCount,
    createdAt: product.createdAt,
    sizeGuideImageUrl: product.sizeGuideImageUrl,
    sizeGuideImagePublicId: product.sizeGuideImagePublicId,
    sizeGuide: product.sizeGuide,
  };
}

export function getCollectionProducts(products: Product[], slug: string): Product[] {
  switch (slug) {
    case "the-edit":
    case "seasonal-picks":
      return products.filter((product) => product.isNew);
    case "premium-denim":
      return products.filter((product) => product.categorySlug === "denim");
    case "cargo-essentials":
      return products.filter((product) => product.categorySlug === "cargo");
    case "heavyweight-tees":
      return products.filter((product) => ["tshirts", "tops"].includes(product.categorySlug));
    case "best-sellers":
      return products.filter((product) => product.rating >= 4.8);
    default:
      return [];
  }
}

export async function getProducts(
  categorySlug?: string,
  gender?: "men" | "women" | "kids",
): Promise<Product[]> {
  const params = new URLSearchParams();
  if (categorySlug) params.set("categorySlug", categorySlug);
  if (gender) params.set("gender", gender);
  const query = params.toString() ? `?${params.toString()}` : "";
  const pendingRequest = pendingProductRequests.get(query);
  if (pendingRequest) return pendingRequest;

  const request = api
    .get<{ products: BackendProduct[] }>(`/api/products${query}`, {
      auth: false,
    })
    .then((response) => response.products.map(mapProduct))
    .finally(() => {
      if (pendingProductRequests.get(query) === request) {
        pendingProductRequests.delete(query);
      }
    });

  pendingProductRequests.set(query, request);
  return request;
}

export async function getProductById(id: string): Promise<Product> {
  const response = await api.get<{
    product: BackendProduct;
  }>(`/api/products/${id}`, {
    auth: false,
  });

  return mapProduct(response.product);
}

export async function getProductBySlug(slug: string): Promise<Product> {
  const products = await getProducts();

  const product = products.find((item) => item.slug === slug);

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
}
