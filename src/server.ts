import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { COLLECTIONS } from "./lib/catalog";

const SITE_ORIGIN = "https://www.brand-zone.lk";
const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5001").replace(/\/+$/, "");

const NOINDEX_PREFIXES = [
  "/admin",
  "/account",
  "/cart",
  "/checkout",
  "/wishlist",
  "/order-confirmation",
  "/login",
  "/register",
];

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/**
 * Generates sitemap.xml dynamically from active storefront collections, categories, and products.
 */
async function buildDynamicSitemap(): Promise<Response> {
  const urls = new Map<string, { priority: string; changefreq: string; lastmod?: string }>();
  const addUrl = (path: string, priority: string, changefreq: string, lastmod?: string) => {
    const normalized = path.startsWith("/") ? path : `/${path}`;
    urls.set(`${SITE_ORIGIN}${normalized}`, { priority, changefreq, lastmod });
  };

  addUrl("/", "1.0", "daily");
  addUrl("/men/", "0.9", "daily");
  addUrl("/women/", "0.9", "daily");
  addUrl("/kids/", "0.9", "daily");
  addUrl("/new-arrivals", "0.9", "daily");
  addUrl("/collections/", "0.8", "weekly");
  addUrl("/contact", "0.7", "monthly");
  addUrl("/policies", "0.5", "monthly");

  for (const collection of COLLECTIONS) {
    addUrl(`/collections/${collection.slug}`, "0.7", "weekly");
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const [productsRes, categoriesRes] = await Promise.allSettled([
      fetch(`${API_ORIGIN}/api/products?active=true`, { signal: controller.signal }),
      fetch(`${API_ORIGIN}/api/categories`, { signal: controller.signal }),
    ]);
    clearTimeout(timeoutId);

    if (categoriesRes.status === "fulfilled" && categoriesRes.value.ok) {
      const data = (await categoriesRes.value.json()) as {
        categories?: Array<{
          id: string;
          slug: string;
          parentId?: string | null;
          active?: boolean;
        }>;
      };
      const categories = data.categories ?? [];
      const byId = new Map(categories.map((cat) => [cat.id, cat]));
      for (const cat of categories) {
        if (cat.active === false || !cat.parentId) continue;
        let current = cat;
        const visited = new Set<string>();
        while (current.parentId && !visited.has(current.id)) {
          visited.add(current.id);
          const parent = byId.get(current.parentId);
          if (!parent) break;
          current = parent;
        }
        if (current.slug === "men" || current.slug === "women" || current.slug === "kids") {
          addUrl(`/${current.slug}/${cat.slug}`, "0.8", "weekly");
        }
      }
    }

    if (productsRes.status === "fulfilled" && productsRes.value.ok) {
      const data = (await productsRes.value.json()) as {
        products?: Array<{ slug?: string; active?: boolean; createdAt?: string }>;
      };
      for (const product of data.products ?? []) {
        if (!product.slug || product.active === false) continue;
        const lastmod = product.createdAt ? product.createdAt.slice(0, 10) : undefined;
        addUrl(`/product/${product.slug}`, "0.8", "weekly", lastmod);
      }
    }
  } catch {
    // Serve core storefront URLs if backend lookup times out
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Array.from(urls.entries())
  .map(
    ([loc, meta]) => `  <url>
    <loc>${escapeXml(loc)}</loc>${meta.lastmod ? `\n    <lastmod>${escapeXml(meta.lastmod)}</lastmod>` : ""}
    <changefreq>${meta.changefreq}</changefreq>
    <priority>${meta.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;

  return new Response(body, {
    status: 200,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => ((m as { default?: ServerEntry }).default ?? (m as unknown as ServerEntry)),
    );
  }
  return serverEntryPromise;
}

function brandedErrorResponse(): Response {
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isCatastrophicSsrErrorBody(body: string, responseStatus: number): boolean {
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return false;
  }

  if (!payload || Array.isArray(payload) || typeof payload !== "object") {
    return false;
  }

  const fields = payload as Record<string, unknown>;
  const expectedKeys = new Set(["message", "status", "unhandled"]);
  if (!Object.keys(fields).every((key) => expectedKeys.has(key))) {
    return false;
  }

  return (
    fields.unhandled === true &&
    fields.message === "HTTPError" &&
    (fields.status === undefined || fields.status === responseStatus)
  );
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isCatastrophicSsrErrorBody(body, response.status)) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return brandedErrorResponse();
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const url = new URL(request.url);
      if (url.pathname === "/sitemap.xml") {
        return await buildDynamicSitemap();
      }

      const handler = await getServerEntry();
      const response = await normalizeCatastrophicSsrResponse(await handler.fetch(request, env, ctx));

      if (NOINDEX_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
        const headers = new Headers(response.headers);
        headers.set("x-robots-tag", "noindex, nofollow");
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      }

      return response;
    } catch (error) {
      console.error(error);
      return brandedErrorResponse();
    }
  },
};
