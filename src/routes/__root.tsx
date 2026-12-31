// BrandZone Official Storefront — Makola Flagship Edition
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { Providers } from "@/lib/store";
import { StorefrontProvider } from "@/lib/storefront-context";

function NotFoundComponent() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-white px-6 py-12">
      <div className="max-w-md text-center">
        <div className="w-10 h-1 bg-[#FFD000] mx-auto mb-4" />
        <h1 className="text-7xl font-black uppercase tracking-tighter text-[#111111]">404</h1>
        <h2 className="mt-4 text-xl font-bold uppercase tracking-widest text-[#111111]">Page not found</h2>
        <p className="mt-2 text-sm text-neutral-600">The page you're looking for doesn't exist.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#FFD000] text-[#111111] px-8 py-3 text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-colors">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <main className="flex min-h-dvh items-center justify-center bg-white px-6 py-12">
      <div className="max-w-md text-center">
        <div className="w-10 h-1 bg-[#FFD000] mx-auto mb-4" />
        <h1 className="text-xl font-bold uppercase tracking-widest text-[#111111]">This page didn't load</h1>
        <p className="mt-2 text-sm text-neutral-600">Something went wrong.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => { router.invalidate(); reset(); }}
            className="min-h-11 w-full sm:w-auto rounded-full bg-[#FFD000] text-[#111111] px-7 py-3 text-xs font-display font-black uppercase tracking-widest hover:bg-black hover:text-white transition-colors cursor-pointer"
          >
            Try again
          </button>
          <a href="/" className="min-h-11 w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-[#111111] text-[#111111] px-7 py-3 text-xs font-display font-bold uppercase tracking-widest hover:bg-[#111111] hover:text-white transition-colors">
            Go home
          </a>
        </div>
      </div>
    </main>
  );
}

const STORE_JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: "Brand Zone",
    url: "https://www.brand-zone.lk",
    logo: "https://www.brand-zone.lk/brand-logo.png",
    image: "https://www.brand-zone.lk/images/brandzone-hero.webp",
    telephone: "+94760121943",
    email: "hello@brandzone.lk",
    priceRange: "LKR",
    address: {
      "@type": "PostalAddress",
      streetAddress: "74/3/3, Makola South",
      addressLocality: "Makola",
      addressRegion: "Western Province",
      addressCountry: "LK",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: "10:00",
        closes: "21:00",
      },
    ],
    sameAs: [
      "https://web.facebook.com/profile.php?id=100063809161220",
      "https://www.instagram.com/brand.zone87/",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Brand Zone",
    url: "https://www.brand-zone.lk",
    potentialAction: {
      "@type": "SearchAction",
      target: "https://www.brand-zone.lk/new-arrivals?q={search_term_string}",
      "query-input": "required name=search_term_string",
    },
  },
];

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Brand Zone — Streetwear & Clothing in Makola, Sri Lanka" },
      {
        name: "description",
        content:
          "Shop Brand Zone at 74/3/3, Makola South, Makola, Sri Lanka. Streetwear, oversized tees, polos, hoodies, denim & essentials for men, women & kids with islandwide delivery.",
      },
      { property: "og:site_name", content: "Brand Zone" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_LK" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/favicon.png" },
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Archivo+Black&family=Hind:wght@300;400;500;600;700&display=swap" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Montserrat:wght@700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STORE_JSON_LD) }}
        />
      </head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <Providers>
        <StorefrontProvider>
          <Outlet />
        </StorefrontProvider>
      </Providers>
    </QueryClientProvider>
  );
}
