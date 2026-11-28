import type { ReactNode } from "react";
import { SiteNav, SiteFooter } from "@/components/site-chrome";
import { useStorefrontData } from "@/lib/storefront-state";

export function PageShell({ children }: { children: ReactNode }) {
  const { data: storefront } = useStorefrontData();
  const announcement = storefront?.announcement;
  const announcementLink = announcement?.ctaUrl || "/";
  const externalLink = announcementLink.startsWith("https://");

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col font-sans selection:bg-[#FFD000] selection:text-[#111111]">
      {announcement?.enabled && (
        <div
          className="px-4 py-2 text-center text-xs font-display font-bold tracking-wide"
          style={{
            backgroundColor: /^#[\da-f]{6}$/i.test(announcement.background) ? announcement.background : "#111111",
            color: /^#[\da-f]{6}$/i.test(announcement.textColor) ? announcement.textColor : "#FFD000",
          }}
        >
          <span>{announcement.text}</span>
          {announcement.ctaText && (
            <a className="ml-3 underline underline-offset-2 hover:opacity-80 transition-opacity" href={announcementLink} target={externalLink ? "_blank" : undefined} rel={externalLink ? "noopener noreferrer" : undefined}>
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
    <header className="bg-[#111111] text-white py-14 md:py-20 px-6 md:px-8 border-b border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="w-10 h-1 bg-[#FFD000] mb-4" />
        {eyebrow && (
          <p className="text-xs font-display font-bold uppercase tracking-[0.25em] text-[#FFD000] mb-3">
            {eyebrow}
          </p>
        )}
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-black uppercase leading-[0.95] tracking-tight text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 text-base md:text-lg max-w-2xl font-light text-white/80 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </header>
  );
}
