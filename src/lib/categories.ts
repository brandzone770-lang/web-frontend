import { api } from "@/lib/api";

export type Category = {
  id: string;
  name: string;
  slug: string;
  legacySlug?: string | null;
  description: string;
  image?: string | null;
  parentId?: string | null;
  active: boolean;
  displayOrder: number;
  parent?: { id: string; name: string; slug: string } | null;
  children?: Category[];
  _count?: { products: number; children: number };
};

export async function getCategories(gender?: "men" | "women" | "kids") {
  const query = gender ? `?gender=${gender}` : "";
  const response = await api.get<{ categories: Category[] }>(`/api/categories${query}`, { auth: false });
  return response.categories;
}

export async function getCategory(slug: string) {
  const response = await api.get<{ categories: Category[] }>(
    `/api/categories?slug=${encodeURIComponent(slug)}`,
    { auth: false },
  );
  return response.categories[0] ?? null;
}
