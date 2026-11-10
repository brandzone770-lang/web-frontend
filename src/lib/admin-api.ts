import { api } from "@/lib/api";

export type AdminApiData = {
  products: Array<Record<string, unknown>>;
  inventory: Array<Record<string, unknown>>;
  orders: Array<Record<string, unknown>>;
  customers: Array<Record<string, unknown>>;
  coupons: Array<Record<string, unknown>>;
  promotions: Array<Record<string, unknown>>;
  overview: Record<string, unknown>;
  analytics: Record<string, unknown>;
};

const ADMIN_CACHE_TTL = 15_000;
let adminCache: { data: AdminApiData; expiresAt: number } | null = null;
let adminRequest: Promise<AdminApiData> | null = null;

export async function loadAdminApiData(): Promise<AdminApiData> {
  if (adminCache && adminCache.expiresAt > Date.now()) {
    return adminCache.data;
  }

  if (adminRequest) {
    return adminRequest;
  }

  adminRequest = loadAdminApiDataFromServer();
  try {
    const data = await adminRequest;
    adminCache = { data, expiresAt: Date.now() + ADMIN_CACHE_TTL };
    return data;
  } finally {
    adminRequest = null;
  }
}

export function invalidateAdminApiCache() {
  adminCache = null;
}

async function loadAdminApiDataFromServer(): Promise<AdminApiData> {
  const results = await Promise.allSettled([
    api.get<{ products: Array<Record<string, unknown>> }>("/api/admin/products?page=1&pageSize=100"),
    api.get<{ products: Array<Record<string, unknown>> }>("/api/admin/inventory"),
    api.get<{ orders: Array<Record<string, unknown>> }>("/api/admin/orders?page=1&pageSize=100"),
    api.get<{ customers: Array<Record<string, unknown>> }>("/api/admin/customers"),
    api.get<{ coupons: Array<Record<string, unknown>> }>("/api/admin/coupons"),
    api.get<{ promotions: Array<Record<string, unknown>> }>("/api/admin/promotions"),
    api.get<Record<string, unknown>>("/api/admin/overview"),
    api.get<Record<string, unknown>>("/api/admin/analytics?days=30"),
  ]);
  const rejected = results.filter((result) => result.status === "rejected");
  if (rejected.length === results.length) {
    throw rejected[0].reason;
  }

  const value = <T,>(index: number, fallback: T): T => {
    const result = results[index];
    return result.status === "fulfilled" ? result.value as T : fallback;
  };

  return {
    products: value<{ products: Array<Record<string, unknown>> }>(0, { products: [] }).products,
    inventory: value<{ products: Array<Record<string, unknown>> }>(1, { products: [] }).products,
    orders: value<{ orders: Array<Record<string, unknown>> }>(2, { orders: [] }).orders,
    customers: value<{ customers: Array<Record<string, unknown>> }>(3, { customers: [] }).customers,
    coupons: value<{ coupons: Array<Record<string, unknown>> }>(4, { coupons: [] }).coupons,
    promotions: value<{ promotions: Array<Record<string, unknown>> }>(5, { promotions: [] }).promotions,
    overview: value<Record<string, unknown>>(6, {}),
    analytics: value<Record<string, unknown>>(7, {}),
  };
}

export function adminApiError(error: unknown) {
  if (error instanceof TypeError) {
    return "Cannot connect to the backend. Check that the API server is running on http://localhost:5001 and that this frontend origin is allowed.";
  }

  return error instanceof Error ? error.message : "Failed to load admin data";
}

export function adminText(value: unknown, fallback = "") {
  return typeof value === "string" || typeof value === "number" ? String(value) : fallback;
}

export function adminNumber(value: unknown, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

export function adminDate(value: unknown) {
  return value ? new Date(String(value)).toISOString().slice(0, 10) : "";
}

export function adminStatus(value: unknown) {
  const status = adminText(value, "PENDING").toLowerCase();
  return status.charAt(0).toUpperCase() + status.slice(1);
}
