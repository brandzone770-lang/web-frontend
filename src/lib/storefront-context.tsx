import { useCallback, useEffect, useState, type ReactNode } from "react";
import { setStoreCurrency } from "@/lib/catalog";
import { getStorefront } from "@/lib/storefront";

import { StorefrontContext, type StorefrontState } from "@/lib/storefront-state";

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StorefrontState>({ data: null, loading: true, error: "" });

  const refresh = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: "" }));
    try {
      const data = await getStorefront();
      if (data.settings?.currency) setStoreCurrency(data.settings.currency);
      const theme = data.theme;
      const root = document.documentElement;
      const values: Record<string, string | undefined> = {
        "--brand-dark": theme?.primaryColor,
        "--brand-muted": theme?.secondaryColor,
        "--brand-accent": theme?.accentColor,
        "--background": theme?.backgroundColor,
        "--muted": theme?.secondaryBackground,
        "--foreground": theme?.primaryTextColor,
        "--muted-foreground": theme?.secondaryTextColor,
        "--header-background": theme?.headerBackgroundColor,
        "--footer-background": theme?.footerBackgroundColor,
        "--button-background": theme?.buttonBackgroundColor,
        "--button-text": theme?.buttonTextColor,
        "--link-color": theme?.linkColor,
      };
      for (const [property, value] of Object.entries(values)) {
        if (value && /^#[\da-f]{6}$/i.test(value)) root.style.setProperty(property, value);
      }
      const faviconUrl = data.settings?.faviconUrl;
      if (
        faviconUrl &&
        (faviconUrl.startsWith("https://") ||
          (faviconUrl.startsWith("/") && !faviconUrl.startsWith("//")))
      ) {
        let favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
        if (!favicon) {
          favicon = document.createElement("link");
          favicon.rel = "icon";
          document.head.appendChild(favicon);
        }
        favicon.href = faviconUrl;
      }
      setState({ data, loading: false, error: "" });
      return true;
    } catch {
      setState((current) => ({
        ...current,
        loading: false,
        error: "Store information is temporarily unavailable.",
      }));
      return false;
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <StorefrontContext.Provider value={{ ...state, refresh }}>
      {children}
    </StorefrontContext.Provider>
  );
}
