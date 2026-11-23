import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ChangeEvent } from "react";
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

export const Route = createFileRoute("/adminSettings")({
  head: () => ({ meta: [{ title: "Store Settings — Brand Zone Admin" }] }),
  component: AdminSettingsPage,
});

function AdminSettingsPage() {
  const { user, loading: authLoading } = useAuth();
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

  if (authLoading || loading)
    return (
      <div className="min-h-screen bg-[#f4f1e8] p-10 text-sm uppercase tracking-widest text-[#6b7c70]">
        Loading store settings...
      </div>
    );
  if (!user || user.role !== "ADMIN") return null;
  if (!settings || !theme || !hero || !announcement) {
    return (
      <main className="min-h-screen bg-[#f4f1e8] px-4 py-8 text-[#163b32] md:px-10">
        <div className="mx-auto max-w-6xl">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#d6d1c3] pb-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#6b7c70]">
                Admin / Store
              </p>
              <h1 className="mt-2 text-3xl font-black uppercase">Store Settings</h1>
            </div>
            <a
              href="/admin"
              className="border border-[#163b32] px-4 py-2 text-xs font-bold uppercase tracking-widest"
            >
              Back to dashboard
            </a>
          </header>
          <p role="alert" className="border border-red-300 bg-red-50 p-4 text-sm text-red-800">
            {error || "Store settings could not be loaded."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f1e8] px-4 py-8 text-[#163b32] md:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#d6d1c3] pb-6">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#6b7c70]">
              Admin / Store
            </p>
            <h1 className="mt-2 text-3xl font-black uppercase">Store Settings</h1>
          </div>
          <a
            href="/admin"
            className="border border-[#163b32] px-4 py-2 text-xs font-bold uppercase tracking-widest"
          >
            Back to dashboard
          </a>
        </header>
        {error && (
          <p role="alert" className="mb-5 border border-red-300 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </p>
        )}
        {notice && (
          <p
            role="status"
            className="mb-5 border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900"
          >
            {notice}
          </p>
        )}

        <section className="mb-6 border border-[#d6d1c3] bg-[#eeeadf] p-5 md:p-7">
          <h2 className="mb-5 text-xl font-black uppercase">General Store Settings</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              label="Store name"
              value={settings.storeName}
              onChange={(value) => updateSettings("storeName", value)}
            />
            <TextField
              label="Currency (ISO code)"
              value={settings.currency}
              onChange={(value) => updateSettings("currency", value.toUpperCase())}
            />
            <TextField
              label="Contact email"
              value={settings.email}
              onChange={(value) => updateSettings("email", value)}
            />
            <TextField
              label="Telephone"
              value={settings.phone}
              onChange={(value) => updateSettings("phone", value)}
            />
            <TextField
              label="Business address"
              value={settings.address}
              onChange={(value) => updateSettings("address", value)}
            />
            <TextField
              label="Timezone"
              value={settings.timezone}
              onChange={(value) => updateSettings("timezone", value)}
            />
            <TextField
              label="Logo URL (optional)"
              value={settings.logoUrl}
              onChange={(value) => updateSettings("logoUrl", value)}
            />
            <CloudinaryImageUpload
              label="Upload logo"
              folder="branding"
              value={{ url: settings.logoUrl, publicId: settings.logoPublicId || "" }}
              onChange={(image: UploadedImage) => {
                updateSettings("logoUrl", image.url);
                updateSettings("logoPublicId", image.publicId);
              }}
            />
            <TextField
              label="Favicon URL (optional)"
              value={settings.faviconUrl}
              onChange={(value) => updateSettings("faviconUrl", value)}
            />
            <CloudinaryImageUpload
              label="Upload favicon"
              folder="branding"
              value={{ url: settings.faviconUrl, publicId: settings.faviconPublicId || "" }}
              onChange={(image: UploadedImage) => {
                updateSettings("faviconUrl", image.url);
                updateSettings("faviconPublicId", image.publicId);
              }}
            />
            <TextField
              label="Instagram URL"
              value={settings.instagramUrl}
              onChange={(value) => updateSettings("instagramUrl", value)}
            />
            <TextField
              label="Facebook URL"
              value={settings.facebookUrl}
              onChange={(value) => updateSettings("facebookUrl", value)}
            />
            <TextArea
              label="Store description"
              value={settings.description}
              onChange={(value) => updateSettings("description", value)}
            />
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
            Save general settings
          </SaveButton>
        </section>

        <section className="mb-6 border border-[#d6d1c3] bg-[#eeeadf] p-5 md:p-7">
          <h2 className="mb-5 text-xl font-black uppercase">Store Configuration</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <NumberField
              label="Standard delivery fee"
              value={settings.deliveryFee}
              onChange={(value) => updateSettings("deliveryFee", value)}
            />
            <NumberField
              label="Free delivery threshold"
              value={settings.freeDeliveryThreshold}
              onChange={(value) => updateSettings("freeDeliveryThreshold", value)}
            />
            <NumberField
              label="Minimum order value"
              value={settings.minimumOrderValue}
              onChange={(value) => updateSettings("minimumOrderValue", value)}
            />
            <NumberField
              label="Low stock threshold"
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
            Save store configuration
          </SaveButton>
        </section>

        <section className="mb-6 border border-[#d6d1c3] bg-[#eeeadf] p-5 md:p-7">
          <h2 className="mb-5 text-xl font-black uppercase">Policies and Information</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <TextArea
              label="Return policy"
              value={settings.returnPolicy}
              onChange={(value) => updateSettings("returnPolicy", value)}
            />
            <TextArea
              label="Refund policy"
              value={settings.refundPolicy}
              onChange={(value) => updateSettings("refundPolicy", value)}
            />
            <TextArea
              label="Shipping information"
              value={settings.shippingInformation}
              onChange={(value) => updateSettings("shippingInformation", value)}
            />
            <TextArea
              label="Terms and conditions"
              value={settings.termsAndConditions}
              onChange={(value) => updateSettings("termsAndConditions", value)}
            />
            <TextArea
              label="Privacy policy"
              value={settings.privacyPolicy}
              onChange={(value) => updateSettings("privacyPolicy", value)}
            />
            <TextArea
              label="Customer support information"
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
            Save policies
          </SaveButton>
        </section>

        <section className="mb-6 border border-[#d6d1c3] bg-[#eeeadf] p-5 md:p-7">
          <h2 className="mb-2 text-xl font-black uppercase">Website Appearance</h2>
          <p className="mb-5 text-sm text-[#6b7c70]">
            HEX colors are validated and checked for readable text contrast.
          </p>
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
          <div className="mt-5 flex flex-wrap gap-3">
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
              Publish theme
            </SaveButton>
            <button
              type="button"
              className="border border-[#163b32] px-4 py-2 text-xs font-bold uppercase tracking-widest"
              onClick={async () => {
                setSaving("Theme");
                try {
                  const response = await api.post<{ theme: StorefrontTheme }>(
                    "/api/admin/settings/theme/reset",
                  );
                  setTheme(response.theme);
                  const refreshed = await refreshStorefront();
                  if (!refreshed) setError("Theme reset succeeded, but storefront refresh failed.");
                  setNotice("Theme reset to default.");
                } catch (requestError) {
                  setError(
                    requestError instanceof Error ? requestError.message : "Unable to reset theme",
                  );
                } finally {
                  setSaving("");
                }
              }}
            >
              Reset theme
            </button>
          </div>
          <div
            className={`mt-6 overflow-hidden border border-[#d6d1c3] bg-background ${previewMode === "mobile" ? "max-w-sm" : "w-full"}`}
            style={{
              backgroundColor: theme.backgroundColor,
              color: theme.primaryTextColor,
            }}
          >
            <div
              className="flex items-center justify-between p-4"
              style={{ backgroundColor: theme.headerBackgroundColor }}
            >
              <strong>{settings.storeName}</strong>
              <span>MEN / WOMEN / KIDS</span>
            </div>
            <div className="p-8" style={{ backgroundColor: theme.secondaryBackground }}>
              <p style={{ color: theme.secondaryTextColor }}>Live {previewMode} preview</p>
              <h3 className="my-3 text-2xl font-black">Brand Zone</h3>
              <a href="/" style={{ color: theme.linkColor }}>
                Shop the collection
              </a>
              <span
                className="ml-4 inline-block px-4 py-2"
                style={{
                  backgroundColor: theme.buttonBackgroundColor,
                  color: theme.buttonTextColor,
                }}
              >
                Shop now
              </span>
              <span
                className="ml-3 inline-block px-3 py-1"
                style={{ backgroundColor: theme.accentColor }}
              >
                Accent
              </span>
            </div>
            <div
              className="p-3"
              style={{ backgroundColor: theme.footerBackgroundColor, color: theme.buttonTextColor }}
            >
              Footer preview
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            {(["desktop", "mobile"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={previewMode === mode}
                onClick={() => setPreviewMode(mode)}
                className={`border px-3 py-1 text-xs uppercase ${previewMode === mode ? "bg-[#163b32] text-white" : ""}`}
              >
                {mode}
              </button>
            ))}
          </div>
        </section>

        <section className="mb-6 border border-[#d6d1c3] bg-[#eeeadf] p-5 md:p-7">
          <h2 className="mb-2 text-xl font-black uppercase">Homepage Hero</h2>
          <p className="mb-5 text-sm text-[#6b7c70]">
            Upload or replace homepage hero images. Cloudinary stores and delivers the images.
          </p>
          <div className="mb-4 flex gap-5">
            <CheckField
              label="Enabled"
              checked={hero.enabled}
              onChange={(value) => updateHero("enabled", value)}
            />
            <CheckField
              label="Published"
              checked={hero.published}
              onChange={(value) => updateHero("published", value)}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <CloudinaryImageUpload
              label="Desktop hero image"
              folder="hero"
              value={{ url: hero.desktopImageUrl, publicId: hero.desktopImagePublicId || "" }}
              onChange={(image: UploadedImage) => {
                updateHero("desktopImageUrl", image.url);
                updateHero("desktopImagePublicId", image.publicId);
              }}
            />
            <CloudinaryImageUpload
              label="Mobile hero image"
              folder="hero"
              value={{ url: hero.mobileImageUrl, publicId: hero.mobileImagePublicId || "" }}
              onChange={(image: UploadedImage) => {
                updateHero("mobileImageUrl", image.url);
                updateHero("mobileImagePublicId", image.publicId);
              }}
            />
            <TextField
              label="Heading"
              value={hero.heading}
              onChange={(value) => updateHero("heading", value)}
            />
            <TextField
              label="Subtitle"
              value={hero.subtitle}
              onChange={(value) => updateHero("subtitle", value)}
            />
            <TextField
              label="CTA text"
              value={hero.ctaText}
              onChange={(value) => updateHero("ctaText", value)}
            />
            <TextField
              label="CTA destination"
              value={hero.ctaUrl}
              onChange={(value) => updateHero("ctaUrl", value)}
            />
            <label className="grid gap-1 text-xs font-bold uppercase tracking-widest">
              Text alignment
              <select
                value={hero.textAlignment}
                onChange={(event) =>
                  updateHero("textAlignment", event.target.value as HomepageHero["textAlignment"])
                }
                className="border border-[#d6d1c3] bg-white px-3 py-2 text-sm normal-case"
              >
                {["left", "center", "right"].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <TextField
              label="Image position (CSS object-position)"
              value={hero.imagePosition}
              onChange={(value) => updateHero("imagePosition", value)}
            />
            <NumberField
              label="Overlay opacity (0 to 1)"
              value={hero.overlayOpacity}
              onChange={(value) => updateHero("overlayOpacity", value)}
            />
          </div>
          {(hero.desktopImageUrl || hero.mobileImageUrl) && (
            <div
              className={`mt-5 overflow-hidden bg-[#163b32] ${previewMode === "mobile" ? "max-w-sm" : ""}`}
            >
              <img
                src={
                  previewMode === "mobile"
                    ? hero.mobileImageUrl || hero.desktopImageUrl
                    : hero.desktopImageUrl || hero.mobileImageUrl
                }
                alt="Hero preview"
                className={`w-full object-cover ${previewMode === "mobile" ? "aspect-[9/16]" : "aspect-[16/7]"}`}
                style={{ objectPosition: hero.imagePosition, opacity: 1 - hero.overlayOpacity }}
              />
              <div className="p-4 text-white" style={{ textAlign: hero.textAlignment }}>
                <strong>{hero.heading}</strong>
                <p>{hero.subtitle}</p>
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
            Save and publish hero
          </SaveButton>
        </section>

        <section className="mb-6 border border-[#d6d1c3] bg-[#eeeadf] p-5 md:p-7">
          <h2 className="mb-5 text-xl font-black uppercase">Announcement Bar</h2>
          <CheckField
            label="Enabled"
            checked={announcement.enabled}
            onChange={(value) => updateAnnouncement("enabled", value)}
          />
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <TextField
              label="Announcement text"
              value={announcement.text}
              onChange={(value) => updateAnnouncement("text", value)}
            />
            <TextField
              label="CTA text"
              value={announcement.ctaText}
              onChange={(value) => updateAnnouncement("ctaText", value)}
            />
            <TextField
              label="CTA destination"
              value={announcement.ctaUrl}
              onChange={(value) => updateAnnouncement("ctaUrl", value)}
            />
            <TextField
              label="Start time"
              type="datetime-local"
              value={announcement.startAt}
              onChange={(value) => updateAnnouncement("startAt", value)}
            />
            <TextField
              label="End time"
              type="datetime-local"
              value={announcement.endAt}
              onChange={(value) => updateAnnouncement("endAt", value)}
            />
            <ColorField
              label="Background"
              value={announcement.background}
              onChange={(value) => updateAnnouncement("background", value)}
            />
            <ColorField
              label="Text color"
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
            Save announcement
          </SaveButton>
        </section>

        <section className="mb-6 border border-[#d6d1c3] bg-[#eeeadf] p-5 md:p-7">
          <h2 className="mb-2 text-xl font-black uppercase">Promotional Campaigns</h2>
          <p className="mb-5 text-sm text-[#6b7c70]">
            Campaigns publish only during their scheduled server-time window.
          </p>
          <div className="mb-6 space-y-3">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="flex flex-wrap items-center justify-between gap-3 border border-[#d6d1c3] bg-white p-3"
              >
                <div>
                  <strong>{banner.campaignName}</strong>
                  <p className="text-xs uppercase">
                    {banner.status} · order {banner.displayOrder}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => editBanner(banner)}
                    className="border px-3 py-1 text-xs uppercase"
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
                    className="border px-3 py-1 text-xs uppercase"
                  >
                    {banner.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteBanner(banner.id)}
                    className="border border-red-300 px-3 py-1 text-xs uppercase text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
            {!banners.length && <p className="text-sm text-[#6b7c70]">No campaigns created yet.</p>}
          </div>
          <h3 className="mb-4 text-sm font-bold uppercase">
            {bannerForm.id ? "Edit campaign" : "Create campaign"}
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              label="Campaign name"
              value={bannerForm.campaignName}
              onChange={(value) => setBannerForm((form) => ({ ...form, campaignName: value }))}
            />
            <TextField
              label="Heading"
              value={bannerForm.heading}
              onChange={(value) => setBannerForm((form) => ({ ...form, heading: value }))}
            />
            <TextField
              label="Description"
              value={bannerForm.description}
              onChange={(value) => setBannerForm((form) => ({ ...form, description: value }))}
            />
            <TextField
              label="Discount label"
              value={bannerForm.discountLabel}
              onChange={(value) => setBannerForm((form) => ({ ...form, discountLabel: value }))}
            />
            <CloudinaryImageUpload
              label="Desktop campaign image"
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
              label="Mobile campaign image"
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
              label="CTA text"
              value={bannerForm.ctaText}
              onChange={(value) => setBannerForm((form) => ({ ...form, ctaText: value }))}
            />
            <TextField
              label="Destination path or HTTPS URL"
              value={bannerForm.destinationUrl}
              onChange={(value) => setBannerForm((form) => ({ ...form, destinationUrl: value }))}
            />
            <TextField
              label="Starts at"
              type="datetime-local"
              value={bannerForm.startAt}
              onChange={(value) => setBannerForm((form) => ({ ...form, startAt: value }))}
            />
            <TextField
              label="Ends at"
              type="datetime-local"
              value={bannerForm.endAt}
              onChange={(value) => setBannerForm((form) => ({ ...form, endAt: value }))}
            />
            <NumberField
              label="Display order"
              value={bannerForm.displayOrder}
              onChange={(value) => setBannerForm((form) => ({ ...form, displayOrder: value }))}
            />
            <CheckField
              label="Active"
              checked={bannerForm.active}
              onChange={(value) => setBannerForm((form) => ({ ...form, active: value }))}
            />
            <label className="grid gap-1 text-xs font-bold uppercase tracking-widest">
              Status
              <select
                value={bannerForm.status}
                onChange={(event) =>
                  setBannerForm((form) => ({
                    ...form,
                    status: event.target.value as BannerForm["status"],
                  }))
                }
                className="border border-[#d6d1c3] bg-white px-3 py-2 text-sm normal-case"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </label>
          </div>
          {(bannerForm.heading || bannerForm.desktopImageUrl || bannerForm.mobileImageUrl) && (
            <div className="relative mt-5 min-h-44 overflow-hidden bg-[#163b32] text-white">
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
              <div className="relative p-6">
                {bannerForm.discountLabel && (
                  <p className="text-xs font-bold uppercase tracking-widest">
                    {bannerForm.discountLabel}
                  </p>
                )}
                <strong className="mt-2 block text-2xl uppercase">
                  {bannerForm.heading || "Campaign heading"}
                </strong>
                <p className="mt-2 text-sm">{bannerForm.description}</p>
                {bannerForm.ctaText && (
                  <span className="mt-4 inline-block border border-current px-4 py-2 text-xs uppercase">
                    {bannerForm.ctaText}
                  </span>
                )}
              </div>
            </div>
          )}
          <div className="mt-5 flex gap-3">
            <SaveButton busy={saving === "Campaign"} onClick={() => void saveBanner()}>
              {bannerForm.id ? "Save campaign" : "Create campaign"}
            </SaveButton>
            {bannerForm.id && (
              <button
                type="button"
                onClick={() => setBannerForm(emptyBanner)}
                className="border px-4 py-2 text-xs font-bold uppercase"
              >
                Cancel edit
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

const themeColorFields: Array<[keyof StorefrontTheme, string]> = [
  ["primaryColor", "Primary brand"],
  ["secondaryColor", "Secondary brand"],
  ["accentColor", "Accent"],
  ["backgroundColor", "Main background"],
  ["secondaryBackground", "Secondary background"],
  ["primaryTextColor", "Primary text"],
  ["secondaryTextColor", "Secondary text"],
  ["headerBackgroundColor", "Header background"],
  ["footerBackgroundColor", "Footer background"],
  ["buttonBackgroundColor", "Button background"],
  ["buttonTextColor", "Button text"],
  ["linkColor", "Link"],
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
    <label className="grid gap-1 text-xs font-bold uppercase tracking-widest">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 border border-[#d6d1c3] bg-white px-3 py-2 text-sm font-normal normal-case"
      />
    </label>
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
    <label className="grid gap-1 text-xs font-bold uppercase tracking-widest">
      {label}
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="min-w-0 border border-[#d6d1c3] bg-white px-3 py-2 text-sm font-normal normal-case"
      />
    </label>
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
    <label className="grid gap-1 text-xs font-bold uppercase tracking-widest">
      {label}
      <input
        type="number"
        min="0"
        step="any"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="min-w-0 border border-[#d6d1c3] bg-white px-3 py-2 text-sm font-normal normal-case"
      />
    </label>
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
    <label className="flex items-center justify-between gap-3 border border-[#d6d1c3] bg-white p-3 text-xs font-bold uppercase tracking-widest">
      {label}
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={/^#[\da-f]{6}$/i.test(value) ? value : "#000000"}
          onChange={(event) => onChange(event.target.value)}
          className="h-8 w-10 cursor-pointer"
        />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-24 border px-2 py-1 font-mono normal-case"
        />
      </div>
    </label>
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
    <label className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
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
      className="mt-5 border border-[#163b32] bg-[#163b32] px-4 py-2 text-xs font-bold uppercase tracking-widest text-white disabled:opacity-50"
    >
      {busy ? "Saving..." : children}
    </button>
  );
}
