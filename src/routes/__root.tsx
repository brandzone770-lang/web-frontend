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
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-black uppercase tracking-tighter text-brand-dark">404</h1>
        <h2 className="mt-4 text-xl font-bold uppercase tracking-widest text-brand-dark">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center bg-brand-dark text-background px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-brand-accent hover:text-brand-dark transition-colors">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-bold uppercase tracking-widest text-brand-dark">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="bg-brand-dark text-background px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-brand-accent hover:text-brand-dark"
          >
            Try again
          </button>
          <a href="/" className="border border-brand-dark text-brand-dark px-6 py-3 text-xs font-bold uppercase tracking-widest hover:bg-brand-dark hover:text-background">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Brand Zone — Streetwear & Clothing in Makola, Sri Lanka" },
      { name: "description", content: "Discover curated streetwear, clothing, shoes, and everyday essentials at Brand Zone in Makola, Sri Lanka." },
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
      <head><HeadContent /></head>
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
