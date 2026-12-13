import { api } from "@/lib/api";

export type StorefrontSettings = {
  storeName: string;
  description: string;
  logoUrl: string;
  logoPublicId?: string | null;
  faviconUrl: string;
  faviconPublicId?: string | null;
  email: string;
  phone: string;
  address: string;
  currency: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  freeDeliveryItemThreshold: number;
  minimumOrderValue: number;
  returnPolicy: string;
  refundPolicy: string;
  shippingInformation: string;
  termsAndConditions: string;
  privacyPolicy: string;
  supportInformation: string;
  instagramUrl: string;
  facebookUrl: string;
};

export type StorefrontTheme = {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  secondaryBackground: string;
  primaryTextColor: string;
  secondaryTextColor: string;
  headerBackgroundColor: string;
  footerBackgroundColor: string;
  buttonBackgroundColor: string;
  buttonTextColor: string;
  linkColor: string;
};

export type HomepageHero = {
  enabled: boolean;
  published: boolean;
  desktopImageUrl: string;
  desktopImagePublicId?: string | null;
  mobileImageUrl: string;
  mobileImagePublicId?: string | null;
  heading: string;
  subtitle: string;
  ctaText: string;
  ctaUrl: string;
  textAlignment: "left" | "center" | "right";
  imagePosition: string;
  overlayOpacity: number;
};

export type AnnouncementBar = {
  enabled: boolean;
  text: string;
  ctaText: string;
  ctaUrl: string;
  background: string;
  textColor: string;
  startAt?: string | null;
  endAt?: string | null;
};

export type PromotionalBanner = {
  id: string;
  campaignName: string;
  heading: string;
  description: string;
  discountLabel: string;
  desktopImageUrl: string;
  desktopImagePublicId?: string | null;
  mobileImageUrl: string;
  mobileImagePublicId?: string | null;
  ctaText: string;
  destinationUrl: string;
  startAt: string;
  endAt: string;
  displayOrder: number;
  active: boolean;
  status: "DRAFT" | "PUBLISHED";
};

export type StorefrontData = {
  settings: StorefrontSettings | null;
  theme: StorefrontTheme | null;
  hero: HomepageHero | null;
  announcement: AnnouncementBar | null;
  banners: PromotionalBanner[];
};

export function isWithinActiveWindow(
  startAt?: string | null,
  endAt?: string | null,
  now = Date.now(),
) {
  if (startAt) {
    const start = Date.parse(startAt);
    if (!Number.isFinite(start) || now < start) return false;
  }

  if (endAt) {
    const end = Date.parse(endAt);
    if (!Number.isFinite(end) || now >= end) return false;
  }

  return true;
}

export function isAnnouncementVisible(
  announcement: AnnouncementBar | null | undefined,
  now = Date.now(),
) {
  return Boolean(
    announcement?.enabled && isWithinActiveWindow(announcement.startAt, announcement.endAt, now),
  );
}

export function isPromotionalBannerVisible(banner: PromotionalBanner, now = Date.now()) {
  return Boolean(
    banner.active &&
    banner.status === "PUBLISHED" &&
    isWithinActiveWindow(banner.startAt, banner.endAt, now),
  );
}

export function getStorefront() {
  return api.get<StorefrontData>("/api/storefront", { auth: false });
}
