import type { ReactNode } from "react";
import { SiteNav, SiteFooter } from "@/components/site-chrome";
import { useStorefrontData } from "@/lib/storefront-state";
import { isAnnouncementVisible } from "@/lib/storefront";
import { ArrowRight, Sparkles } from "lucide-react";
import { DecemberSnow } from "@/components/december-snow";

export function PageShell({ children }: { children: ReactNode }) {
  const { data: storefront } = useStorefrontData();
  const announcement = storefront?.announcement;
  const announcementLink = announcement?.ctaUrl || "/";
  const externalLink = /^https?:\/\//i.test(announcementLink);
  const announcementBackground =
    announcement && /^#[\da-f]{6}$/i.test(announcement.background)
      ? announcement.background
      : "#111111";
  const announcementTextColor =
    announcement && /^#[\da-f]{6}$/i.test(announcement.textColor)
      ? announcement.textColor
      : "#FFD000";

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col font-sans selection:bg-[#FFD000] selection:text-[#111111]">
      <DecemberSnow />
      {announcement && isAnnouncementVisible(announcement) && (
        <div
          className="relative overflow-hidden px-4 py-2.5 text-center font-display tracking-wide"
          style={{
            backgroundColor: announcementBackground,
            color: announcementTextColor,
          }}
        >
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          {announcement.ctaText ? (
            <a
              className="group relative mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              href={announcementLink}
              target={externalLink ? "_blank" : undefined}
              rel={externalLink ? "noopener noreferrer" : undefined}
              aria-label={`Learn more about: ${announcement.text}`}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-current/25 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em]">
                <Sparkles className="h-3 w-3" />
                Special offer
              </span>
              <span className="text-xs font-bold sm:text-sm">{announcement.text}</span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10px] font-black uppercase tracking-wider shadow-sm transition group-hover:-translate-y-0.5 group-hover:shadow-md"
                style={{
                  backgroundColor: "#FFD000",
                  color: "#111111",
                }}
              >
                {announcement.ctaText}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          ) : (
            <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-current/25 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em]">
                <Sparkles className="h-3 w-3" />
                Special offer
              </span>
              <span className="text-xs font-bold sm:text-sm">{announcement.text}</span>
            </div>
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
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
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
