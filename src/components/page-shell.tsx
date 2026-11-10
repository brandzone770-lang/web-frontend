import type { ReactNode } from "react";
import { SiteNav, SiteFooter } from "@/components/site-chrome";
import { useStorefrontData } from "@/lib/storefront-state";

export function PageShell({ children }: { children: ReactNode }) {
  const { data: storefront } = useStorefrontData();
  const announcement = storefront?.announcement;
  const announcementLink = announcement?.ctaUrl || "/";
  const externalLink = announcementLink.startsWith("https://");

  return (
    <div className="min-h-screen bg-background text-brand-dark flex flex-col">
      {announcement?.enabled && (
        <div
          className="px-4 py-2 text-center text-xs font-bold tracking-wide"
          style={{
            backgroundColor: /^#[\da-f]{6}$/i.test(announcement.background) ? announcement.background : "#064e3b",
            color: /^#[\da-f]{6}$/i.test(announcement.textColor) ? announcement.textColor : "#ffffff",
          }}
        >
          <span>{announcement.text}</span>
          {announcement.ctaText && (
            <a className="ml-3 underline underline-offset-2" href={announcementLink} target={externalLink ? "_blank" : undefined} rel={externalLink ? "noopener noreferrer" : undefined}>
              {announcement.ctaText}
            </a>
          )}
        </div>
      )}
      <SiteNav />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
}: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <header className="bg-brand-dark text-background py-16 md:py-24 px-6 md:px-8">
      <div className="max-w-7xl mx-auto">
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-brand-accent mb-4">{eyebrow}</p>
        )}
        <h1 className="text-5xl md:text-7xl uppercase leading-[0.95] text-background">{title}</h1>
        {subtitle && <p className="mt-6 text-lg max-w-xl font-light text-background/80">{subtitle}</p>}
      </div>
    </header>
  );
}
