import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/store";
import {
  isAnnouncementVisible,
  isPromotionalBannerVisible,
  type AnnouncementBar,
  type HomepageHero,
  type PromotionalBanner,
  type StorefrontSettings,
  type StorefrontTheme,
} from "@/lib/storefront";
import { useStorefrontData } from "@/lib/storefront-state";
import { CloudinaryImageUpload, type UploadedImage } from "@/components/admin-image-upload";
import { deleteCloudinaryImages } from "@/lib/cloudinary";
import { BrandLogo } from "@/components/brand-logo";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Layers,
  TrendingUp,
  Tag,
  Settings,
  Store,
  LogOut,
  Search,
  Check,
  AlertCircle,
  Sliders,
  ShieldCheck,
  Palette,
  Megaphone,
  Sparkles,
  ExternalLink,
  Trash2,
  RotateCcw,
  RefreshCw,
  Copy,
  ChevronRight,
  Monitor,
  Smartphone,
  Menu,
  X,
} from "lucide-react";

type SettingsForm = StorefrontSettings & {
  timezone: string;
  lowStockThreshold: number;
};
type AnnouncementForm = AnnouncementBar & {
  startAt: string;
  endAt: string;
};
type BannerForm = Omit<PromotionalBanner, "id" | "startAt" | "endAt"> & {
  id?: string;
  desktopImagePublicId?: string | null;
  mobileImagePublicId?: string | null;
  startAt: string;
  endAt: string;
};
type SettingsResponse = {
  settings: SettingsForm;
  theme: StorefrontTheme;
  hero: HomepageHero;
  announcement: AnnouncementForm;
  banners: PromotionalBanner[];
};

export const BRAND_ZONE_THEME_PRESET: StorefrontTheme = {
  primaryColor: "#111111",
  secondaryColor: "#222222",
  accentColor: "#FFD000",
  backgroundColor: "#FFFFFF",
  secondaryBackground: "#F5F5F2",
  primaryTextColor: "#111111",
  secondaryTextColor: "#555555",
  headerBackgroundColor: "#111111",
  footerBackgroundColor: "#111111",
  buttonBackgroundColor: "#FFD000",
  buttonTextColor: "#111111",
  linkColor: "#111111",
};

export const BRAND_ZONE_DEFAULT_POLICIES = {
  shippingInformation: `We offer fast, secure islandwide delivery across all provinces of Sri Lanka.

• Western Province (Colombo, Gonawala, Gampaha): Delivery within 1–2 business days.
• Outstation Provinces: Delivery within 2–4 business days via our partner couriers (Pronto, Domex).
• Standard Islandwide Delivery Fee: Flat rate of LKR 800.
• Free Islandwide Shipping: Automatically applied at checkout on all orders of LKR 15,000 or above.
• Order Tracking: You will receive an SMS and email notification with a live tracking link as soon as your parcel is dispatched.
• Free In-Store Pickup: Order online and pick up at our flagship store in Makola at no additional charge during regular store hours.`,
  returnPolicy: `We want you to love your streetwear fit. If you need a different size or style:

• 14-Day Exchange Window: Items can be exchanged within 14 calendar days of delivery.
• Condition Guidelines: Garments must be unworn, unwashed, unaltered, and returned in their original packaging with all Brand Zone tags intact.
• In-Store Exchanges: Bring your receipt or order confirmation to our Makola store for immediate, on-the-spot exchange.
• Doorstep Courier Exchange: Contact customer care via WhatsApp or email to arrange a two-way courier exchange directly at your address.
• Hygiene Exclusions: For hygiene and safety standards, caps, beanies, innerwear, socks, and items marked 'Final Sale' are non-exchangeable.`,
  refundPolicy: `• Manufacturing Defects & Damaged Goods: If your item arrives with any defect or damage, notify us within 48 hours of receipt for an immediate full refund or complimentary replacement.
• Sizing & Preference: Sizing exchanges or style changes are fulfilled via item replacement or digital store credit valid for 12 months.
• Processing Timelines: Approved bank/card payment refunds are initiated within 3–5 working days and credited back to your original payment method in accordance with your issuing bank's policies.`,
  termsAndConditions: `Welcome to Brand Zone (www.brand-zone.lk). By using our website and purchasing our products, you agree to comply with and be bound by the following terms:

1. Product Availability: All products are subject to stock availability. In the rare event an item is oversold, we will notify you immediately and issue a prompt refund.
2. Pricing: All prices are displayed in Sri Lankan Rupees (LKR) and include applicable local taxes. We reserve the right to correct pricing errors and adjust rates prior to order confirmation.
3. Order Acceptance: An order confirmation email indicates receipt of your order; a legally binding contract is formed once your order is dispatched.
4. Intellectual Property: All trademarks, photography, logos, graphic tees, and streetwear artwork are the exclusive intellectual property of Brand Zone. Unauthorized reproduction or commercial use is strictly prohibited.
5. User Accounts: You are responsible for safeguarding your login credentials. Brand Zone reserves the right to terminate accounts involved in fraudulent activity or coupon exploitation.`,
  privacyPolicy: `Brand Zone is committed to protecting your personal data and respecting your privacy:

1. Information We Collect: When you place an order, create an account, or contact us, we collect your name, shipping address, telephone number, email, and order history.
2. Payment Security: All payment transactions are encrypted and processed through certified, PCI-DSS compliant payment gateways. Brand Zone never stores your credit/debit card numbers or CVV.
3. How We Use Information: Your information is strictly utilized to process transactions, fulfill deliveries, send shipping updates, and provide personalized support.
4. Third-Party Disclosure: We never sell, rent, or distribute customer details to third-party marketing companies. Data is shared exclusively with our logistics delivery partners to ensure your parcel reaches your address.
5. Data Rights: You have the right to review, update, or request the deletion of your personal data at any time by contacting hello@brandzone.lk.`,
  supportInformation: `Our customer care team is here to assist you with sizing advice, order tracking, styling, and general inquiries:

• Flagship Store: Brand Zone, 74/3/3, Makola South, Makola.
• Store Opening Hours:
  – Monday to Saturday: 10:00 AM – 8:00 PM
  – Sunday: 10:00 AM – 6:00 PM
• Hotline & WhatsApp: 076 0121943
• Support Email: hello@brandzone.lk
• Average Response Time: Inquiries received via WhatsApp and email are typically addressed within 2 to 4 business hours.`,
};

const emptyBanner: BannerForm = {
  campaignName: "",
  heading: "",
  description: "",
  discountLabel: "",
  desktopImageUrl: "",
  desktopImagePublicId: "",
  mobileImageUrl: "",
  mobileImagePublicId: "",
  ctaText: "",
  destinationUrl: "/",
  startAt: "",
  endAt: "",
  displayOrder: 0,
  active: true,
  status: "DRAFT",
};

