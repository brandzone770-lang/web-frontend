import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/store";
import type {
  AnnouncementBar,
  HomepageHero,
  PromotionalBanner,
  StorefrontSettings,
  StorefrontTheme,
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
  Eye,
  Sliders,
  ShieldCheck,
  Palette,
  Megaphone,
  Sparkles,
  ChevronRight,
  ExternalLink,
  Trash2,
  Edit,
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

const navItems = [
  { id: "dashboard", label: "DASHBOARD", icon: LayoutDashboard, path: "/admin" },
  { id: "products", label: "PRODUCTS", icon: Package, path: "/adminProducts" },
  { id: "orders", label: "ORDERS", icon: ShoppingBag, path: "/adminOrder" },
  { id: "customers", label: "CUSTOMERS", icon: Users, path: "/adminCustomer" },
  { id: "inventory", label: "INVENTORY", icon: Layers, path: "/adminInventry" },
  { id: "analytics", label: "ANALYTICS", icon: TrendingUp, path: "/adminAnalytics" },
  { id: "promo", label: "PROMO CODES", icon: Tag, path: "/adminPromo" },
];

export const Route = createFileRoute("/adminSettings")({
  head: () => ({ meta: [{ title: "Store Settings — Brand Zone Admin" }] }),
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { refresh: refreshStorefront } = useStorefrontData();
  const navigate = useNavigate();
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
        setSettings(response.settings);
        setTheme(response.theme);
        setHero(response.hero);
        setAnnouncement({
          ...response.announcement,
          startAt: response.announcement.startAt ? response.announcement.startAt.slice(0, 16) : "",
          endAt: response.announcement.endAt ? response.announcement.endAt.slice(0, 16) : "",
        });
        setBanners(response.banners);
        setSavedImageIds({
          "General settings:logoPublicId": response.settings.logoPublicId || "",
          "General settings:faviconPublicId": response.settings.faviconPublicId || "",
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
      setNotice(
        cleanupFailed
          ? `${section} saved, but one or more replaced images could not be deleted.`
          : refreshed
            ? `${section} saved and storefront configuration refreshed.`
            : `${section} saved, but the public storefront could not be refreshed.`,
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
      startAt: new Date(banner.startAt).toISOString().slice(0, 16),
      endAt: new Date(banner.endAt).toISOString().slice(0, 16),
    });

  const saveBanner = async () => {
    setSaving("Campaign");
    setError("");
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
        startAt: new Date(bannerForm.startAt).toISOString(),
        endAt: new Date(bannerForm.endAt).toISOString(),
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
      setNotice(
        cleanupFailed
          ? "Campaign saved, but one or more replaced images could not be deleted."
          : refreshed
            ? "Campaign saved and storefront configuration refreshed."
            : "Campaign saved, but the public storefront could not be refreshed.",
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
            ? "Campaign deleted and storefront configuration refreshed."
            : "Campaign deleted, but the public storefront could not be refreshed.",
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
          <h2 className="text-base font-black uppercase text-[#111111] mb-2">Error Loading Settings</h2>
          <p className="text-xs text-neutral-600 mb-5">{error || "Store settings could not be retrieved from the server."}</p>
          <button
            onClick={() => window.location.assign("/admin")}
            className="px-5 py-2.5 bg-[#111111] text-white rounded-lg text-xs font-black uppercase tracking-wider hover:bg-[#FFD000] hover:text-[#111111] transition-all"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F2] flex">
      {/* 1. LEFT SIDEBAR (BRAND ZONE THEME) */}
      <aside className="w-64 bg-[#111111] text-[#FFFFFF] p-6 flex flex-col justify-between shrink-0 min-h-screen">
        <div>
          {/* Brand Logo & Edition */}
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <BrandLogo variant="light" size="sm" />
            </div>
            <div className="mt-2 flex items-center gap-2">
              <div className="w-4 h-[2px] bg-[#FFD000]" />
              <span className="text-[10px] font-extrabold tracking-widest text-[#FFD000] uppercase font-mono">
                GONAWALA · EDITION
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate({ to: item.path })}
                  className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-xs tracking-wider transition-all uppercase border-2 border-transparent text-neutral-400 font-bold hover:text-white hover:bg-neutral-800"
                >
                  <Icon className="w-4 h-4 stroke-[2.5]" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* SETTINGS IS ACTIVE */}
            <button
              onClick={() => navigate({ to: "/adminSettings" })}
              className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-xs tracking-wider uppercase border-2 border-transparent bg-[#FFD000] text-[#111111] font-black shadow-sm"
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
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs uppercase font-extrabold text-neutral-400 hover:text-white transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>VIEW STORE</span>
          </button>
          <button
            onClick={() => {
              logout();
              void navigate({ to: "/" });
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs uppercase font-extrabold text-neutral-400 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>LOGOUT</span>
          </button>
        </div>
      </aside>

      {/* 2. MAIN VIEW AREA */}
      <main className="flex-1 flex flex-col overflow-y-auto bg-[#F5F5F2]">
        {/* Top Header */}
        <header className="px-8 py-6 flex items-center justify-between border-b border-[#E5E5E0]">
          <div>
            <div className="text-[11px] font-bold text-[#777777] uppercase tracking-wider mb-1">
              ADMIN / <span className="text-[#111111] font-extrabold">SETTINGS</span>
            </div>
            <h2 className="heading-font text-3xl uppercase text-[#111111] tracking-tight">
              STORE SETTINGS
            </h2>
          </div>

          {/* Search Workspace & Profile */}
          <div className="flex items-center gap-6">
            <div className="relative w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777777] w-3.5 h-3.5" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search settings..."
                className="w-full pl-9 pr-4 py-2 bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg text-xs text-[#111111] placeholder-[#777777]/70 focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-black text-[#111111]">{user.name}</span>
              <button
                onClick={() => window.location.assign("/")}
                className="px-3.5 py-1.5 border-2 border-[#111111] text-[#111111] text-xs font-black uppercase hover:bg-[#111111] hover:text-[#FFFFFF] rounded transition-all"
              >
                VIEW STORE
              </button>
            </div>
          </div>
        </header>

        {/* Content Container */}
        <div className="p-8 max-w-5xl space-y-8">
          {/* Alert Messages */}
          {error && (
            <div
              role="alert"
              className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-bold text-red-900 shadow-xs"
            >
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div
              role="status"
              className="flex items-center gap-3 rounded-xl border border-[#FFD000] bg-[#FFD000]/15 p-4 text-xs font-black text-[#111111] shadow-xs"
            >
              <Check className="w-5 h-5 text-[#111111] shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {/* SECTION 1: GENERAL STORE SETTINGS */}
          <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-lg bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <div className="w-6 h-[2px] bg-[#FFD000] mb-1" />
                <h3 className="text-lg font-black uppercase text-[#111111] tracking-tight">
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
                label="Telephone / WhatsApp"
                value={settings.phone}
                onChange={(value) => updateSettings("phone", value)}
              />
              <TextField
                label="Business Address"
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
                  value={settings.description}
                  onChange={(value) => updateSettings("description", value)}
                />
              </div>
            </div>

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
          </section>

          {/* SECTION 2: DELIVERY & ORDER CONFIGURATION */}
          <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-lg bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <div className="w-6 h-[2px] bg-[#FFD000] mb-1" />
                <h3 className="text-lg font-black uppercase text-[#111111] tracking-tight">
                  Delivery & Order Rules
                </h3>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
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

            <SaveButton
              busy={saving === "Delivery configuration"}
              onClick={() =>
                void save("Delivery configuration", "/api/admin/settings", {
                  deliveryFee: settings.deliveryFee,
                  freeDeliveryThreshold: settings.freeDeliveryThreshold,
                  minimumOrderValue: settings.minimumOrderValue,
                  lowStockThreshold: settings.lowStockThreshold,
                })
              }
            >
              Save Delivery Rules
            </SaveButton>
          </section>

          {/* SECTION 3: STORE POLICIES */}
          <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-lg bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="w-6 h-[2px] bg-[#FFD000] mb-1" />
                <h3 className="text-lg font-black uppercase text-[#111111] tracking-tight">
                  Store Policies & Legal Terms
                </h3>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <TextArea
                label="Shipping Information"
                value={settings.shippingInformation}
                onChange={(value) => updateSettings("shippingInformation", value)}
              />
              <TextArea
                label="Return Policy"
                value={settings.returnPolicy}
                onChange={(value) => updateSettings("returnPolicy", value)}
              />
              <TextArea
                label="Refund Policy"
                value={settings.refundPolicy}
                onChange={(value) => updateSettings("refundPolicy", value)}
              />
              <TextArea
                label="Terms and Conditions"
                value={settings.termsAndConditions}
                onChange={(value) => updateSettings("termsAndConditions", value)}
              />
              <TextArea
                label="Privacy Policy"
                value={settings.privacyPolicy}
                onChange={(value) => updateSettings("privacyPolicy", value)}
              />
              <TextArea
                label="Customer Support Details"
                value={settings.supportInformation}
                onChange={(value) => updateSettings("supportInformation", value)}
              />
            </div>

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
          </section>

          {/* SECTION 4: WEBSITE THEME & APPEARANCE */}
          <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-lg bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                <Palette className="w-5 h-5" />
              </div>
              <div>
                <div className="w-6 h-[2px] bg-[#FFD000] mb-1" />
                <h3 className="text-lg font-black uppercase text-[#111111] tracking-tight">
                  Theme Appearance & Colors
                </h3>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {themeColorFields.map(([key, label]) => (
                <ColorField
                  key={key}
                  label={label}
                  value={theme[key]}
                  onChange={(value) => updateTheme(key, value)}
                />
              ))}
            </div>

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
              <button
                type="button"
                className="mt-5 border border-[#E5E5E0] bg-[#F5F5F2] text-[#111111] px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#111111] hover:text-white transition-all cursor-pointer"
                onClick={async () => {
                  setSaving("Theme");
                  try {
                    const response = await api.post<{ theme: StorefrontTheme }>(
                      "/api/admin/settings/theme/reset",
                    );
                    setTheme(response.theme);
                    const refreshed = await refreshStorefront();
                    if (!refreshed) setError("Theme reset succeeded, but storefront refresh failed.");
                    setNotice("Theme colors reset to default.");
                  } catch (requestError) {
                    setError(
                      requestError instanceof Error ? requestError.message : "Unable to reset theme",
                    );
                  } finally {
                    setSaving("");
                  }
                }}
              >
                Reset Theme
              </button>
            </div>

            {/* Live Theme Preview */}
            <div className="mt-8 pt-6 border-t border-[#E5E5E0]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                  Theme Preview ({previewMode.toUpperCase()})
                </span>
                <div className="flex gap-1.5 bg-[#F5F5F2] p-1 rounded-lg border border-[#E5E5E0]">
                  {(["desktop", "mobile"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPreviewMode(mode)}
                      className={`px-3 py-1 text-[10px] font-black uppercase rounded transition-all cursor-pointer ${
                        previewMode === mode
                          ? "bg-[#111111] text-[#FFD000] shadow-xs"
                          : "text-[#777777] hover:text-[#111111]"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className={`overflow-hidden rounded-xl border border-[#E5E5E0] ${previewMode === "mobile" ? "max-w-sm mx-auto shadow-md" : "w-full"}`}
                style={{
                  backgroundColor: theme.backgroundColor,
                  color: theme.primaryTextColor,
                }}
              >
                <div
                  className="flex items-center justify-between px-5 py-3 border-b"
                  style={{ backgroundColor: theme.headerBackgroundColor, borderColor: `${theme.primaryTextColor}20` }}
                >
                  <strong className="text-sm font-black uppercase">{settings.storeName}</strong>
                  <span className="text-[10px] font-bold tracking-widest opacity-80">STREETWEAR</span>
                </div>
                <div className="p-6 md:p-8" style={{ backgroundColor: theme.secondaryBackground }}>
                  <p className="text-xs uppercase font-bold opacity-70">Editorial Preview</p>
                  <h4 className="my-2 text-2xl font-black uppercase">Wear Your Attitude</h4>
                  <div className="mt-4 flex items-center gap-3">
                    <span
                      className="px-4 py-2 rounded text-xs font-black uppercase tracking-wider"
                      style={{
                        backgroundColor: theme.buttonBackgroundColor,
                        color: theme.buttonTextColor,
                      }}
                    >
                      Shop Now
                    </span>
                    <span
                      className="px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider"
                      style={{ backgroundColor: theme.accentColor, color: "#111111" }}
                    >
                      New Season
                    </span>
                  </div>
                </div>
                <div
                  className="px-5 py-3 text-xs opacity-75 font-medium"
                  style={{ backgroundColor: theme.footerBackgroundColor, color: theme.buttonTextColor }}
                >
                  © 2026 {settings.storeName}. Gonawala Edition.
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 5: HOMEPAGE HERO SECTION */}
          <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-lg bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="w-6 h-[2px] bg-[#FFD000] mb-1" />
                <h3 className="text-lg font-black uppercase text-[#111111] tracking-tight">
                  Homepage Hero Banner
                </h3>
              </div>
            </div>

            <div className="mb-5 flex items-center gap-6 p-4 bg-[#F5F5F2] rounded-lg border border-[#E5E5E0]">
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
                    updateHero("textAlignment", event.target.value as HomepageHero["textAlignment"])
                  }
                  className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded-lg px-3.5 py-2.5 text-xs text-[#111111] font-medium focus:border-[#111111] focus:bg-white focus:outline-none transition-all cursor-pointer"
                >
                  {["left", "center", "right"].map((item) => (
                    <option key={item} value={item}>{item.toUpperCase()}</option>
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
                  className={`w-full object-cover ${previewMode === "mobile" ? "aspect-[9/16] max-w-sm mx-auto" : "aspect-[16/7]"}`}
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
          </section>

          {/* SECTION 6: ANNOUNCEMENT BAR */}
          <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-lg bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                <Megaphone className="w-5 h-5" />
              </div>
              <div>
                <div className="w-6 h-[2px] bg-[#FFD000] mb-1" />
                <h3 className="text-lg font-black uppercase text-[#111111] tracking-tight">
                  Top Announcement Bar
                </h3>
              </div>
            </div>

            <div className="mb-5 p-4 bg-[#F5F5F2] rounded-lg border border-[#E5E5E0]">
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

            <SaveButton
              busy={saving === "Announcement"}
              onClick={() =>
                void save("Announcement", "/api/admin/settings/announcement", {
                  enabled: announcement.enabled,
                  text: announcement.text,
                  ctaText: announcement.ctaText,
                  ctaUrl: announcement.ctaUrl,
                  startAt: announcement.startAt ? new Date(announcement.startAt).toISOString() : null,
                  endAt: announcement.endAt ? new Date(announcement.endAt).toISOString() : null,
                  background: announcement.background,
                  textColor: announcement.textColor,
                })
              }
            >
              Save Announcement Bar
            </SaveButton>
          </section>

          {/* SECTION 7: PROMOTIONAL CAMPAIGNS */}
          <section className="bg-white rounded-xl border border-[#E5E5E0] p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-lg bg-[#FFD000] text-[#111111] flex items-center justify-center shrink-0">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <div className="w-6 h-[2px] bg-[#FFD000] mb-1" />
                <h3 className="text-lg font-black uppercase text-[#111111] tracking-tight">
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
                      <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase mr-2 ${
                        banner.status === "PUBLISHED" ? "bg-emerald-100 text-emerald-800" : "bg-neutral-200 text-neutral-800"
                      }`}>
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
                  onChange={(value) => setBannerForm((form) => ({ ...form, campaignName: value }))}
                />
                <TextField
                  label="Main Heading"
                  value={bannerForm.heading}
                  onChange={(value) => setBannerForm((form) => ({ ...form, heading: value }))}
                />
                <TextField
                  label="Description / Copy"
                  value={bannerForm.description}
                  onChange={(value) => setBannerForm((form) => ({ ...form, description: value }))}
                />
                <TextField
                  label="Discount / Promo Badge Label"
                  value={bannerForm.discountLabel}
                  onChange={(value) => setBannerForm((form) => ({ ...form, discountLabel: value }))}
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
                  label="Destination Link (e.g. /the-edit or /collections/men)"
                  value={bannerForm.destinationUrl}
                  onChange={(value) => setBannerForm((form) => ({ ...form, destinationUrl: value }))}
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
                  onChange={(value) => setBannerForm((form) => ({ ...form, displayOrder: value }))}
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
              {(bannerForm.heading || bannerForm.desktopImageUrl || bannerForm.mobileImageUrl) && (
                <div className="relative mt-6 rounded-xl overflow-hidden bg-[#111111] text-white border border-[#E5E5E0]">
                  {(bannerForm.desktopImageUrl || bannerForm.mobileImageUrl) && (
                    <picture>
                      {bannerForm.mobileImageUrl && (
                        <source media="(max-width: 767px)" srcSet={bannerForm.mobileImageUrl} />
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
                    <p className="mt-2 text-xs text-white/80 max-w-lg">{bannerForm.description}</p>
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
                    className="mt-5 border border-[#E5E5E0] bg-[#F5F5F2] text-[#111111] px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#111111] hover:text-white transition-all cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

const themeColorFields: Array<[keyof StorefrontTheme, string]> = [
  ["primaryColor", "Primary Brand"],
  ["secondaryColor", "Secondary Brand"],
  ["accentColor", "Accent"],
  ["backgroundColor", "Main Background"],
  ["secondaryBackground", "Secondary Background"],
  ["primaryTextColor", "Primary Text"],
  ["secondaryTextColor", "Secondary Text"],
  ["headerBackgroundColor", "Header Background"],
  ["footerBackgroundColor", "Footer Background"],
  ["buttonBackgroundColor", "Button Background"],
  ["buttonTextColor", "Button Text"],
  ["linkColor", "Link Accent"],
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
    <div>
      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#777777] mb-1.5">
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
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#777777] mb-1.5">
        {label}
      </label>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded-lg px-3.5 py-2.5 text-xs text-[#111111] font-medium focus:border-[#111111] focus:bg-white focus:outline-none transition-all leading-relaxed"
      />
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#777777] mb-1.5">
        {label}
      </label>
      <input
        type="number"
        min="0"
        step="any"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded-lg px-3.5 py-2.5 text-xs text-[#111111] font-medium focus:border-[#111111] focus:bg-white focus:outline-none transition-all"
      />
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="bg-[#F5F5F2] border border-[#E5E5E0] rounded-lg p-3">
      <label className="block text-[10px] font-black uppercase tracking-wider text-[#777777] mb-2">
        {label}
      </label>
      <div className="flex items-center gap-2.5">
        <input
          type="color"
          value={/^#[\da-f]{6}$/i.test(value) ? value : "#000000"}
          onChange={(event) => onChange(event.target.value)}
          className="h-8 w-9 rounded border border-[#E5E5E0] cursor-pointer bg-transparent"
        />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full bg-white border border-[#E5E5E0] rounded px-2.5 py-1 text-xs font-mono font-bold text-[#111111] focus:outline-none focus:border-[#111111]"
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
      className="mt-6 bg-[#FFD000] text-[#111111] px-6 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider hover:bg-[#111111] hover:text-white transition-all shadow-xs disabled:opacity-50 cursor-pointer"
    >
      {busy ? "Saving..." : children}
    </button>
  );
}