function toDateTimeLocal(value: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

const navItems = [
  { id: "dashboard", label: "DASHBOARD", icon: LayoutDashboard, path: "/admin" },
  { id: "products", label: "PRODUCTS", icon: Package, path: "/adminProducts" },
  { id: "orders", label: "ORDERS", icon: ShoppingBag, path: "/adminOrder" },
  { id: "customers", label: "CUSTOMERS", icon: Users, path: "/adminCustomer" },
  { id: "inventory", label: "INVENTORY", icon: Layers, path: "/adminInventry" },
  { id: "analytics", label: "ANALYTICS", icon: TrendingUp, path: "/adminAnalytics" },
  { id: "promo", label: "PROMO CODES", icon: Tag, path: "/adminPromo" },
];

type SettingsTab =
  | "theme"
  | "policies"
  | "general"
  | "delivery"
  | "hero"
  | "announcement"
  | "campaigns"
  | "all";

const settingsTabs: Array<{ id: SettingsTab; label: string; keywords: string; icon: typeof Palette }> = [
  { id: "theme", label: "BRAND & THEME", keywords: "brand theme colors palette appearance header footer button", icon: Palette },
  { id: "policies", label: "STORE POLICIES", keywords: "store policies shipping return refund terms privacy support", icon: ShieldCheck },
  { id: "general", label: "GENERAL STORE", keywords: "general store name currency email phone address logo favicon social instagram facebook", icon: Store },
  { id: "delivery", label: "DELIVERY & ORDERS", keywords: "delivery shipping fee threshold items minimum order stock limit", icon: Sliders },
  { id: "hero", label: "HERO BANNER", keywords: "hero homepage banner image heading subtitle cta alignment overlay", icon: Sparkles },
  { id: "announcement", label: "ANNOUNCEMENT BAR", keywords: "announcement bar ticker banner message schedule", icon: Megaphone },
  { id: "campaigns", label: "CAMPAIGNS", keywords: "campaigns promotional banners discount offer", icon: Tag },
  { id: "all", label: "ALL SECTIONS", keywords: "all sections", icon: Layers },
];

export const Route = createFileRoute("/adminSettings")({
  head: () => ({ meta: [{ title: "Store Settings — Brand Zone Admin" }] }),
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { refresh: refreshStorefront } = useStorefrontData();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<SettingsTab>("theme");
  const [settings, setSettings] = useState<SettingsForm | null>(null);
  const [theme, setTheme] = useState<StorefrontTheme | null>(null);
  const [hero, setHero] = useState<HomepageHero | null>(null);
  const [announcement, setAnnouncement] = useState<AnnouncementForm | null>(null);
  const [banners, setBanners] = useState<PromotionalBanner[]>([]);
  const [bannerForm, setBannerForm] = useState<BannerForm>(emptyBanner);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savedImageIds, setSavedImageIds] = useState<Record<string, string>>({});
  const [globalSearch, setGlobalSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "ADMIN") {
      void navigate({
        to: user ? "/" : "/login",
        search: user ? undefined : { redirect: "/adminSettings" },
      });
      return;
    }
    api
      .get<SettingsResponse>("/api/admin/settings")
      .then((response) => {
        // Pre-fill empty policies with BrandZone standard copy
        const incomingSettings = response.settings;
        const mergedSettings: SettingsForm = {
          ...incomingSettings,
          phone: incomingSettings.phone?.trim() || "076 0121943",
          address: incomingSettings.address?.trim() || "74/3/3, Makola South, Makola.",
          facebookUrl:
            incomingSettings.facebookUrl?.trim() ||
            "https://web.facebook.com/profile.php?id=100063809161220",
          instagramUrl:
            incomingSettings.instagramUrl?.trim() ||
            "https://www.instagram.com/brand.zone87/",
          shippingInformation:
            incomingSettings.shippingInformation?.trim() ||
            BRAND_ZONE_DEFAULT_POLICIES.shippingInformation,
          returnPolicy:
            incomingSettings.returnPolicy?.trim() || BRAND_ZONE_DEFAULT_POLICIES.returnPolicy,
          refundPolicy:
            incomingSettings.refundPolicy?.trim() || BRAND_ZONE_DEFAULT_POLICIES.refundPolicy,
          termsAndConditions:
            incomingSettings.termsAndConditions?.trim() ||
            BRAND_ZONE_DEFAULT_POLICIES.termsAndConditions,
          privacyPolicy:
            incomingSettings.privacyPolicy?.trim() || BRAND_ZONE_DEFAULT_POLICIES.privacyPolicy,
          supportInformation:
            incomingSettings.supportInformation?.trim() ||
            BRAND_ZONE_DEFAULT_POLICIES.supportInformation,
        };
        setSettings(mergedSettings);

        // Check if theme was legacy green palette; if so, replace with BrandZone Signature Palette
        const incomingTheme = response.theme;
        const isLegacyTheme =
          incomingTheme.primaryColor?.toLowerCase() === "#064e3b" ||
          incomingTheme.headerBackgroundColor?.toLowerCase() === "#f5f0e0";
        setTheme(isLegacyTheme ? BRAND_ZONE_THEME_PRESET : incomingTheme);

        setHero(response.hero);

        // Pre-set announcement bar if it had legacy green
        const incomingAnnouncement = response.announcement;
        const annBg =
          incomingAnnouncement.background?.toLowerCase() === "#064e3b"
            ? "#111111"
            : incomingAnnouncement.background || "#111111";
        const annText =
          incomingAnnouncement.textColor?.toLowerCase() === "#ffffff" && annBg === "#111111"
            ? "#FFD000"
            : incomingAnnouncement.textColor || "#FFD000";

        setAnnouncement({
          ...incomingAnnouncement,
          background: annBg,
          textColor: annText,
          startAt: incomingAnnouncement.startAt
            ? toDateTimeLocal(incomingAnnouncement.startAt)
            : "",
          endAt: incomingAnnouncement.endAt ? toDateTimeLocal(incomingAnnouncement.endAt) : "",
        });

        setBanners(response.banners);
        setSavedImageIds({
          "General settings:logoPublicId": incomingSettings.logoPublicId || "",
          "General settings:faviconPublicId": incomingSettings.faviconPublicId || "",
          "Hero:desktopImagePublicId": response.hero.desktopImagePublicId || "",
          "Hero:mobileImagePublicId": response.hero.mobileImagePublicId || "",
        });
      })
      .catch((requestError) =>
        setError(requestError instanceof Error ? requestError.message : "Unable to load settings"),
      )
      .finally(() => setLoading(false));
  }, [authLoading, navigate, user]);

  const save = async (section: string, path: string, body: unknown) => {
    setSaving(section);
    setError("");
    setNotice("");
    let cleanupFailed = false;
    try {
      await api.put(path, body);
      const imageFields = Object.entries(body as Record<string, unknown>).filter(([key]) =>
        key.endsWith("PublicId"),
      );
      const removedIds = imageFields
        .map(([field, value]) => {
          const storageKey = `${section}:${field}`;
          const nextId = typeof value === "string" ? value : "";
          return savedImageIds[storageKey] && savedImageIds[storageKey] !== nextId
            ? savedImageIds[storageKey]
            : "";
        })
        .filter(Boolean);
      setSavedImageIds((current) => ({
        ...current,
        ...Object.fromEntries(
          imageFields.map(([field, value]) => [
            `${section}:${field}`,
            typeof value === "string" ? value : "",
          ]),
        ),
      }));
      try {
        await deleteCloudinaryImages(removedIds);
      } catch {
        cleanupFailed = true;
      }
      const refreshed = await refreshStorefront();
      const saveNotice =
        section === "Announcement"
          ? !announcement?.enabled
            ? "Announcement saved but disabled; enable it to show on the storefront."
            : !isAnnouncementVisible(announcement)
              ? "Announcement saved, but it is outside its scheduled display window."
              : refreshed
                ? "Announcement saved and storefront data refreshed."
                : "Announcement saved, but the storefront could not be refreshed."
          : refreshed
            ? `${section} saved and storefront updated successfully.`
            : `${section} saved.`;
      setNotice(
        [
          saveNotice,
          cleanupFailed ? "One or more replaced images could not be deleted." : "",
        ]
          .filter(Boolean)
          .join(" "),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : `Unable to save ${section.toLowerCase()}`,
      );
    } finally {
      setSaving("");
    }
  };

  const updateSettings = <K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) => {
    setSettings((current) => (current ? { ...current, [key]: value } : current));
  };
  const updateTheme = <K extends keyof StorefrontTheme>(key: K, value: StorefrontTheme[K]) => {
    setTheme((current) => (current ? { ...current, [key]: value } : current));
  };
  const updateHero = <K extends keyof HomepageHero>(key: K, value: HomepageHero[K]) => {
    setHero((current) => (current ? { ...current, [key]: value } : current));
  };
  const updateAnnouncement = <K extends keyof AnnouncementForm>(
    key: K,
    value: AnnouncementForm[K],
  ) => {
    setAnnouncement((current) => (current ? { ...current, [key]: value } : current));
  };

  const editBanner = (banner: PromotionalBanner) =>
    setBannerForm({
      ...banner,
      startAt: toDateTimeLocal(banner.startAt),
      endAt: toDateTimeLocal(banner.endAt),
    });

  const saveBanner = async () => {
    setError("");
    const startAt = new Date(bannerForm.startAt);
    const endAt = new Date(bannerForm.endAt);
    if (
      !bannerForm.startAt ||
      !bannerForm.endAt ||
      !Number.isFinite(startAt.getTime()) ||
      !Number.isFinite(endAt.getTime()) ||
      endAt.getTime() <= startAt.getTime()
    ) {
      setError("Set a valid campaign start and end time; the end must be after the start.");
      return;
    }

    setSaving("Campaign");
    let cleanupFailed = false;
    try {
      const path = bannerForm.id
        ? `/api/admin/settings/banners/${bannerForm.id}`
        : "/api/admin/settings/banners";
      const payload = {
        campaignName: bannerForm.campaignName,
        heading: bannerForm.heading,
        description: bannerForm.description,
        discountLabel: bannerForm.discountLabel,
        desktopImageUrl: bannerForm.desktopImageUrl,
        desktopImagePublicId: bannerForm.desktopImagePublicId || null,
        mobileImageUrl: bannerForm.mobileImageUrl,
        mobileImagePublicId: bannerForm.mobileImagePublicId || null,
        ctaText: bannerForm.ctaText,
        destinationUrl: bannerForm.destinationUrl,
        startAt: startAt.toISOString(),
        endAt: endAt.toISOString(),
        displayOrder: bannerForm.displayOrder,
        active: bannerForm.active,
        status: bannerForm.status,
      };
      const response = bannerForm.id ? await api.put(path, payload) : await api.post(path, payload);
      const updated = (response as { banner: PromotionalBanner }).banner;
      const previousBanner = bannerForm.id
        ? banners.find((item) => item.id === bannerForm.id)
        : null;
      setBanners((items) =>
        bannerForm.id
          ? items.map((item) => (item.id === updated.id ? updated : item))
          : [...items, updated],
      );
      try {
        await deleteCloudinaryImages([
          previousBanner?.desktopImagePublicId !== updated.desktopImagePublicId
            ? previousBanner?.desktopImagePublicId
            : "",
          previousBanner?.mobileImagePublicId !== updated.mobileImagePublicId
            ? previousBanner?.mobileImagePublicId
            : "",
        ]);
      } catch {
        cleanupFailed = true;
      }
      const refreshed = await refreshStorefront();
      setBannerForm(emptyBanner);
      const visibilityNotice =
        updated.status !== "PUBLISHED"
          ? "Campaign saved as a draft; publish it to display on the storefront."
          : !updated.active
            ? "Campaign saved as inactive; activate it to display on the storefront."
            : !isPromotionalBannerVisible(updated)
              ? "Campaign saved, but it is outside its scheduled display window."
              : refreshed
                ? "Campaign saved and published to storefront."
                : "Campaign published, but the storefront could not be refreshed.";
      setNotice(
        [
          visibilityNotice,
          !refreshed ? "Refresh the storefront and try again." : "",
          cleanupFailed ? "One or more replaced images could not be deleted." : "",
        ]
          .filter(Boolean)
          .join(" "),
      );
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to save campaign");
    } finally {
      setSaving("");
    }
  };

  const deleteBanner = async (id: string) => {
    setError("");
    let cleanupFailed = false;
    try {
      await api.delete(`/api/admin/settings/banners/${id}`);
      const deletedBanner = banners.find((item) => item.id === id);
      setBanners((items) => items.filter((item) => item.id !== id));
      try {
        await deleteCloudinaryImages([
          deletedBanner?.desktopImagePublicId,
          deletedBanner?.mobileImagePublicId,
        ]);
      } catch {
        cleanupFailed = true;
      }
      const refreshed = await refreshStorefront();
      if (bannerForm.id === id) setBannerForm(emptyBanner);
      setNotice(
        cleanupFailed
          ? "Campaign deleted, but one or more Cloudinary images could not be deleted."
          : refreshed
            ? "Campaign deleted and storefront updated."
            : "Campaign deleted.",
      );
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to delete campaign");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-[#F5F5F2] flex items-center justify-center p-10 text-xs font-black uppercase tracking-widest text-[#111111]">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded-full border-2 border-[#111111] border-t-[#FFD000] animate-spin" />
          <span>Loading store settings...</span>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") return null;

  if (!settings || !theme || !hero || !announcement) {
    return (
      <div className="min-h-screen bg-[#F5F5F2] flex items-center justify-center p-8">
        <div className="bg-white border border-red-200 p-8 rounded-xl max-w-md w-full text-center">
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-3" />
          <h2 className="text-base font-black uppercase text-[#111111] mb-2">
            Error Loading Settings
          </h2>
          <p className="text-xs text-neutral-600 mb-5">
            {error || "Store settings could not be retrieved from the server."}
          </p>
          <button
            onClick={() => window.location.assign("/admin")}
            className="px-5 py-2.5 bg-[#111111] text-white rounded-lg text-xs font-black uppercase tracking-wider hover:bg-[#FFD000] hover:text-[#111111] transition-all cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const normalizedSearch = globalSearch.trim().toLowerCase();
  const shouldShowSection = (id: SettingsTab) => {
    if (normalizedSearch) {
      const tab = settingsTabs.find((item) => item.id === id);
      return Boolean(
        tab && (tab.label.toLowerCase().includes(normalizedSearch) || tab.keywords.includes(normalizedSearch)),
      );
    }
    return activeTab === "all" || activeTab === id;
  };

  return (
    <div className="min-h-screen bg-[#F5F5F2] flex">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* 1. LEFT SIDEBAR (BRAND ZONE THEME) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#111111] text-[#FFFFFF] p-6 flex flex-col justify-between shrink-0 overflow-y-auto transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Brand Logo & Edition */}
          <div className="mb-8 flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-3">
                <BrandLogo variant="dark" size="sm" />
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="w-4 h-[2px] bg-[#FFD000]" />
                <span className="text-[10px] font-extrabold tracking-widest text-[#FFD000] uppercase font-mono">
                  OWNER WORKSPACE
                </span>
              </div>
            </div>
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="lg:hidden text-neutral-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setMobileOpen(false);
                    void navigate({ to: item.path });
                  }}
                  className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-xs tracking-wider transition-all uppercase border-2 border-transparent text-neutral-400 font-bold hover:text-white hover:bg-neutral-800 cursor-pointer"
                >
                  <Icon className="w-4 h-4 stroke-[2.5]" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* SETTINGS IS ACTIVE */}
            <button
              onClick={() => {
                setMobileOpen(false);
                void navigate({ to: "/adminSettings" });
              }}
              className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-xs tracking-wider uppercase border-2 border-transparent bg-[#FFD000] text-[#111111] font-black shadow-sm cursor-pointer"
            >
              <Settings className="w-4 h-4 stroke-[2.5]" />
              <span>SETTINGS</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="pt-4 border-t border-neutral-800 space-y-2">
          <button
            onClick={() => window.location.assign("/")}
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs uppercase font-extrabold text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <Store className="w-4 h-4" />
            <span>VIEW STORE</span>
          </button>
          <button
            onClick={() => {
              logout();
              void navigate({ to: "/" });
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs uppercase font-extrabold text-neutral-400 hover:text-red-400 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>LOGOUT</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN VIEW AREA */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#F5F5F2]">
        {/* Top Header + Tabs */}
        <div className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-[#E5E5E0] shadow-xs">
          <header className="px-4 sm:px-6 lg:px-8 py-4 lg:py-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E0]/70">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Open navigation"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg bg-[#F5F5F2] border border-[#E5E5E0] text-[#111111] hover:bg-[#FFD000] transition-colors shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <div className="text-[10px] sm:text-[11px] font-bold text-[#777777] uppercase tracking-wider mb-0.5 flex items-center gap-1.5 truncate">
                  <span>ADMIN</span>
                  <ChevronRight className="w-3 h-3 text-[#777777] shrink-0" />
                  <span className="text-[#111111] font-extrabold truncate">STORE CONFIGURATION & POLICIES</span>
                </div>
                <h2 className="heading-font text-xl sm:text-2xl lg:text-3xl uppercase text-[#111111] tracking-tight">
                  STORE SETTINGS
                </h2>
              </div>
            </div>

            {/* Search Workspace & Store Button */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <div className="relative flex-1 sm:flex-initial sm:w-60">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777777] w-3.5 h-3.5" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Filter settings..."
                  className="w-full pl-9 pr-4 py-2 bg-[#F5F5F2] border border-[#E5E5E0] rounded-lg text-xs text-[#111111] placeholder-[#777777]/70 focus:outline-none focus:border-[#111111] focus:bg-white"
                />
              </div>

              <button
                onClick={() => window.location.assign("/")}
                className="flex items-center gap-2 px-3.5 py-2 bg-[#111111] text-[#FFFFFF] text-xs font-black uppercase hover:bg-[#FFD000] hover:text-[#111111] rounded-lg transition-all cursor-pointer shadow-xs shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">VIEW STORE</span>
              </button>
            </div>
          </header>

          {/* TOP SEGMENTED NAVIGATION TABS */}
          <div className="px-4 sm:px-6 lg:px-8 py-3 bg-[#FFFFFF]">
            <div className="flex flex-wrap items-center gap-2">
              {settingsTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = !normalizedSearch && activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setGlobalSearch("");
                      setActiveTab(tab.id);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] tracking-wider uppercase font-black transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#111111] text-[#FFD000] shadow-xs border border-[#111111]"
                        : "bg-[#F5F5F2] text-[#555555] hover:text-[#111111] hover:bg-neutral-200 border border-[#E5E5E0]"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-[#FFD000]" : "text-[#777777]"}`} />
                    <span className="whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl w-full space-y-6 sm:space-y-8">
          {/* Alert Messages */}
          {error && (
            <div
              role="alert"
              className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-bold text-red-900 shadow-xs animate-in fade-in"
            >
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-xl border border-[#FFD000] bg-[#FFD000]/15 p-4 text-xs font-black text-[#111111] shadow-xs animate-in fade-in"
            >
              <Check className="w-5 h-5 text-[#111111] shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {/* SECTION 1: WEBSITE THEME & APPEARANCE */}
          {shouldShowSection("theme") && (
            <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E5E5E0]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#111111] text-[#FFD000] flex items-center justify-center shrink-0 shadow-xs">
                    <Palette className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-[2px] bg-[#FFD000]" />
                      <span className="text-[10px] font-black tracking-widest text-[#777777] uppercase font-mono">
                        BRAND IDENTITY
                      </span>
                    </div>
                    <h3 className="text-xl font-black uppercase text-[#111111] tracking-tight">
                      Theme Appearance & Colors
                    </h3>
                  </div>
                </div>

                {/* Quick BrandZone Signature Theme Preset Button */}
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setTheme(BRAND_ZONE_THEME_PRESET);
                      setNotice(
                        "BrandZone Signature Palette applied (Black #111111, Yellow #FFD000, White #FFFFFF). Click 'Publish Theme Colors' to save to the database.",
                      );
                    }}
                    className="flex items-center gap-2 bg-[#FFD000] text-[#111111] px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-[#111111] hover:text-[#FFD000] transition-all cursor-pointer shadow-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Apply BrandZone Palette (Black & Yellow)</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setSaving("Theme");
                      try {
                        const response = await api.post<{ theme: StorefrontTheme }>(
                          "/api/admin/settings/theme/reset",
                        );
                        setTheme(response.theme || BRAND_ZONE_THEME_PRESET);
                        await refreshStorefront();
                        setNotice("Theme colors reset to BrandZone default palette.");
                      } catch (requestError) {
                        setError(
                          requestError instanceof Error
                            ? requestError.message
                            : "Unable to reset theme",
                        );
                      } finally {
                        setSaving("");
                      }
                    }}
                    className="flex items-center gap-1.5 border border-[#E5E5E0] bg-[#F5F5F2] text-[#111111] px-3.5 py-2 rounded-lg text-xs font-bold uppercase hover:bg-neutral-200 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Color Fields Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {themeColorFields.map(([key, label, desc]) => (
                  <ColorField
                    key={key}
                    label={label}
                    description={desc}
                    value={theme[key]}
                    onChange={(value) => updateTheme(key, value)}
                  />
                ))}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <SaveButton
                  busy={saving === "Theme"}
                  onClick={() =>
                    void save(
                      "Theme",
                      "/api/admin/settings/theme",
                      Object.fromEntries(themeColorFields.map(([key]) => [key, theme[key]])),
                    )
                  }
                >
                  Publish Theme Colors
                </SaveButton>
              </div>

              {/* Live Theme Preview */}
              <div className="mt-8 pt-6 border-t border-[#E5E5E0]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-[#111111] block">
                      Live Storefront Preview
                    </span>
                    <span className="text-[11px] text-[#777777]">
                      Real-time interactive preview of your current color configuration
                    </span>
                  </div>
                  <div className="flex gap-1 bg-[#F5F5F2] p-1 rounded-lg border border-[#E5E5E0]">
                    <button
                      type="button"
                      onClick={() => setPreviewMode("desktop")}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase rounded transition-all cursor-pointer ${
                        previewMode === "desktop"
                          ? "bg-[#111111] text-[#FFD000] shadow-xs"
                          : "text-[#777777] hover:text-[#111111]"
                      }`}
                    >
                      <Monitor className="w-3 h-3" />
                      <span>Desktop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode("mobile")}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase rounded transition-all cursor-pointer ${
                        previewMode === "mobile"
                          ? "bg-[#111111] text-[#FFD000] shadow-xs"
                          : "text-[#777777] hover:text-[#111111]"
                      }`}
                    >
                      <Smartphone className="w-3 h-3" />
                      <span>Mobile</span>
                    </button>
                  </div>
                </div>

                <div
                  className={`overflow-hidden rounded-xl border border-[#E5E5E0] shadow-sm transition-all ${
                    previewMode === "mobile" ? "max-w-sm mx-auto shadow-md" : "w-full"
                  }`}
                  style={{
                    backgroundColor: theme.backgroundColor,
                    color: theme.primaryTextColor,
                  }}
                >
                  {/* Top Bar Preview */}
                  <div
                    className="flex items-center justify-between px-5 py-3 border-b"
                    style={{
                      backgroundColor: theme.headerBackgroundColor,
                      borderColor: `${theme.primaryTextColor}20`,
                      color:
                        theme.headerBackgroundColor.toLowerCase() === "#111111"
                          ? "#FFFFFF"
                          : theme.primaryTextColor,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <strong className="text-sm font-black uppercase tracking-tight">
                        {settings.storeName || "BRAND ZONE"}
                      </strong>
                      <span className="text-[9px] font-bold tracking-widest px-1.5 py-0.5 rounded bg-[#FFD000] text-[#111111]">
                        FLAGSHIP
                      </span>
                    </div>
                    <span className="text-[10px] font-bold tracking-widest opacity-80 uppercase">
                      COLOMBO · EDITION
                    </span>
                  </div>

                  {/* Hero Card Preview */}
                  <div className="p-6 md:p-8" style={{ backgroundColor: theme.secondaryBackground }}>
                    <p
                      className="text-[10px] uppercase font-black tracking-widest"
                      style={{ color: theme.secondaryTextColor }}
                    >
                      EDITORIAL STREETWEAR
                    </p>
                    <h4
                      className="my-2 text-2xl md:text-3xl font-black uppercase tracking-tight"
                      style={{ color: theme.primaryTextColor }}
                    >
                      WEAR YOUR ATTITUDE
                    </h4>
                    <p
                      className="text-xs mb-5 max-w-md opacity-80 font-medium"
                      style={{ color: theme.primaryTextColor }}
                    >
                      Discover exclusive oversize heavyweight silhouettes, drops, and essentials.
                    </p>
                    <div className="flex items-center gap-3">
                      <span
                        className="px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider shadow-xs"
                        style={{
                          backgroundColor: theme.buttonBackgroundColor,
                          color: theme.buttonTextColor,
                        }}
                      >
                        Shop Now
                      </span>
                      <span
                        className="px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider border"
                        style={{
                          borderColor: theme.accentColor,
                          color: theme.primaryTextColor,
                          backgroundColor: `${theme.accentColor}20`,
                        }}
                      >
                        Explore Drop
                      </span>
                    </div>
                  </div>

                  {/* Footer Preview */}
                  <div
                    className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider flex items-center justify-between"
                    style={{
                      backgroundColor: theme.footerBackgroundColor,
                      color:
                        theme.footerBackgroundColor.toLowerCase() === "#111111"
                          ? "#FFFFFF"
                          : theme.buttonTextColor,
                    }}
                  >
                    <span>© 2026 {settings.storeName || "Brand Zone"}. Makola Edition.</span>
                    <span className="text-[10px] opacity-75 font-mono">
                      Crafted by Code Ministry
                    </span>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SECTION 2: STORE POLICIES & LEGAL TERMS */}
          {shouldShowSection("policies") && (
            <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E5E5E0]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#111111] text-[#FFD000] flex items-center justify-center shrink-0 shadow-xs">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-[2px] bg-[#FFD000]" />
                      <span className="text-[10px] font-black tracking-widest text-[#777777] uppercase font-mono">
                        CUSTOMER ASSURANCE
                      </span>
                    </div>
                    <h3 className="text-xl font-black uppercase text-[#111111] tracking-tight">
                      Store Policies & Legal Terms
                    </h3>
                  </div>
                </div>

                {/* Pre-fill Standard Policies Button */}
                <button
                  type="button"
                  onClick={() => {
                    setSettings((cur) =>
                      cur
                        ? {
                            ...cur,
                            shippingInformation: BRAND_ZONE_DEFAULT_POLICIES.shippingInformation,
                            returnPolicy: BRAND_ZONE_DEFAULT_POLICIES.returnPolicy,
                            refundPolicy: BRAND_ZONE_DEFAULT_POLICIES.refundPolicy,
                            termsAndConditions: BRAND_ZONE_DEFAULT_POLICIES.termsAndConditions,
                            privacyPolicy: BRAND_ZONE_DEFAULT_POLICIES.privacyPolicy,
                            supportInformation: BRAND_ZONE_DEFAULT_POLICIES.supportInformation,
                          }
                        : cur,
                    );
                    setNotice(
                      "BrandZone standard store policies pre-filled. Click 'Save Store Policies' to commit changes.",
                    );
                  }}
                  className="flex items-center gap-2 bg-[#FFD000] text-[#111111] px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-[#111111] hover:text-[#FFD000] transition-all cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Pre-fill BrandZone Standard Policies</span>
                </button>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <TextArea
                  label="Shipping Information"
                  description="Delivery timeframes, rates & tracking information shown on /policies and checkout"
                  value={settings.shippingInformation}
                  onChange={(value) => updateSettings("shippingInformation", value)}
                />
                <TextArea
                  label="Returns & Exchange Policy"
                  description="Guidelines for exchanging garments within 14 calendar days"
                  value={settings.returnPolicy}
                  onChange={(value) => updateSettings("returnPolicy", value)}
                />
                <TextArea
                  label="Refunds Policy"
                  description="Procedures and timelines for processing refunds and defect replacements"
                  value={settings.refundPolicy}
                  onChange={(value) => updateSettings("refundPolicy", value)}
                />
                <TextArea
                  label="Terms & Conditions"
                  description="Binding terms of purchase, intellectual property & account usage"
                  value={settings.termsAndConditions}
                  onChange={(value) => updateSettings("termsAndConditions", value)}
                />
                <TextArea
                  label="Privacy Policy"
                  description="Customer data protection, PCI-DSS payment compliance & retention"
                  value={settings.privacyPolicy}
                  onChange={(value) => updateSettings("privacyPolicy", value)}
                />
                <TextArea
                  label="Customer Support Details"
                  description="Store hours, hotline, WhatsApp and support contact channels"
                  value={settings.supportInformation}
                  onChange={(value) => updateSettings("supportInformation", value)}
                />
              </div>

              <div className="mt-6 flex items-center gap-3">
                <SaveButton
                  busy={saving === "Policies"}
                  onClick={() =>
                    void save("Policies", "/api/admin/settings", {
                      returnPolicy: settings.returnPolicy,
                      refundPolicy: settings.refundPolicy,
                      shippingInformation: settings.shippingInformation,
                      termsAndConditions: settings.termsAndConditions,
                      privacyPolicy: settings.privacyPolicy,
                      supportInformation: settings.supportInformation,
                    })
                  }
                >
                  Save Store Policies
                </SaveButton>
              </div>
            </section>
          )}

          {/* SECTION 3: GENERAL STORE INFORMATION */}
          {shouldShowSection("general") && (
            <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#E5E5E0]">
                <div className="w-10 h-10 rounded-xl bg-[#111111] text-[#FFD000] flex items-center justify-center shrink-0 shadow-xs">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-[2px] bg-[#FFD000]" />
                    <span className="text-[10px] font-black tracking-widest text-[#777777] uppercase font-mono">
                      STORE IDENTITY
                    </span>
                  </div>
                  <h3 className="text-xl font-black uppercase text-[#111111] tracking-tight">
                    General Store Information
                  </h3>
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <TextField
                  label="Store Name"
                  value={settings.storeName}
                  onChange={(value) => updateSettings("storeName", value)}
                />
                <TextField
                  label="Currency Code"
                  value={settings.currency}
                  onChange={(value) => updateSettings("currency", value.toUpperCase())}
                />
                <TextField
                  label="Contact Email"
                  value={settings.email}
                  onChange={(value) => updateSettings("email", value)}
                />
                <TextField
                  label="Telephone / WhatsApp Hotline"
                  value={settings.phone}
                  onChange={(value) => updateSettings("phone", value)}
                />
                <TextField
                  label="Flagship Store Business Address"
                  value={settings.address}
                  onChange={(value) => updateSettings("address", value)}
                />
                <TextField
                  label="Store Timezone"
                  value={settings.timezone}
                  onChange={(value) => updateSettings("timezone", value)}
                />
                <TextField
                  label="Logo Image URL (Optional)"
                  value={settings.logoUrl}
                  onChange={(value) => updateSettings("logoUrl", value)}
                />
                <CloudinaryImageUpload
                  label="Upload Store Logo"
                  folder="branding"
                  value={{ url: settings.logoUrl, publicId: settings.logoPublicId || "" }}
                  onChange={(image: UploadedImage) => {
                    updateSettings("logoUrl", image.url);
                    updateSettings("logoPublicId", image.publicId);
                  }}
                />
                <TextField
                  label="Favicon URL (Optional)"
                  value={settings.faviconUrl}
                  onChange={(value) => updateSettings("faviconUrl", value)}
                />
                <CloudinaryImageUpload
                  label="Upload Favicon"
                  folder="branding"
                  value={{ url: settings.faviconUrl, publicId: settings.faviconPublicId || "" }}
                  onChange={(image: UploadedImage) => {
                    updateSettings("faviconUrl", image.url);
                    updateSettings("faviconPublicId", image.publicId);
                  }}
                />
                <TextField
                  label="Instagram Profile URL"
                  value={settings.instagramUrl}
                  onChange={(value) => updateSettings("instagramUrl", value)}
                />
                <TextField
                  label="Facebook Page URL"
                  value={settings.facebookUrl}
                  onChange={(value) => updateSettings("facebookUrl", value)}
                />
                <div className="md:col-span-2">
                  <TextArea
                    label="Store Tagline / Description"
                    description="Appears in footer and search meta snippets"
                    value={settings.description}
                    onChange={(value) => updateSettings("description", value)}
                  />
                </div>
              </div>

              <div className="mt-6">
                <SaveButton
                  busy={saving === "General settings"}
                  onClick={() =>
                    void save("General settings", "/api/admin/settings", {
                      storeName: settings.storeName,
                      description: settings.description,
                      logoUrl: settings.logoUrl,
                      logoPublicId: settings.logoPublicId,
                      faviconUrl: settings.faviconUrl,
                      faviconPublicId: settings.faviconPublicId,
                      email: settings.email,
                      phone: settings.phone,
                      address: settings.address,
                      currency: settings.currency,
                      timezone: settings.timezone,
                      instagramUrl: settings.instagramUrl,
                      facebookUrl: settings.facebookUrl,
                    })
                  }
                >
                  Save General Settings
                </SaveButton>
              </div>
            </section>
          )}

          {/* SECTION 4: DELIVERY & ORDER CONFIGURATION */}
          {shouldShowSection("delivery") && (
            <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#E5E5E0]">
                <div className="w-10 h-10 rounded-xl bg-[#111111] text-[#FFD000] flex items-center justify-center shrink-0 shadow-xs">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-[2px] bg-[#FFD000]" />
                    <span className="text-[10px] font-black tracking-widest text-[#777777] uppercase font-mono">
                      LOGISTICS RULES
                    </span>
                  </div>
                  <h3 className="text-xl font-black uppercase text-[#111111] tracking-tight">
                    Delivery & Order Rules
                  </h3>
                </div>
              </div>

              <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 items-stretch">
                <NumberField
                  label="Standard Delivery (LKR)"
                  value={settings.deliveryFee}
                  onChange={(value) => updateSettings("deliveryFee", value)}
                />
                <NumberField
                  label="Free Delivery Threshold (LKR)"
                  value={settings.freeDeliveryThreshold}
                  onChange={(value) => updateSettings("freeDeliveryThreshold", value)}
                />
                <NumberField
                  label="Free Delivery Above (Items)"
                  value={settings.freeDeliveryItemThreshold}
                  step="1"
                  onChange={(value) => updateSettings("freeDeliveryItemThreshold", value)}
                />
                <NumberField
                  label="Minimum Order (LKR)"
                  value={settings.minimumOrderValue}
                  onChange={(value) => updateSettings("minimumOrderValue", value)}
                />
                <NumberField
                  label="Low Stock Warning Limit"
                  value={settings.lowStockThreshold}
                  onChange={(value) => updateSettings("lowStockThreshold", value)}
                />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#777777]">
                Set either free-delivery threshold to 0 to disable it. For example, a delivery
                charge of LKR 450 and an item threshold of 3 means orders of 4 or more items ship
                free; the charge applies to orders of 1–3 items.
              </p>

              <div className="mt-6">
                <SaveButton
                  busy={saving === "Delivery configuration"}
                  onClick={() =>
                    void save("Delivery configuration", "/api/admin/settings", {
                      deliveryFee: settings.deliveryFee,
                      freeDeliveryThreshold: settings.freeDeliveryThreshold,
                      freeDeliveryItemThreshold: settings.freeDeliveryItemThreshold,
                      minimumOrderValue: settings.minimumOrderValue,
                      lowStockThreshold: settings.lowStockThreshold,
                    })
                  }
                >
                  Save Delivery Rules
                </SaveButton>
              </div>
            </section>
          )}

          {/* SECTION 5: HOMEPAGE HERO SECTION */}
          {shouldShowSection("hero") && (
            <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#E5E5E0]">
                <div className="w-10 h-10 rounded-xl bg-[#111111] text-[#FFD000] flex items-center justify-center shrink-0 shadow-xs">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-[2px] bg-[#FFD000]" />
                    <span className="text-[10px] font-black tracking-widest text-[#777777] uppercase font-mono">
                      HERO SHOWCASE
                    </span>
                  </div>
                  <h3 className="text-xl font-black uppercase text-[#111111] tracking-tight">
                    Homepage Hero Banner
                  </h3>
                </div>
              </div>

              <div className="mb-6 flex flex-wrap items-center gap-6 p-4 bg-[#F5F5F2] rounded-xl border border-[#E5E5E0]">
                <CheckField
                  label="Hero Section Enabled"
                  checked={hero.enabled}
                  onChange={(value) => updateHero("enabled", value)}
                />
                <CheckField
                  label="Published to Storefront"
                  checked={hero.published}
                  onChange={(value) => updateHero("published", value)}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <CloudinaryImageUpload
                  label="Desktop Hero Image"
                  folder="hero"
                  value={{ url: hero.desktopImageUrl, publicId: hero.desktopImagePublicId || "" }}
                  onChange={(image: UploadedImage) => {
                    updateHero("desktopImageUrl", image.url);
                    updateHero("desktopImagePublicId", image.publicId);
                  }}
                />
                <CloudinaryImageUpload
                  label="Mobile Hero Image"
                  folder="hero"
                  value={{ url: hero.mobileImageUrl, publicId: hero.mobileImagePublicId || "" }}
                  onChange={(image: UploadedImage) => {
                    updateHero("mobileImageUrl", image.url);
                    updateHero("mobileImagePublicId", image.publicId);
                  }}
                />
                <TextField
                  label="Hero Heading"
                  value={hero.heading}
                  onChange={(value) => updateHero("heading", value)}
                />
                <TextField
                  label="Hero Subtitle"
                  value={hero.subtitle}
                  onChange={(value) => updateHero("subtitle", value)}
                />
                <TextField
                  label="Primary CTA Text"
                  value={hero.ctaText}
                  onChange={(value) => updateHero("ctaText", value)}
                />
                <TextField
                  label="CTA Link Destination"
                  value={hero.ctaUrl}
                  onChange={(value) => updateHero("ctaUrl", value)}
                />
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#777777] mb-1.5">
                    Text Alignment
                  </label>
                  <select
                    value={hero.textAlignment}
                    onChange={(event) =>
                      updateHero(
                        "textAlignment",
                        event.target.value as HomepageHero["textAlignment"],
                      )
                    }
                    className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded-lg px-3.5 py-2.5 text-xs text-[#111111] font-medium focus:border-[#111111] focus:bg-white focus:outline-none transition-all cursor-pointer"
                  >
                    {["left", "center", "right"].map((item) => (
                      <option key={item} value={item}>
                        {item.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <TextField
                  label="CSS Image Position (e.g. center, 75% center)"
                  value={hero.imagePosition}
                  onChange={(value) => updateHero("imagePosition", value)}
                />
                <NumberField
                  label="Dark Overlay Opacity (0.0 to 1.0)"
                  value={hero.overlayOpacity}
                  onChange={(value) => updateHero("overlayOpacity", value)}
                />
              </div>

              {/* Hero Live Preview */}
              {(hero.desktopImageUrl || hero.mobileImageUrl) && (
                <div className="mt-6 rounded-xl overflow-hidden bg-[#111111] relative border border-[#E5E5E0]">
                  <img
                    src={
                      previewMode === "mobile"
                        ? hero.mobileImageUrl || hero.desktopImageUrl
                        : hero.desktopImageUrl || hero.mobileImageUrl
                    }
                    alt="Hero Preview"
                    className={`w-full object-cover ${
                      previewMode === "mobile"
                        ? "aspect-[9/16] max-w-sm mx-auto"
                        : "aspect-[16/7]"
                    }`}
                    style={{ objectPosition: hero.imagePosition, opacity: 1 - hero.overlayOpacity }}
                  />
                  <div
                    className="absolute inset-0 p-8 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/20 to-transparent text-white"
                    style={{ textAlign: hero.textAlignment }}
                  >
                    <h3 className="text-2xl md:text-3xl font-black uppercase text-white drop-shadow-md">
                      {hero.heading || "Hero Heading"}
                    </h3>
                    <p className="mt-1 text-sm text-white/90 drop-shadow-sm max-w-xl">
                      {hero.subtitle || "Hero Subtitle"}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-6">
                <SaveButton
                  busy={saving === "Hero"}
                  onClick={() =>
                    void save("Hero", "/api/admin/settings/hero", {
                      enabled: hero.enabled,
                      published: hero.published,
                      desktopImageUrl: hero.desktopImageUrl,
                      desktopImagePublicId: hero.desktopImagePublicId,
                      mobileImageUrl: hero.mobileImageUrl,
                      mobileImagePublicId: hero.mobileImagePublicId,
                      heading: hero.heading,
                      subtitle: hero.subtitle,
                      ctaText: hero.ctaText,
                      ctaUrl: hero.ctaUrl,
                      textAlignment: hero.textAlignment,
                      imagePosition: hero.imagePosition,
                      overlayOpacity: hero.overlayOpacity,
                    })
                  }
                >
                  Save Hero Settings
                </SaveButton>
              </div>
            </section>
          )}

          {/* SECTION 6: ANNOUNCEMENT BAR */}
          {shouldShowSection("announcement") && (
            <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#E5E5E0]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#111111] text-[#FFD000] flex items-center justify-center shrink-0 shadow-xs">
                    <Megaphone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-[2px] bg-[#FFD000]" />
                      <span className="text-[10px] font-black tracking-widest text-[#777777] uppercase font-mono">
                        TOP HEADER TICKER
                      </span>
                    </div>
                    <h3 className="text-xl font-black uppercase text-[#111111] tracking-tight">
                      Top Announcement Bar
                    </h3>
                  </div>
                </div>

                {/* Announcement Quick Styling Preset */}
                <button
                  type="button"
                  onClick={() => {
                    updateAnnouncement("background", "#111111");
                    updateAnnouncement("textColor", "#FFD000");
                    setNotice("Set Announcement colors to BrandZone Yellow on Black.");
                  }}
                  className="flex items-center gap-2 bg-[#FFD000] text-[#111111] px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-[#111111] hover:text-[#FFD000] transition-all cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Use Black & Yellow Styling</span>
                </button>
              </div>

              <div className="mb-6 p-4 bg-[#F5F5F2] rounded-xl border border-[#E5E5E0]">
                <CheckField
                  label="Enable Announcement Bar"
                  checked={announcement.enabled}
                  onChange={(value) => updateAnnouncement("enabled", value)}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <TextField
                    label="Announcement Message"
                    value={announcement.text}
                    onChange={(value) => updateAnnouncement("text", value)}
                  />
                </div>
                <TextField
                  label="Action Button / CTA Text"
                  value={announcement.ctaText}
                  onChange={(value) => updateAnnouncement("ctaText", value)}
                />
                <TextField
                  label="Action Destination Link"
                  value={announcement.ctaUrl}
                  onChange={(value) => updateAnnouncement("ctaUrl", value)}
                />
                <TextField
                  label="Scheduled Start Time"
                  type="datetime-local"
                  value={announcement.startAt}
                  onChange={(value) => updateAnnouncement("startAt", value)}
                />
                <TextField
                  label="Scheduled End Time"
                  type="datetime-local"
                  value={announcement.endAt}
                  onChange={(value) => updateAnnouncement("endAt", value)}
                />
                <ColorField
                  label="Bar Background Color"
                  value={announcement.background}
                  onChange={(value) => updateAnnouncement("background", value)}
                />
                <ColorField
                  label="Text Color"
                  value={announcement.textColor}
                  onChange={(value) => updateAnnouncement("textColor", value)}
                />
              </div>

              {/* Announcement Bar Live Preview */}
              <div className="mt-6 pt-5 border-t border-[#E5E5E0]">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#777777] mb-2 block">
                  Announcement Live Preview
                </span>
                <div
                  className="p-3 rounded-lg flex items-center justify-between text-xs font-bold transition-all shadow-xs"
                  style={{
                    backgroundColor: announcement.background,
                    color: announcement.textColor,
                  }}
                >
                  <span>{announcement.text || "SPECIAL PROMOTION: FLAT 20% OFF ALL STREETWEAR"}</span>
                  {announcement.ctaText && (
                    <span className="underline uppercase text-[10px] font-black cursor-pointer">
                      {announcement.ctaText} →
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-6">
                <SaveButton
                  busy={saving === "Announcement"}
                  onClick={() =>
                    void save("Announcement", "/api/admin/settings/announcement", {
                      enabled: announcement.enabled,
                      text: announcement.text,
                      ctaText: announcement.ctaText,
                      ctaUrl: announcement.ctaUrl,
                      startAt: announcement.startAt
                        ? new Date(announcement.startAt).toISOString()
                        : null,
                      endAt: announcement.endAt ? new Date(announcement.endAt).toISOString() : null,
                      background: announcement.background,
                      textColor: announcement.textColor,
                    })
                  }
                >
                  Save Announcement Bar
                </SaveButton>
              </div>
            </section>
          )}

          {/* SECTION 7: PROMOTIONAL CAMPAIGNS */}
          {shouldShowSection("campaigns") && (
            <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#E5E5E0]">
                <div className="w-10 h-10 rounded-xl bg-[#111111] text-[#FFD000] flex items-center justify-center shrink-0 shadow-xs">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-[2px] bg-[#FFD000]" />
                    <span className="text-[10px] font-black tracking-widest text-[#777777] uppercase font-mono">
                      SPECIAL OFFERS
                    </span>
                  </div>
                  <h3 className="text-xl font-black uppercase text-[#111111] tracking-tight">
                    Promotional Banners & Campaigns
                  </h3>
                </div>
              </div>

              {/* Campaign List */}
              <div className="mb-8 space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-[#777777] mb-2">
                  Active Campaigns ({banners.length})
                </h4>
                {banners.map((banner) => (
                  <div
                    key={banner.id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-[#E5E5E0] bg-[#F5F5F2] hover:border-[#111111] transition-all"
                  >
                    <div>
                      <h5 className="font-black text-sm uppercase text-[#111111]">
                        {banner.campaignName}
                      </h5>
                      <p className="text-[11px] font-bold text-[#777777] mt-0.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase mr-2 ${
                            banner.status === "PUBLISHED"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-neutral-200 text-neutral-800"
                          }`}
                        >
                          {banner.status}
                        </span>
                        Display Order: {banner.displayOrder}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => editBanner(banner)}
                        className="px-3 py-1.5 border border-[#E5E5E0] bg-white rounded-lg text-xs font-bold uppercase text-[#111111] hover:bg-[#111111] hover:text-white transition-all cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void api
                            .put(`/api/admin/settings/banners/${banner.id}`, {
                              status: banner.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
                            })
                            .then((response) => {
                              const updated = (response as { banner: PromotionalBanner }).banner;
                              setBanners((items) =>
                                items.map((item) => (item.id === updated.id ? updated : item)),
                              );
                              return refreshStorefront();
                            })
                            .catch((requestError) =>
                              setError(
                                requestError instanceof Error
                                  ? requestError.message
                                  : "Unable to change campaign status",
                              ),
                            )
                        }
                        className="px-3 py-1.5 border border-[#E5E5E0] bg-white rounded-lg text-xs font-bold uppercase text-[#111111] hover:bg-[#FFD000] hover:text-[#111111] transition-all cursor-pointer"
                      >
                        {banner.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteBanner(banner.id)}
                        className="p-1.5 text-neutral-400 hover:text-red-700 transition-colors cursor-pointer"
                        title="Delete Campaign"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {!banners.length && (
                  <div className="p-6 text-center rounded-xl border border-[#E5E5E0] bg-[#F5F5F2] text-xs font-bold text-[#777777]">
                    No promotional campaigns created yet.
                  </div>
                )}
              </div>

              {/* Campaign Form */}
              <div className="pt-6 border-t border-[#E5E5E0]">
                <h4 className="text-sm font-black uppercase text-[#111111] tracking-tight mb-4">
                  {bannerForm.id ? "Edit Campaign" : "Create New Campaign"}
                </h4>

                <div className="grid gap-5 md:grid-cols-2">
                  <TextField
                    label="Campaign Name"
                    value={bannerForm.campaignName}
                    onChange={(value) =>
                      setBannerForm((form) => ({ ...form, campaignName: value }))
                    }
                  />
                  <TextField
                    label="Main Heading"
                    value={bannerForm.heading}
                    onChange={(value) => setBannerForm((form) => ({ ...form, heading: value }))}
                  />
                  <TextField
                    label="Description / Copy"
                    value={bannerForm.description}
                    onChange={(value) =>
                      setBannerForm((form) => ({ ...form, description: value }))
                    }
                  />
                  <TextField
                    label="Discount / Promo Badge Label"
                    value={bannerForm.discountLabel}
                    onChange={(value) =>
                      setBannerForm((form) => ({ ...form, discountLabel: value }))
                    }
                  />
                  <CloudinaryImageUpload
                    label="Desktop Campaign Banner"
                    folder="banners"
                    value={{
                      url: bannerForm.desktopImageUrl,
                      publicId: bannerForm.desktopImagePublicId || "",
                    }}
                    onChange={(image: UploadedImage) =>
                      setBannerForm((form) => ({
                        ...form,
                        desktopImageUrl: image.url,
                        desktopImagePublicId: image.publicId,
                      }))
                    }
                  />
                  <CloudinaryImageUpload
                    label="Mobile Campaign Banner"
                    folder="banners"
                    value={{
                      url: bannerForm.mobileImageUrl,
                      publicId: bannerForm.mobileImagePublicId || "",
                    }}
                    onChange={(image: UploadedImage) =>
                      setBannerForm((form) => ({
                        ...form,
                        mobileImageUrl: image.url,
                        mobileImagePublicId: image.publicId,
                      }))
                    }
                  />
                  <TextField
                    label="CTA Button Text"
                    value={bannerForm.ctaText}
                    onChange={(value) => setBannerForm((form) => ({ ...form, ctaText: value }))}
                  />
                  <TextField
                    label="Destination Link (e.g. /collections/men)"
                    value={bannerForm.destinationUrl}
                    onChange={(value) =>
                      setBannerForm((form) => ({ ...form, destinationUrl: value }))
                    }
                  />
                  <TextField
                    label="Start Window"
                    type="datetime-local"
                    value={bannerForm.startAt}
                    onChange={(value) => setBannerForm((form) => ({ ...form, startAt: value }))}
                  />
                  <TextField
                    label="End Window"
                    type="datetime-local"
                    value={bannerForm.endAt}
                    onChange={(value) => setBannerForm((form) => ({ ...form, endAt: value }))}
                  />
                  <NumberField
                    label="Display Order (Priority)"
                    value={bannerForm.displayOrder}
                    onChange={(value) =>
                      setBannerForm((form) => ({ ...form, displayOrder: value }))
                    }
                  />
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#777777] mb-1.5">
                      Publication Status
                    </label>
                    <select
                      value={bannerForm.status}
                      onChange={(event) =>
                        setBannerForm((form) => ({
                          ...form,
                          status: event.target.value as BannerForm["status"],
                        }))
                      }
                      className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded-lg px-3.5 py-2.5 text-xs text-[#111111] font-medium focus:border-[#111111] focus:bg-white focus:outline-none transition-all cursor-pointer"
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="PUBLISHED">PUBLISHED</option>
                    </select>
                  </div>
                  <div className="md:col-span-2 p-3 bg-[#F5F5F2] rounded-lg border border-[#E5E5E0]">
                    <CheckField
                      label="Campaign Active"
                      checked={bannerForm.active}
                      onChange={(value) => setBannerForm((form) => ({ ...form, active: value }))}
                    />
                  </div>
                </div>

                {/* Campaign Preview */}
                {(bannerForm.heading ||
                  bannerForm.desktopImageUrl ||
                  bannerForm.mobileImageUrl) && (
                  <div className="relative mt-6 rounded-xl overflow-hidden bg-[#111111] text-white border border-[#E5E5E0]">
                    {(bannerForm.desktopImageUrl || bannerForm.mobileImageUrl) && (
                      <picture>
                        {bannerForm.mobileImageUrl && (
                          <source
                            media="(max-width: 767px)"
                            srcSet={bannerForm.mobileImageUrl}
                          />
                        )}
                        <img
                          src={bannerForm.desktopImageUrl || bannerForm.mobileImageUrl}
                          alt=""
                          className="absolute inset-0 h-full w-full object-cover opacity-60"
                        />
                      </picture>
                    )}
                    <div className="relative p-6 sm:p-8">
                      {bannerForm.discountLabel && (
                        <span className="inline-block bg-[#FFD000] text-[#111111] px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider mb-2">
                          {bannerForm.discountLabel}
                        </span>
                      )}
                      <h4 className="text-2xl font-black uppercase tracking-tight text-white">
                        {bannerForm.heading || "Campaign Heading"}
                      </h4>
                      <p className="mt-2 text-xs text-white/80 max-w-lg">
                        {bannerForm.description}
                      </p>
                      {bannerForm.ctaText && (
                        <span className="mt-4 inline-block bg-white text-[#111111] px-4 py-2 rounded text-xs font-black uppercase tracking-wider">
                          {bannerForm.ctaText}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="mt-6 flex items-center gap-3">
                  <SaveButton busy={saving === "Campaign"} onClick={() => void saveBanner()}>
                    {bannerForm.id ? "Save Campaign Changes" : "Create Campaign"}
                  </SaveButton>
                  {bannerForm.id && (
                    <button
                      type="button"
                      onClick={() => setBannerForm(emptyBanner)}
                      className="mt-6 border border-[#E5E5E0] bg-[#F5F5F2] text-[#111111] px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#111111] hover:text-white transition-all cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

const themeColorFields: Array<[keyof StorefrontTheme, string, string]> = [
  ["primaryColor", "Primary Brand Color", "Main brand accents and primary element fills"],
  ["secondaryColor", "Secondary Brand Color", "Secondary highlights, deep borders and contrasts"],
  ["accentColor", "Accent Color", "Badge tags, highlights, focus points (#FFD000)"],
  ["backgroundColor", "Main Background", "Store canvas background (#FFFFFF)"],
  ["secondaryBackground", "Secondary Background", "Card surfaces and alternating stripes (#F5F5F2)"],
  ["primaryTextColor", "Primary Text", "Main headings, titles and body typography"],
  ["secondaryTextColor", "Secondary Text", "Subtitles, meta labels and captions"],
  ["headerBackgroundColor", "Header Background", "Navigation bar background"],
  ["footerBackgroundColor", "Footer Background", "Footer section background"],
  ["buttonBackgroundColor", "Button Background", "Main call-to-action buttons"],
  ["buttonTextColor", "Button Text", "Typography inside call-to-action buttons"],
  ["linkColor", "Link Accent", "Underlined text and clickable references"],
];

function TextField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <div className="flex flex-col justify-between h-full">
      <label className="block text-[11px] font-black uppercase tracking-wider text-[#777777] mb-1.5 leading-snug">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded-lg px-3.5 py-2.5 text-xs text-[#111111] font-medium focus:border-[#111111] focus:bg-white focus:outline-none transition-all"
      />
    </div>
  );
}

function TextArea({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-[11px] font-black uppercase tracking-wider text-[#111111]">
          {label}
        </label>
        <span className="text-[10px] font-mono text-[#777777]">
          {value ? `${value.length} chars` : "0 chars"}
        </span>
      </div>
      {description && <p className="text-[10px] text-[#777777] mb-2">{description}</p>}
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={6}
        className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded-lg p-3 text-xs text-[#111111] font-medium focus:border-[#111111] focus:bg-white focus:outline-none transition-all leading-relaxed font-sans"
      />
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  step = "any",
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: string;
}) {
  return (
    <div className="flex flex-col justify-between h-full">
      <label className="block text-[11px] font-black uppercase tracking-wider text-[#777777] mb-1.5 leading-snug">
        {label}
      </label>
      <input
        type="number"
        min="0"
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded-lg px-3.5 py-2.5 text-xs text-[#111111] font-medium focus:border-[#111111] focus:bg-white focus:outline-none transition-all"
      />
    </div>
  );
}

function ColorField({
  label,
  description,
  value,
  onChange,
}: {
  label: string;
  description?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="bg-[#F5F5F2] border border-[#E5E5E0] rounded-xl p-3.5 hover:border-[#111111]/30 transition-all">
      <div className="flex items-center justify-between mb-1">
        <label className="block text-[11px] font-black uppercase tracking-wider text-[#111111]">
          {label}
        </label>
        <div
          className="w-4 h-4 rounded-full border border-black/10 shrink-0 shadow-2xs"
          style={{ backgroundColor: value }}
        />
      </div>
      {description && <p className="text-[9px] text-[#777777] mb-2.5 line-clamp-1">{description}</p>}
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={/^#[\da-f]{6}$/i.test(value) ? value : "#000000"}
          onChange={(event) => onChange(event.target.value)}
          className="h-8 w-9 rounded-md border border-[#E5E5E0] cursor-pointer bg-white p-0.5"
        />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full bg-white border border-[#E5E5E0] rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-[#111111] focus:outline-none focus:border-[#111111] uppercase"
        />
      </div>
    </div>
  );
}

function CheckField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2.5 text-xs font-black uppercase tracking-wider text-[#111111] cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="w-4 h-4 rounded border-[#E5E5E0] text-[#111111] focus:ring-[#FFD000] accent-[#FFD000]"
      />
      <span>{label}</span>
    </label>
  );
}

function SaveButton({
  busy,
  onClick,
  children,
}: {
  busy: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      disabled={busy}
      onClick={onClick}
      className="bg-[#111111] text-[#FFFFFF] hover:bg-[#FFD000] hover:text-[#111111] px-6 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all shadow-xs disabled:opacity-50 cursor-pointer flex items-center gap-2"
    >
      {busy && <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />}
      <span>{busy ? "Saving..." : children}</span>
    </button>
  );
}
