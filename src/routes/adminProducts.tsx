import { BrandLogo } from "@/components/brand-logo";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/store";
import {
  LayoutGrid,
  Package,
  Boxes,
  ShoppingBag,
  Users,
  Percent,
  BarChart3,
  Settings,
  Store,
  LogOut,
  Search,
  Plus,
  ChevronRight,
  Trash2,
  X,
  DollarSign,
  TrendingUp,
  Box,
  CheckCircle2,
  Filter,
  MapPin,
  Eye,
  Pencil,
  FolderTree,
  ImagePlus,
} from "lucide-react";
import { CloudinaryImageUpload, type UploadedImage } from "@/components/admin-image-upload";
import { deleteCloudinaryImages, uploadCloudinaryImage } from "@/lib/cloudinary";
import {
  STANDARD_COLORS,
  STANDARD_SIZES,
  normalizeStandardColor,
  normalizeStandardSize,
} from "@/lib/variant-standards";

export const Route = createFileRoute("/adminProducts")({
  head: () => ({ meta: [{ title: "Admin Products — Brand Zone" }] }),
  component: App,
});

// Type Definitions
type TabType =
  | "dashboard"
  | "products"
  | "categories"
  | "inventory"
  | "orders"
  | "customers"
  | "promotions"
  | "analytics";

interface Product {
  id: string;
  name: string;
  slug?: string;
  meta?: string;
  description?: string;
  categoryId?: string;
  category: string;
  categorySlug?: string;
  gender: "men" | "women" | "kids";
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  sku: string;
  lowStockThreshold: number;
  active: boolean;
  isNew?: boolean;
  rating?: number;
  reviewCount?: number;
  sizes: string[];
  colors: string[];
  variants: ProductVariant[];
  img?: string;
  images?: Array<{ url: string; key: string; sortOrder?: number }>;
  sizeGuideImageUrl?: string;
  sizeGuideImagePublicId?: string;
  sizeGuide?: Array<{ size: string; chest: string; waist: string; hip: string }>;
}

interface ProductVariant {
  id?: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
  lowStockThreshold: number;
  active?: boolean;
  imageUrl?: string;
  imagePublicId?: string;
}

interface AdminProductVariant {
  id: string;
  size: string;
  color: string;
  sku: string;
  stock: number;
  lowStockThreshold: number;
  active: boolean;
  imageUrl?: string;
  imagePublicId?: string;
}

interface AdminProductImage {
  url: string;
  key: string;
  sortOrder?: number;
}

interface AdminProductData {
  id: string;
  slug?: string;
  name?: string;
  meta?: string;
  description?: string;
  categorySlug?: string;
  categoryId?: string | null;
  category?: { slug?: string; name?: string } | null;
  gender?: string;
  price?: number | string;
  compareAtPrice?: number | string | null;
  stock?: number | string;
  sku?: string;
  lowStockThreshold?: number | string;
  active?: boolean;
  isNew?: boolean;
  rating?: number | string;
  reviewCount?: number | string;
  sizes?: string[];
  colors?: string[];
  variants?: AdminProductVariant[];
  img?: string;
  images?: AdminProductImage[];
  sizeGuideImageUrl?: string;
  sizeGuideImagePublicId?: string;
  sizeGuide?: Array<{ size: string; chest: string; waist: string; hip: string }>;
}

interface Order {
  id: string;
  customer: string;
  date: string;
  items: string;
  total: number;
  payment: string;
  status: string;
  address: string;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  location: string;
  ordersCount: number;
  spent: number;
  lastOrder: string;
}

interface Coupon {
  id: string;
  code: string;
  discount: string;
  limit: string;
  active: boolean;
  redeemed: number;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: string | null;
  imagePublicId?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  parentId: string | null;
  parent?: { id: string; name: string; slug: string } | null;
  active: boolean;
  displayOrder: number;
  _count?: { products: number; children: number };
}

type Gender = "men" | "women" | "kids";

export default function App() {
  const { user, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [globalSearch, setGlobalSearch] = useState("");

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const [overview, setOverview] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);

  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [newProductGender, setNewProductGender] = useState<Gender>("men");
  const [newProductCategoryId, setNewProductCategoryId] = useState("");
  const [isAddCouponOpen, setIsAddCouponOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryImage, setCategoryImage] = useState<UploadedImage>({ url: "", publicId: "" });
  const [categoryGender, setCategoryGender] = useState<Gender>("men");
  const [categoryParentId, setCategoryParentId] = useState("");
  const [categoryPathIds, setCategoryPathIds] = useState<string[]>([]);
  const [imageManagerProduct, setImageManagerProduct] = useState<Product | null>(null);
  const [productImageDrafts, setProductImageDrafts] = useState<
    Array<{ url: string; key: string; isNew?: boolean }>
  >([]);
  const [variantManagerProduct, setVariantManagerProduct] = useState<Product | null>(null);
  const [variantDrafts, setVariantDrafts] = useState<ProductVariant[]>([]);
  const [sizeGuideImage, setSizeGuideImage] = useState<UploadedImage>({ url: "", publicId: "" });
  const [sizeGuideRows, setSizeGuideRows] = useState<Array<{ size: string; chest: string; waist: string; hip: string }>>([]);
  const [variantSizeDraft, setVariantSizeDraft] = useState("");
  const [variantColorDraft, setVariantColorDraft] = useState("");
  const [originalProductImageIds, setOriginalProductImageIds] = useState<string[]>([]);
  const [newProductImageIds, setNewProductImageIds] = useState<string[]>([]);
  const [imageUploadProgress, setImageUploadProgress] = useState<number | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [productCatFilter, setProductCatFilter] = useState("ALL");
  const [productGenderFilter, setProductGenderFilter] = useState<Gender | "ALL">("ALL");
  const [productSortFilter, setProductSortFilter] = useState("name");
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [inventorySearch, setInventorySearch] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");

  const productCategories = useMemo(
    () => {
      const categoriesById = new Map(categories.map((category) => [category.id, category]));

      const belongsToGender = (category: Category) => {
        const visited = new Set<string>();
        let current: Category | undefined = category;

        while (current && !visited.has(current.id)) {
          visited.add(current.id);
          if (!current.active) return false;
          if (current.slug === newProductGender) return true;
          current = current.parentId ? categoriesById.get(current.parentId) : undefined;
        }

        return false;
      };

      return categories.filter(
        (category) =>
          category.active &&
          belongsToGender(category),
      );
    },
    [categories, newProductGender],
  );

  const categoryDepartments = useMemo(
    () => categories.filter((category) => !category.parentId && ["men", "women", "kids"].includes(category.slug)),
    [categories],
  );

  const categoryParents = useMemo(() => {
    const selectedDepartment = categoryDepartments.find((department) => department.slug === categoryGender);
    if (!selectedDepartment) return [];

    const belongsToDepartment = (category: Category) => {
      let current: Category | undefined = category;
      const visited = new Set<string>();
      while (current && !visited.has(current.id)) {
        visited.add(current.id);
        if (!current.active) return false;
        if (current.id === selectedDepartment.id) return true;
        current = current.parentId ? categories.find((item) => item.id === current?.parentId) : undefined;
      }
      return false;
    };

    return categories.filter(
      (category) =>
        category.active &&
        category.id !== selectedDepartment.id &&
        category.parentId &&
        belongsToDepartment(category),
    );
  }, [categories, categoryDepartments, categoryGender]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3000);
  };

  const formatCategory = (value: unknown): string => {
    const raw = String(value ?? "Uncategorized");
    return raw
      .split(/[-_ ]+/)
      .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : ""))
      .join(" ");
  };

  const mapProduct = (p: AdminProductData): Product => ({
    id: String(p.id),
    name: String(p.name ?? ""),
    slug: String(p.slug ?? ""),
    meta: String(p.meta ?? ""),
    description: String(p.description ?? ""),
    category: formatCategory(p.categorySlug ?? p.category?.slug ?? p.category?.name),
    categoryId: p.categoryId ? String(p.categoryId) : undefined,
    gender: ["men", "women", "kids"].includes(String(p.gender).toLowerCase())
      ? (String(p.gender).toLowerCase() as Gender)
      : "men",
    price: Number(p.price ?? 0),
    compareAtPrice: p.compareAtPrice == null ? null : Number(p.compareAtPrice),
    stock: Number(p.stock ?? 0),
    // This backend uses Product.id as the store identifier/SKU.
    sku: String(p.sku ?? p.id ?? ""),
    lowStockThreshold: Number(p.lowStockThreshold ?? 5),
    active: Boolean(p.active ?? true),
    isNew: Boolean(p.isNew),
    rating: Number(p.rating ?? 0),
    reviewCount: Number(p.reviewCount ?? 0),
    sizes: Array.isArray(p.sizes) ? p.sizes.map(String) : [],
    colors: Array.isArray(p.colors) ? p.colors.map(String) : [],
    variants: Array.isArray(p.variants)
      ? p.variants.map((variant) => ({
          id: variant.id ? String(variant.id) : undefined,
          size: String(variant.size),
          color: String(variant.color),
          sku: String(variant.sku),
          stock: Number(variant.stock ?? 0),
          lowStockThreshold: Number(variant.lowStockThreshold ?? 5),
          active: Boolean(variant.active),
          imageUrl: variant.imageUrl ? String(variant.imageUrl) : undefined,
          imagePublicId: variant.imagePublicId ? String(variant.imagePublicId) : undefined,
        }))
      : [],
    img: String(p.img ?? ""),
    sizeGuideImageUrl: p.sizeGuideImageUrl ? String(p.sizeGuideImageUrl) : undefined,
    sizeGuideImagePublicId: p.sizeGuideImagePublicId ? String(p.sizeGuideImagePublicId) : undefined,
    sizeGuide: Array.isArray(p.sizeGuide) ? p.sizeGuide : undefined,
    images: Array.isArray(p.images)
      ? p.images.map((image) => ({
          url: String(image.url),
          key: String(image.key),
          sortOrder: image.sortOrder,
        }))
      : [],
  });

  const mapOrder = (o: any): Order => ({
    id: String(o.id),
    customer: String(o.user?.name ?? o.customerName ?? "Guest"),
    date: o.createdAt ? new Date(o.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "—",
    items: Array.isArray(o.items)
      ? o.items
          .map((item: any) => {
            const variant = [item.size, item.color].filter(Boolean).join(" / ");
            const sku = item.sku ? ` · SKU ${item.sku}` : "";
            return `${item.productName ?? item.product?.name ?? "Product"} × ${Number(item.quantity ?? 1)}${variant ? ` (${variant})` : ""}${sku}`;
          })
          .join(", ")
      : "—",
    total: Number(o.total ?? 0),
    payment: String(o.paymentMethod ?? o.payment ?? "—"),
    status: String(o.status ?? "PENDING").toUpperCase(),
    address:
      typeof o.shippingAddress === "string"
        ? o.shippingAddress
        : (o.shippingAddress?.address ?? o.address?.address ?? o.address ?? "—"),
  });

  const mapCustomer = (c: any): Customer => {
    const address = Array.isArray(c.addresses) ? c.addresses[0] : null;
    return {
      id: String(c.id),
      name: String(c.name ?? "Unknown customer"),
      email: String(c.email ?? "—"),
      location: String(
        address?.city ?? address?.town ?? address?.district ?? address?.address ?? "—",
      ),
      ordersCount: Number(c.totalOrders ?? c.orders?.length ?? 0),
      spent: Number(c.totalSpent ?? 0),
      lastOrder: c.lastOrder?.createdAt
        ? new Date(c.lastOrder.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })
        : "—",
    };
  };

  const mapCoupon = (c: any): Coupon => ({
    id: String(c.id),
    code: String(c.code ?? ""),
    discount:
      String(c.type).toUpperCase() === "PERCENTAGE"
        ? `${Number(c.value)}% OFF`
        : `LKR ${Number(c.value).toLocaleString()} OFF`,
    limit: c.usageLimit == null ? "No limit" : `${Number(c.usageLimit)} Uses`,
    active: Boolean(c.active),
    redeemed: Number(c.usageCount ?? c.redeemed ?? 0),
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "ADMIN") {
      void navigate({
        to: user ? "/" : "/login",
        search: user ? undefined : { redirect: "/adminProducts" },
      });
      return;
    }
    let cancelled = false;
    const load = async () => {
      setDataLoading(true);
      setProductsLoading(true);
      setDataError("");
      try {
        const [
          productResponse,
          orderResponse,
          customerResponse,
          couponResponse,
          categoryResponse,
          overviewResponse,
          analyticsResponse,
        ] = await Promise.all([
          api.get<{ products: any[] }>("/api/admin/products?page=1&pageSize=100"),
          api.get<{ orders: any[] }>("/api/admin/orders?page=1&pageSize=100"),
          api.get<{ customers: any[] }>("/api/admin/customers"),
          api.get<{ coupons: any[] }>("/api/admin/coupons"),
          api.get<{ categories: Category[] }>("/api/admin/categories"),
          api.get<any>("/api/admin/overview"),
          api.get<any>("/api/admin/analytics?days=30"),
        ]);
        if (cancelled) return;
        setProducts((productResponse.products ?? []).map(mapProduct));
        setOrders((orderResponse.orders ?? []).map(mapOrder));
        setCustomers((customerResponse.customers ?? []).map(mapCustomer));
        setCoupons((couponResponse.coupons ?? []).map(mapCoupon));
        setCategories(categoryResponse.categories ?? []);
        setOverview(overviewResponse);
        setAnalytics(analyticsResponse);
      } catch (error) {
        setImageUploadProgress(null);
        if (!cancelled)
          setDataError(error instanceof Error ? error.message : "Unable to load admin data.");
      } finally {
        if (!cancelled) {
          setDataLoading(false);
          setProductsLoading(false);
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, navigate, user]);

  const reloadCategories = async () => {
    const response = await api.get<{ categories: Category[] }>("/api/admin/categories");
    setCategories(response.categories ?? []);
  };

  const handleSaveCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const slug = String(formData.get("slug") ?? "")
      .trim()
      .toLowerCase();
    if (!name || !slug) {
      showToast("Category name and slug are required.");
      return;
    }
    try {
      const selectedParentId = String(formData.get("parentId") ?? "") || null;
      const departmentId = categoryDepartments.find(
        (department) => department.slug === categoryGender,
      )?.id;
      let parentId: string | null = null;
      if (editingCategory?.parentId) {
        parentId = categoryPathIds.at(-1) ?? selectedParentId ?? editingCategory.parentId;
      } else {
        parentId = categoryPathIds.at(-1) ?? selectedParentId ?? departmentId ?? null;
      }
      const body = {
        name,
        slug,
        description: String(formData.get("description") ?? ""),
        image: categoryImage.url || null,
        imagePublicId: categoryImage.publicId || null,
        parentId,
        displayOrder: Number(formData.get("displayOrder") ?? 0),
        seoTitle: String(formData.get("seoTitle") ?? "") || null,
        seoDescription: String(formData.get("seoDescription") ?? "") || null,
        active: editingCategory?.active ?? true,
        department: categoryGender,
      };
      if (editingCategory) {
        await api.put(`/api/admin/categories/${editingCategory.id}`, body);
      } else {
        await api.post("/api/admin/categories", body);
      }
      await reloadCategories();
      let cleanupFailed = false;
      if (
        editingCategory?.imagePublicId &&
        editingCategory.imagePublicId !== categoryImage.publicId
      ) {
        try {
          await deleteCloudinaryImages([editingCategory.imagePublicId]);
        } catch {
          cleanupFailed = true;
        }
      }
      setIsCategoryOpen(false);
      setEditingCategory(null);
      setCategoryImage({ url: "", publicId: "" });
      e.currentTarget.reset();
      showToast(
        cleanupFailed
          ? "Category saved, but the replaced image could not be deleted."
          : editingCategory
            ? "Category updated successfully"
            : "Category created successfully",
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to create category");
    }
  };

  const closeCategoryModal = async () => {
    const newId =
      categoryImage.publicId && categoryImage.publicId !== editingCategory?.imagePublicId
        ? categoryImage.publicId
        : "";
    try {
      await deleteCloudinaryImages([newId]);
    } catch {
      showToast("The unsaved category image could not be deleted from Cloudinary.");
    }
    setIsCategoryOpen(false);
    setEditingCategory(null);
    setCategoryImage({ url: "", publicId: "" });
  };

  const openProductImageManager = async (product: Product) => {
    try {
      const response = await api.get<{ product: Product }>(`/api/admin/products/${product.id}`);
      const images = response.product.images ?? [];
      setImageManagerProduct(response.product);
      setProductImageDrafts(images.map((image) => ({ ...image })));
      setOriginalProductImageIds(
        images.map((image) => image.key).filter((key) => key.startsWith("brandzone/products/")),
      );
      setNewProductImageIds([]);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to load product images");
    }
  };

  const uploadProductImages = async (files: FileList | null) => {
    if (!files) return;
    const uploads: Array<{ url: string; key: string; isNew: true }> = [];
    const selectedFiles = Array.from(files);
    setImageUploadProgress(0);
    try {
      for (const [index, file] of selectedFiles.entries()) {
        const uploaded = await uploadCloudinaryImage(file, "products", (progress) => {
          setImageUploadProgress(
            Math.round(((index + progress / 100) / selectedFiles.length) * 100),
          );
        });
        uploads.push({ url: uploaded.url, key: uploaded.publicId, isNew: true });
      }
      setProductImageDrafts((current) => [...current, ...uploads]);
      setNewProductImageIds((current) => [...current, ...uploads.map((image) => image.key)]);
    } catch (error) {
      await deleteCloudinaryImages(
        uploads.map((image) => image.key).filter((id) => id.startsWith("brandzone/products/")),
      ).catch(() => undefined);
      showToast(error instanceof Error ? error.message : "Unable to upload product images");
    } finally {
      setImageUploadProgress(null);
    }
  };

  const saveProductImages = async () => {
    if (!imageManagerProduct) return;
    try {
      const images = productImageDrafts.map(({ url, key }) => ({ url, key }));
      await api.put(`/api/admin/products/${imageManagerProduct.id}`, { images });
      const retained = new Set(images.map((image) => image.key));
      const removed = [
        ...originalProductImageIds,
        ...productImageDrafts.filter((image) => image.isNew).map((image) => image.key),
      ].filter((id) => !retained.has(id));
      setProducts((current) =>
        current.map((product) =>
          product.id === imageManagerProduct.id
            ? { ...product, images, img: images[0]?.url ?? "" }
            : product,
        ),
      );
      setImageManagerProduct(null);
      try {
        await deleteCloudinaryImages(removed);
        showToast("Product images saved");
      } catch {
        showToast("Product images saved, but one or more removed images could not be deleted.");
      }
      setNewProductImageIds([]);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to save product images");
    }
  };

  const closeProductImageManager = async () => {
    try {
      await deleteCloudinaryImages(newProductImageIds);
    } catch {
      showToast("An unsaved product image could not be deleted from Cloudinary.");
    }
    setImageManagerProduct(null);
    setNewProductImageIds([]);
  };

  const toggleCategory = async (category: Category) => {
    try {
      await api.put(`/api/admin/categories/${category.id}`, {
        active: !category.active,
      });
      await reloadCategories();
      showToast("Category status updated");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to update category");
    }
  };

  const updateProductCategory = async (product: Product, categoryId: string) => {
    try {
      const response = await api.put<{ product: AdminProductData }>(
        `/api/admin/products/${product.id}/category`,
        { categoryId },
      );
      const updated = mapProduct(response.product);
      setProducts((previous) => previous.map((item) => (item.id === updated.id ? updated : item)));
      showToast("Product category updated");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to update product category");
    }
  };

  const makeVariantSku = (productSku: string, size: string, color: string) => {
    const prefix = productSku
      .toUpperCase()
      .replace(/[^A-Z0-9._-]/g, "")
      .slice(0, 24);
    const safePrefix = prefix || "VARIANT";
    const sizeCode = size
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 8);
    const safeSizeCode = sizeCode || "SIZE";
    const colorCode = color
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 16);
    const safeColorCode = colorCode || "COLOR";
    return `${safePrefix}-${safeSizeCode}-${safeColorCode}`;
  };

  const openVariantManager = (product: Product) => {
    const drafts = product.variants.length
      ? product.variants.map((variant) => ({ ...variant }))
      : [];
    const uniqueSizes = Array.from(new Set(drafts.map((variant) => variant.size).filter(Boolean)));
    setSizeGuideImage({
      url: (product as Product & { sizeGuideImageUrl?: string }).sizeGuideImageUrl ?? "",
      publicId: (product as Product & { sizeGuideImagePublicId?: string }).sizeGuideImagePublicId ?? "",
    });
    setSizeGuideRows(
      product.sizeGuide?.length
        ? product.sizeGuide
        : uniqueSizes.map((size) => ({ size, chest: "", waist: "", hip: "" })),
    );
    setVariantDrafts(drafts);
    setVariantSizeDraft("");
    setVariantColorDraft("");
    setVariantManagerProduct(product);
  };

  const saveProductVariants = async () => {
    if (!variantManagerProduct) return;
    const activeVariants = variantDrafts.filter((variant) => variant.active);
    if (!activeVariants.length) {
      showToast("Keep at least one size and colour variant active.");
      return;
    }
    try {
      const response = await api.put<{ product: AdminProductData }>(
        `/api/admin/products/${encodeURIComponent(variantManagerProduct.id)}/variants`,
        {
          variants: activeVariants,
          sizeGuideImageUrl: sizeGuideImage.url || null,
          sizeGuideImagePublicId: sizeGuideImage.publicId || null,
          sizeGuide: sizeGuideRows,
        },
      );
      const updated = mapProduct(response.product);
      setProducts((previous) =>
        previous.map((product) => (product.id === updated.id ? updated : product)),
      );
      setVariantManagerProduct(null);
      showToast("Variant SKUs and inventory saved");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to save variant inventory");
    }
  };

  const metrics = overview?.metrics ?? {};
  const kpis = {
    revenueToday: Number(metrics.revenueToday ?? 0),
    revenueThisMonth: Number(metrics.revenueMonth ?? 0),
    ordersToday: Number(metrics.ordersToday ?? 0),
    pendingOrders: Number(metrics.pendingOrders ?? 0),
    customersCount: Number(metrics.customers ?? customers.length),
    productsCount: Number(metrics.products ?? products.length),
    lowStockCount: Number(
      metrics.lowStockProducts ?? products.filter((p) => p.stock <= p.lowStockThreshold).length,
    ),
    activeCouponsCount: Number(metrics.activeCoupons ?? coupons.filter((c) => c.active).length),
  };

  const openProductEditor = async (product: Product) => {
    try {
      const response = await api.get<{ product: AdminProductData }>(
        `/api/admin/products/${encodeURIComponent(product.id)}`,
      );
      const current = mapProduct(response.product);
      setEditingProduct(current);
      setNewProductGender(current.gender);
      setNewProductCategoryId(current.categoryId ?? "");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to load product details");
    }
  };

  const handleUpdateProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingProduct) return;

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const slug = String(formData.get("slug") ?? "").trim();
    const gender = String(formData.get("gender") ?? "").toLowerCase() as Gender;
    const categoryId = String(formData.get("categoryId") ?? "");
    const selectedCategory = productCategories.find((category) => category.id === categoryId);
    const price = Number(formData.get("price"));
    const compareAtPriceValue = String(formData.get("compareAtPrice") ?? "").trim();
    const compareAtPrice = compareAtPriceValue ? Number(compareAtPriceValue) : null;
    const lowStockThreshold = Number(formData.get("lowStockThreshold"));
    const stock = Number(formData.get("stock"));
    const hasActiveVariants = editingProduct.variants.some((variant) => variant.active);

    if (
      !name ||
      !slug ||
      gender !== newProductGender ||
      !selectedCategory ||
      !Number.isFinite(price) ||
      price < 0 ||
      (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice < 0)) ||
      !Number.isInteger(lowStockThreshold) ||
      lowStockThreshold < 0 ||
      (!hasActiveVariants && (!Number.isInteger(stock) || stock < 0))
    ) {
      showToast("Enter valid product details, price, stock, and an active category.");
      return;
    }

    setSavingProduct(true);
    try {
      const response = await api.put<{ product: AdminProductData }>(
        `/api/admin/products/${encodeURIComponent(editingProduct.id)}`,
        {
          id: editingProduct.id,
          name,
          slug,
          meta: String(formData.get("meta") ?? "").trim(),
          description: String(formData.get("description") ?? "").trim(),
          categoryId,
          categorySlug: selectedCategory.slug,
          gender,
          price,
          compareAtPrice,
          stock: hasActiveVariants ? editingProduct.stock : stock,
          lowStockThreshold,
          active: formData.get("active") === "on",
          isNew: formData.get("isNew") === "on",
          sizes: editingProduct.sizes,
          colors: editingProduct.colors,
          img: editingProduct.img ?? "",
          rating: editingProduct.rating ?? 0,
          reviewCount: editingProduct.reviewCount ?? 0,
        },
      );
      const updated = mapProduct(response.product);
      setProducts((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setEditingProduct(null);
      showToast(`Product "${updated.name}" updated successfully`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to update product");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const id = String(formData.get("sku") ?? "").trim();
    const categoryId = String(formData.get("categoryId") ?? "");
    const selectedCategory = productCategories.find((category) => category.id === categoryId);
    const categorySlug = selectedCategory?.slug ?? "";
    const gender = String(formData.get("gender") ?? "men").toLowerCase();
    const price = Number(formData.get("price"));
    const imageFiles = formData
      .getAll("productImages")
      .filter((value): value is File => value instanceof File && value.size > 0);
    const compareAtPriceValue = String(formData.get("compareAtPrice") ?? "").trim();
    const compareAtPrice = compareAtPriceValue ? Number(compareAtPriceValue) : null;
    const stock = Number(formData.get("stock") ?? 0);
    const description = String(formData.get("description") ?? "").trim();
    const meta = String(formData.get("meta") ?? "").trim();
    if (
      !name ||
      !selectedCategory ||
      !Number.isFinite(price) ||
      price < 0 ||
      (compareAtPrice !== null && (!Number.isFinite(compareAtPrice) || compareAtPrice < 0)) ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      showToast("Enter a valid name, price, stock, and active category.");
      return;
    }
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const uploadedImages: Array<{ url: string; key: string }> = [];
    setImageUploadProgress(imageFiles.length ? 0 : null);
    try {
      for (const [index, file] of imageFiles.entries()) {
        const image = await uploadCloudinaryImage(file, "products", (progress) => {
          setImageUploadProgress(Math.round(((index + progress / 100) / imageFiles.length) * 100));
        });
        uploadedImages.push({ url: image.url, key: image.publicId });
      }
      const response = await api.post<{ product: AdminProductData }>("/api/admin/products", {
        ...(id ? { id } : {}),
        name,
        slug,
        categorySlug,
        categoryId,
        gender,
        price,
        compareAtPrice,
        stock,
        lowStockThreshold: 5,
        active: true,
        sizes: [],
        colors: [],
        meta: meta || name,
        description,
        img: uploadedImages[0]?.url ?? "",
        images: uploadedImages,
      });
      const created = mapProduct(response.product);
      setProducts((previous) => [created, ...previous.filter((p) => p.id !== created.id)]);
      setIsAddProductOpen(false);
      openVariantManager(created);
      setImageUploadProgress(null);
      form.reset();
      showToast(`Product "${created.name}" created successfully`);
    } catch (error) {
      setImageUploadProgress(null);
      try {
        await deleteCloudinaryImages(uploadedImages.map((image) => image.key));
      } catch {
        showToast("Product creation failed and an uploaded image could not be cleaned up.");
        return;
      }
      showToast(error instanceof Error ? error.message : "Unable to create product");
    }
  };

  const handleAddCoupon = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const code = String(formData.get("code") ?? "")
      .trim()
      .toUpperCase();
    const discountText = String(formData.get("discount") ?? "").trim();
    const match = discountText.match(/\d+(?:\.\d+)?/);
    const value = match ? Number(match[0]) : NaN;
    const type = discountText.includes("%") ? "PERCENTAGE" : "FIXED";
    if (!code || !Number.isFinite(value) || value <= 0 || (type === "PERCENTAGE" && value > 100)) {
      showToast("Enter a valid coupon code and discount. Use e.g. 15% OFF or 500 LKR OFF.");
      return;
    }
    try {
      const response = await api.post<{ coupon: any }>("/api/admin/coupons", {
        code,
        type,
        value,
        active: true,
      });
      const created = mapCoupon(response.coupon);
      setCoupons((previous) => [created, ...previous.filter((c) => c.id !== created.id)]);
      setIsAddCouponOpen(false);
      form.reset();
      showToast(`Promo code ${created.code} created`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to create coupon");
    }
  };

  const toggleCoupon = async (coupon: Coupon) => {
    try {
      const response = await api.put<{ coupon: any }>(`/api/admin/coupons/${coupon.id}`, {
        active: !coupon.active,
      });
      const updated = mapCoupon(response.coupon);
      setCoupons((previous) => previous.map((c) => (c.id === updated.id ? updated : c)));
      showToast(`Promo ${updated.code} status updated`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to update coupon");
    }
  };

  const adjustStock = async (id: string, delta: number) => {
    if (delta === 0) return;
    try {
      const response = await api.put<{ product: AdminProductData }>(
        `/api/admin/products/${id}/stock`,
        {
          quantity: delta,
          mode: "ADD",
          type: delta > 0 ? "RESTOCK" : "ADJUSTMENT",
          reason: "Admin quick stock adjustment",
        },
      );
      const updated = mapProduct(response.product);
      setProducts((previous) => previous.map((p) => (p.id === id ? updated : p)));
      showToast("Stock quantity updated");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to update stock");
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await api.delete(`/api/admin/products/${id}`);
      setProducts((previous) => previous.filter((p) => p.id !== id));
      showToast("Product deleted successfully");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to delete product");
    }
  };

  const updateOrderStatus = async (id: string, status: string) => {
    try {
      const response = await api.put<{ order: any }>(`/api/admin/orders/${id}/status`, {
        status: status.toUpperCase(),
      });
      const savedStatus = String(response.order?.status ?? status).toUpperCase();
      setOrders((previous) =>
        previous.map((order) => (order.id === id ? { ...order, status: savedStatus } : order)),
      );
      setSelectedOrder((previous) =>
        previous && previous.id === id ? { ...previous, status: savedStatus } : previous,
      );
      showToast("Order status updated");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to update order status");
    }
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    let result = products.filter(
      (p) =>
        p.name.toLowerCase().includes(globalSearch.toLowerCase()) ||
        p.sku.toLowerCase().includes(globalSearch.toLowerCase()),
    );
    if (productGenderFilter !== "ALL") {
      result = result.filter((p) => p.gender === productGenderFilter);
    }
    if (productCatFilter !== "ALL") {
      result = result.filter(
        (p) => p.category.toLowerCase().replace(/\s+/g, "-") === productCatFilter,
      );
    }
    if (productSortFilter === "price-asc") result.sort((a, b) => a.price - b.price);
    if (productSortFilter === "price-desc") result.sort((a, b) => b.price - a.price);
    if (productSortFilter === "stock") result.sort((a, b) => a.stock - b.stock);
    return result;
  }, [products, globalSearch, productGenderFilter, productCatFilter, productSortFilter]);

  // Navigation Items
  const navItems = [
    { id: "dashboard", label: "DASHBOARD", icon: LayoutGrid },
    { id: "products", label: "PRODUCTS", icon: Package },
    { id: "categories", label: "CATEGORIES", icon: FolderTree },
    { id: "inventory", label: "INVENTORY", icon: Boxes },
    { id: "orders", label: "ORDERS", icon: ShoppingBag },
    { id: "customers", label: "CUSTOMERS", icon: Users },
    { id: "promotions", label: "PROMOTIONS", icon: Percent },
    { id: "analytics", label: "ANALYTICS", icon: BarChart3 },
  ];

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F5F2] text-xs font-bold uppercase tracking-widest text-[#777777]">
        Verifying administrator access...
      </div>
    );
  }
  if (!user || user.role !== "ADMIN") return null;

  return (
    <div className="flex h-screen w-screen bg-[#F5F5F2] text-[#111111] font-sans overflow-hidden select-none">
      {}
      <aside className="w-64 bg-[#111111] text-white border-r border-neutral-800 flex flex-col justify-between p-5 flex-shrink-0">
        <div>
          {/* Logo Section */}
          <div className="mb-8">
            <BrandLogo variant="dark" size="sm" />
            <p className="text-[10px] font-display font-black text-[#FFD000] uppercase tracking-[0.25em] mt-2">
              OWNER WORKSPACE
            </p>
          </div>

          {/* Nav List */}
          <nav className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as TabType)}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-xs tracking-wider transition-all uppercase ${
                    isActive
                      ? "border-2 border-transparent bg-[#FFD000] text-[#111111] font-black shadow-sm"
                      : "border-2 border-transparent text-neutral-400 font-bold hover:text-white hover:bg-neutral-800"
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[2.5]" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              onClick={() => navigate({ to: "/adminSettings" })}
              className="w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-xs tracking-wider text-neutral-400 hover:text-white hover:bg-neutral-800 uppercase font-bold"
            >
              <Settings className="w-4 h-4 stroke-[2]" />
              <span>SETTINGS</span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="pt-4 border-t border-[#E5E5E0] space-y-2">
          <button
            onClick={() => window.location.assign("/")}
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs uppercase font-extrabold text-[#777777] hover:text-[#111111] transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>VIEW STORE</span>
          </button>
          <button
            onClick={() => {
              logout();
              void navigate({ to: "/" });
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 text-xs uppercase font-extrabold text-[#777777] hover:text-red-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>LOGOUT</span>
          </button>
        </div>
      </aside>

      {/* MAIN VIEW AREA */}
      <main className="flex-1 flex flex-col overflow-y-auto bg-[#F5F5F2]">
        {}
        <header className="px-8 py-6 flex items-center justify-between border-b border-[#E5E5E0]/40">
          <div>
            <div className="text-[11px] font-bold text-[#777777] uppercase tracking-wider mb-1">
              ADMIN /{" "}
              <span className="text-[#111111] font-extrabold">{activeTab.toUpperCase()}</span>
            </div>
            <h2 className="heading-font text-3xl uppercase text-[#111111] tracking-tight">
              {activeTab.toUpperCase()}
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
                placeholder="Search workspace"
                className="w-full pl-9 pr-4 py-2 bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg text-xs text-[#111111] placeholder-[#777777]/70 focus:outline-none focus:border-[#111111]"
              />
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-black text-[#111111]">{user.name}</span>
              <button
                onClick={() => window.location.assign("/")}
                className="px-3.5 py-1.5 border-2 border-[#111111] text-[#111111] text-xs font-black uppercase hover:bg-[#111111] hover:text-[#F5F5F2] rounded transition-all"
              >
                VIEW STORE
              </button>
            </div>
          </div>
        </header>

        {/* CONTENT CONTAINER */}
        <div className="p-8 flex-1">
          {dataLoading && (
            <p className="mb-4 text-xs font-bold text-[#777777]">
              {productsLoading
                ? "Loading products and admin data from server..."
                : "Refreshing admin data..."}
            </p>
          )}
          {dataError && (
            <div
              role="alert"
              className="mb-4 rounded border border-red-300 bg-red-100 p-3 text-xs text-red-900"
            >
              Could not load admin data: {dataError}
            </div>
          )}

          {}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* 8 KPI Cards Grid (Matches Screenshot) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* KPI 1 */}
                <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                      REVENUE TODAY
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#FFD000]/40 flex items-center justify-center text-[#FFD000]">
                      <DollarSign className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#111111]">
                      LKR {kpis.revenueToday.toLocaleString()}
                    </h3>
                  </div>
                </div>

                {/* KPI 2 */}
                <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                      REVENUE THIS MONTH
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#FFD000]/40 flex items-center justify-center text-[#FFD000]">
                      <TrendingUp className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#111111]">
                      LKR {kpis.revenueThisMonth.toLocaleString()}
                    </h3>
                  </div>
                </div>

                {/* KPI 3 */}
                <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                      ORDERS TODAY
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#FFD000]/40 flex items-center justify-center text-[#FFD000]">
                      <ShoppingBag className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#111111]">{kpis.ordersToday}</h3>
                  </div>
                </div>

                {/* KPI 4 */}
                <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                      PENDING ORDERS
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#FFD000]/40 flex items-center justify-center text-[#FFD000]">
                      <Box className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#111111]">{kpis.pendingOrders}</h3>
                  </div>
                </div>

                {/* KPI 5 */}
                <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                      CUSTOMERS
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#FFD000]/40 flex items-center justify-center text-[#FFD000]">
                      <Users className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#111111]">{kpis.customersCount}</h3>
                  </div>
                </div>

                {/* KPI 6 */}
                <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                      PRODUCTS
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#FFD000]/40 flex items-center justify-center text-[#FFD000]">
                      <Boxes className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#111111]">{kpis.productsCount}</h3>
                  </div>
                </div>

                {/* KPI 7 */}
                <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                      LOW STOCK
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#FFD000]/40 flex items-center justify-center text-[#FFD000]">
                      <Store className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#111111]">{kpis.lowStockCount}</h3>
                  </div>
                </div>

                {/* KPI 8 */}
                <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                      ACTIVE COUPONS
                    </span>
                    <div className="w-6 h-6 rounded-full border border-[#FFD000]/40 flex items-center justify-center text-[#FFD000]">
                      <Percent className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                  </div>
                  <div className="mt-4">
                    <h3 className="heading-font text-2xl text-[#111111]">
                      {kpis.activeCouponsCount}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Bottom Section: Performance Chart & Low Stock Attention */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 30-Day Performance Chart (Exact Screenshot Style) */}
                <div className="lg:col-span-2 bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                        PERFORMANCE
                      </span>
                      <span className="text-xs font-bold text-[#777777]">
                        LKR {Number(analytics?.summary?.revenue ?? 0).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="heading-font text-xl text-[#111111] uppercase mb-6">
                      REVENUE, LAST 30 DAYS
                    </h3>
                  </div>

                  {/* Revenue bars use the backend analytics series */}
                  <div className="h-56 relative w-full flex items-end justify-between gap-1 px-1 border-b border-[#E5E5E0]">
                    {(analytics?.series ?? []).map((point: any) => {
                      const series = analytics?.series ?? [];
                      const maxRevenue = Math.max(
                        1,
                        ...series.map((entry: any) => Number(entry.revenue ?? 0)),
                      );
                      const revenue = Number(point.revenue ?? 0);
                      const height = revenue > 0 ? Math.max(3, (revenue / maxRevenue) * 100) : 1;
                      return (
                        <div
                          key={point.date}
                          title={`${point.date}: LKR ${revenue.toLocaleString()}`}
                          className="flex-1 flex flex-col items-center justify-end h-full min-w-0"
                        >
                          <div
                            className="w-full rounded-t-sm bg-[#111111]"
                            style={{ height: `${height}%` }}
                          />
                        </div>
                      );
                    })}
                    {(!analytics?.series || analytics.series.length === 0) && (
                      <p className="m-auto text-xs text-[#777777]">No analytics data available.</p>
                    )}
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-[#777777] font-bold mt-2 pt-1">
                    <span>{analytics?.series?.[0]?.date ?? "—"}</span>
                    <span>{analytics?.series?.[analytics.series.length - 1]?.date ?? "—"}</span>
                  </div>
                </div>

                {/* Attention Low Stock Box */}
                <div
                  onClick={() => setActiveTab("inventory")}
                  className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-6 flex flex-col justify-between cursor-pointer hover:border-[#111111] transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#777777]">
                        ATTENTION
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#111111] group-hover:translate-x-1 transition-transform" />
                    </div>
                    <h3 className="heading-font text-xl text-[#111111] uppercase">LOW STOCK</h3>
                    <p className="text-xs text-[#777777] mt-6 font-medium">
                      {kpis.lowStockCount > 0
                        ? `${kpis.lowStockCount} items need stock refill.`
                        : "Inventory is healthy."}
                    </p>
                  </div>

                  <div className="pt-6">
                    <div className="p-3 bg-[#F5F5F2]/80 border border-[#E5E5E0] rounded-lg flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-800" />
                      <span className="text-xs font-extrabold text-[#111111]">
                        All {kpis.productsCount} SKUs above reorder threshold
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {}
          {activeTab === "products" && (
            <div className="space-y-6">
              {/* Product Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#FFFFFF] p-4 rounded-lg border border-[#E5E5E0]">
                <div className="flex items-center gap-3 flex-wrap">
                  <select
                    value={productGenderFilter}
                    onChange={(event) => setProductGenderFilter(event.target.value as Gender | "ALL")}
                    className="bg-[#F5F5F2] border border-[#E5E5E0] rounded-md px-3 py-1.5 text-xs font-bold text-[#111111] focus:outline-none"
                  >
                    <option value="ALL">All Departments</option>
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="kids">Kids</option>
                  </select>
                  <select
                    value={productCatFilter}
                    onChange={(e) => setProductCatFilter(e.target.value)}
                    className="bg-[#F5F5F2] border border-[#E5E5E0] rounded-md px-3 py-1.5 text-xs font-bold text-[#111111] focus:outline-none"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="tops">Tops & Tees</option>
                    <option value="bottoms">Bottoms & Trousers</option>
                    <option value="outerwear">Outerwear</option>
                    <option value="accessories">Accessories</option>
                  </select>

                  <select
                    value={productSortFilter}
                    onChange={(e) => setProductSortFilter(e.target.value)}
                    className="bg-[#F5F5F2] border border-[#E5E5E0] rounded-md px-3 py-1.5 text-xs font-bold text-[#111111] focus:outline-none"
                  >
                    <option value="name">Sort by Name</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="stock">Stock Level</option>
                  </select>
                </div>
                <button
                  onClick={() => {
                    setNewProductGender("men");
                    setNewProductCategoryId("");
                    setIsAddProductOpen(true);
                  }}
                  className="px-4 py-2 bg-[#111111] text-[#F5F5F2] font-extrabold text-xs uppercase rounded-lg hover:bg-[#111111]/90 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Product</span>
                </button>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-4 flex flex-col justify-between hover:border-[#111111] transition-all group"
                  >
                    <div>
                      <div className="w-full h-32 bg-[#F5F5F2] border border-[#E5E5E0] rounded flex items-center justify-center text-[#777777] mb-3 relative overflow-hidden">
                        {p.images?.[0]?.url || p.img ? (
                          <img
                            src={p.images?.[0]?.url || p.img}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package className="w-8 h-8 opacity-40" />
                        )}
                        <select
                          value={p.categoryId ?? ""}
                          onChange={(event) => void updateProductCategory(p, event.target.value)}
                          className="absolute top-2 left-2 max-w-[75%] bg-[#111111] text-[9px] font-extrabold uppercase px-2.5 py-1 rounded text-white border border-[#FFD000]/60 shadow-xs cursor-pointer focus:outline-none"
                        >
                          <option value="">Uncategorized</option>
                          {categories
                            .filter(
                              (category) =>
                                category.active &&
                                Boolean(category.parentId) &&
                                (() => {
                                  let root: Category | undefined = category;
                                  const visited = new Set<string>();
                                  while (root && root.parentId && !visited.has(root.id)) {
                                    visited.add(root.id);
                                    if (!root.active) return false;
                                    root = categories.find((item) => item.id === root?.parentId);
                                  }
                                  return root?.active && root.slug === p.gender;
                                })(),
                            )
                            .map((category) => (
                              <option key={category.id} value={category.id}>
                                {category.name}
                              </option>
                            ))}
                        </select>
                        <span className="absolute bottom-2 right-2 text-[10px] font-mono text-[#777777]">
                          {p.sku}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-sm text-[#111111] line-clamp-1">
                        {p.name}
                      </h4>
                      <p className="heading-font text-base text-[#111111] mt-1">
                        LKR {p.price.toLocaleString()}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E5E5E0] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-extrabold ${p.stock <= p.lowStockThreshold ? "text-red-800" : "text-[#777777]"}`}
                      >
                        Stock: {p.stock} pcs
                      </span>
                      <button
                        onClick={() => openVariantManager(p)}
                        className="font-extrabold uppercase text-[9px] text-[#111111] hover:underline"
                      >
                        Variants
                      </button>
                      <button
                        onClick={() => void openProductImageManager(p)}
                        className="flex items-center gap-1 font-extrabold uppercase text-[9px] text-[#111111] hover:underline"
                      >
                        <ImagePlus className="w-3.5 h-3.5" /> Images
                      </button>
                      <button
                        onClick={() => void openProductEditor(p)}
                        className="flex items-center gap-1 font-extrabold uppercase text-[9px] text-[#111111] hover:underline"
                      >
                        <Pencil className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => deleteProduct(p.id)}
                        className="text-[#777777] hover:text-red-800 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "categories" && (
            <div className="space-y-6">
              <div className="bg-[#FFFFFF] p-4 rounded-lg border border-[#E5E5E0] flex items-center justify-between">
                <div>
                  <h3 className="heading-font text-xl uppercase">Category hierarchy</h3>
                  <p className="text-xs text-[#777777] mt-1">
                    Manage departments, parent categories, and product assignment.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingCategory(null);
                    setCategoryImage({ url: "", publicId: "" });
                    setCategoryGender("men");
                    setCategoryParentId("");
                    setCategoryPathIds([]);
                    setIsCategoryOpen(true);
                  }}
                  className="px-4 py-2 bg-[#111111] text-[#F5F5F2] font-extrabold text-xs uppercase rounded-lg flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add category
                </button>
              </div>
              <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs text-[#111111]">
                  <thead className="bg-[#111111] uppercase font-extrabold text-[10px] tracking-wider text-[#777777]">
                    <tr>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5">Parent</th>
                      <th className="p-3.5">Products</th>
                      <th className="p-3.5">Order</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E0]">
                    {categories.map((category) => (
                      <tr key={category.id}>
                        <td className="p-3.5 font-extrabold">
                          {category.name}
                          <span className="block text-[10px] text-[#777777] font-mono">
                            {category.slug}
                          </span>
                        </td>
                        <td className="p-3.5 text-[#777777]">
                          {category.parent?.name ?? "Department"}
                        </td>
                        <td className="p-3.5">{category._count?.products ?? 0}</td>
                        <td className="p-3.5">{category.displayOrder}</td>
                        <td className="p-3.5">
                          <span
                            className={`px-2 py-1 rounded text-[10px] font-extrabold ${category.active ? "bg-emerald-200 text-emerald-900" : "bg-gray-200 text-gray-700"}`}
                          >
                            {category.active ? "ACTIVE" : "INACTIVE"}
                          </span>
                        </td>
                        <td className="p-3.5 text-right space-x-3">
                          <button
                            onClick={() => {
                              setEditingCategory(category);
                              setCategoryImage({
                                url: category.image ?? "",
                                publicId: category.imagePublicId ?? "",
                              });
                              let root: Category | undefined = category;
                              const visited = new Set<string>();
                              while (root && root.parentId && !visited.has(root.id)) {
                                visited.add(root.id);
                                root = categories.find((item) => item.id === root?.parentId);
                              }
                              setCategoryGender(
                                root?.slug === "women" || root?.slug === "kids" ? root.slug : "men",
                              );
                              setCategoryParentId(category.parentId ?? "");
                              setCategoryPathIds(
                                category.parentId
                                  ? [category.parentId]
                                  : [],
                              );
                              setIsCategoryOpen(true);
                            }}
                            className="font-extrabold uppercase text-[10px] hover:underline"
                          >
                            Edit
                          </button>
                          {category.parentId || !["men", "women", "kids"].includes(category.slug) ? (
                            <button
                              onClick={() => toggleCategory(category)}
                              className="font-extrabold uppercase text-[10px] hover:underline"
                            >
                              {category.active ? "Deactivate" : "Activate"}
                            </button>
                          ) : (
                            <span className="text-[10px] font-extrabold uppercase text-[#777777]">
                              Department
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {}
          {activeTab === "inventory" && (
            <div className="space-y-6">
              <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777777] w-3.5 h-3.5" />
                    <input
                      type="text"
                      value={inventorySearch}
                      onChange={(e) => setInventorySearch(e.target.value)}
                      placeholder="Filter by SKU or Name..."
                      className="w-full pl-8 pr-3 py-1.5 bg-[#F5F5F2] border border-[#E5E5E0] text-xs rounded text-[#111111] focus:outline-none"
                    />
                  </div>
                  <span className="text-xs text-[#777777] font-bold">
                    {products.length} Items total catalog
                  </span>
                </div>

                <div className="text-xs font-extrabold text-[#111111]">
                  Total Stock Value:{" "}
                  <span className="heading-font">
                    LKR {products.reduce((acc, p) => acc + p.price * p.stock, 0).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs text-[#111111]">
                  <thead className="bg-[#111111] uppercase font-extrabold text-[10px] tracking-wider text-[#777777] border-b border-[#E5E5E0]">
                    <tr>
                      <th className="p-3.5">SKU</th>
                      <th className="p-3.5">Item Name</th>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5">Unit Price</th>
                      <th className="p-3.5">In Stock</th>
                      <th className="p-3.5">Total Value</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Quick Adjust</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E0]">
                    {products
                      .filter(
                        (p) =>
                          p.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
                          p.sku.toLowerCase().includes(inventorySearch.toLowerCase()),
                      )
                      .map((p) => {
                        const isLow = p.variants.length
                          ? p.variants.some(
                              (variant) =>
                                variant.active && variant.stock <= variant.lowStockThreshold,
                            )
                          : p.stock <= p.lowStockThreshold;
                        return (
                          <tr key={p.id} className="hover:bg-[#F5F5F2]/50 transition-colors">
                            <td className="p-3.5 font-mono text-[#777777] font-bold">{p.sku}</td>
                            <td className="p-3.5 font-extrabold text-[#111111]">{p.name}</td>
                            <td className="p-3.5 text-[#777777]">{p.category}</td>
                            <td className="p-3.5 font-bold">LKR {p.price.toLocaleString()}</td>
                            <td className={`p-3.5 font-black ${isLow ? "text-red-800" : ""}`}>
                              {p.stock}
                            </td>
                            <td className="p-3.5 font-bold">
                              LKR {(p.price * p.stock).toLocaleString()}
                            </td>
                            <td className="p-3.5">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${isLow ? "bg-red-200 text-red-900" : "bg-emerald-200 text-emerald-900"}`}
                              >
                                {isLow ? "LOW STOCK" : "HEALTHY"}
                              </span>
                            </td>
                            <td className="p-3.5 text-right space-x-1">
                              {p.variants.length ? (
                                <button
                                  onClick={() => openVariantManager(p)}
                                  className="text-[9px] font-extrabold uppercase underline"
                                >
                                  Manage variants
                                </button>
                              ) : (
                                <>
                                  <button
                                    onClick={() => adjustStock(p.id, -1)}
                                    className="w-6 h-6 bg-[#F5F5F2] border border-[#E5E5E0] font-bold rounded text-[#111111] hover:bg-[#E5E5E0]"
                                  >
                                    -
                                  </button>
                                  <button
                                    onClick={() => adjustStock(p.id, 1)}
                                    className="w-6 h-6 bg-[#F5F5F2] border border-[#E5E5E0] font-bold rounded text-[#111111] hover:bg-[#E5E5E0]"
                                  >
                                    +
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {}
          {activeTab === "orders" && (
            <div className="space-y-6">
              {/* Filter Pills */}
              <div className="flex gap-2 border-b border-[#E5E5E0] pb-2">
                {["ALL", "Pending", "Processing", "Shipped", "Delivered"].map((status) => (
                  <button
                    key={status}
                    onClick={() => setOrderStatusFilter(status)}
                    className={`px-4 py-1.5 rounded-md text-xs font-extrabold uppercase transition-all ${
                      orderStatusFilter === status
                        ? "bg-[#111111] text-[#F5F5F2]"
                        : "bg-[#FFFFFF] text-[#777777] hover:text-[#111111]"
                    }`}
                  >
                    {status === "ALL" ? "All Orders" : status}
                  </button>
                ))}
              </div>

              {/* Table */}
              <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs text-[#111111]">
                  <thead className="bg-[#111111] uppercase font-extrabold text-[10px] tracking-wider text-[#777777] border-b border-[#E5E5E0]">
                    <tr>
                      <th className="p-3.5">Order ID</th>
                      <th className="p-3.5">Customer</th>
                      <th className="p-3.5">Date</th>
                      <th className="p-3.5">Items</th>
                      <th className="p-3.5">Total Amount</th>
                      <th className="p-3.5">Payment</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E0]">
                    {orders
                      .filter(
                        (o) =>
                          orderStatusFilter === "ALL" ||
                          o.status === orderStatusFilter.toUpperCase(),
                      )
                      .map((o) => (
                        <tr key={o.id} className="hover:bg-[#F5F5F2]/50 transition-colors">
                          <td className="p-3.5 font-mono font-extrabold">{o.id}</td>
                          <td className="p-3.5 font-bold">{o.customer}</td>
                          <td className="p-3.5 text-[#777777]">{o.date}</td>
                          <td className="p-3.5 text-[#777777]">{o.items}</td>
                          <td className="p-3.5 font-bold">LKR {o.total.toLocaleString()}</td>
                          <td className="p-3.5 text-[#777777]">{o.payment}</td>
                          <td className="p-3.5">
                            <span
                              className={`px-2.5 py-1 rounded text-[10px] font-extrabold uppercase ${
                                o.status === "PENDING"
                                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                                  : o.status === "PROCESSING"
                                    ? "bg-sky-100 text-sky-900 border border-sky-300"
                                    : o.status === "SHIPPED"
                                      ? "bg-indigo-100 text-indigo-900 border border-indigo-300"
                                      : "bg-emerald-100 text-emerald-900 border border-emerald-300"
                              }`}
                            >
                              {o.status}
                            </span>
                          </td>
                          <td className="p-3.5 text-right">
                            <button
                              onClick={() => setSelectedOrder(o)}
                              className="text-xs font-extrabold text-[#111111] hover:underline flex items-center justify-end gap-1 ml-auto"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {}
          {activeTab === "customers" && (
            <div className="space-y-6">
              <div className="bg-[#FFFFFF] p-4 rounded-lg border border-[#E5E5E0] flex items-center justify-between">
                <div className="relative w-72">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#777777] w-3.5 h-3.5" />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search by customer name or email..."
                    className="w-full pl-9 pr-4 py-1.5 bg-[#F5F5F2] border border-[#E5E5E0] rounded text-xs text-[#111111] focus:outline-none"
                  />
                </div>
                <span className="text-xs font-bold text-[#777777]">
                  {customers.length} Registered buyers
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {customers
                  .filter(
                    (c) =>
                      c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                      c.email.toLowerCase().includes(customerSearch.toLowerCase()),
                  )
                  .map((c) => (
                    <div
                      key={c.id}
                      className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="w-10 h-10 rounded-full bg-[#111111] border border-[#FFD000]/60 flex items-center justify-center font-black text-[#FFD000] text-base mb-3">
                          {c.name.charAt(0)}
                        </div>
                        <h4 className="font-extrabold text-[#111111] text-sm">{c.name}</h4>
                        <p className="text-xs text-[#777777] mt-0.5">{c.email}</p>
                        <p className="text-xs font-bold text-[#111111] mt-2 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#777777]" />
                          <span>{c.location}</span>
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#E5E5E0] text-xs space-y-1">
                        <div className="flex justify-between text-[#777777]">
                          <span>Total Orders:</span>{" "}
                          <span className="font-bold text-[#111111]">{c.ordersCount}</span>
                        </div>
                        <div className="flex justify-between text-[#777777]">
                          <span>Total Spent:</span>{" "}
                          <span className="font-bold text-[#111111]">
                            LKR {c.spent.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {}
          {activeTab === "promotions" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-[#FFFFFF] p-4 rounded-lg border border-[#E5E5E0]">
                <div>
                  <h4 className="heading-font text-lg text-[#111111] uppercase">
                    Active Store Coupons
                  </h4>
                  <p className="text-xs text-[#777777]">
                    Manage promo codes and checkout discounts
                  </p>
                </div>
                <button
                  onClick={() => setIsAddCouponOpen(true)}
                  className="px-4 py-2 bg-[#111111] text-[#F5F5F2] font-extrabold text-xs uppercase rounded-lg hover:bg-[#111111]/90 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Coupon</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {coupons.map((cp) => (
                  <div
                    key={cp.id}
                    className={`bg-[#FFFFFF] border ${cp.active ? "border-[#111111]" : "border-[#E5E5E0]"} rounded-lg p-5 relative`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="px-2 py-0.5 bg-[#F5F5F2] border border-[#E5E5E0] rounded text-[10px] font-mono font-bold uppercase text-[#111111]">
                          {cp.code}
                        </span>
                        <h3 className="heading-font text-2xl text-[#111111] mt-2">{cp.discount}</h3>
                      </div>
                      <button
                        onClick={() => void toggleCoupon(cp)}
                        className={`text-[10px] font-black px-2.5 py-1 rounded uppercase ${
                          cp.active ? "bg-emerald-800 text-white" : "bg-gray-300 text-gray-700"
                        }`}
                      >
                        {cp.active ? "ACTIVE" : "PAUSED"}
                      </button>
                    </div>
                    <p className="text-xs text-[#777777]">
                      Limit: {cp.limit} • {cp.redeemed} Redeemed
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Product category mix calculated from current server products */}
                <div className="bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-6">
                  <h4 className="heading-font text-base uppercase text-[#111111] mb-4">
                    Product Mix by Category
                  </h4>
                  <div className="space-y-3 text-xs">
                    {Object.entries(
                      products.reduce<Record<string, number>>((totals, product) => {
                        totals[product.category] = (totals[product.category] ?? 0) + 1;
                        return totals;
                      }, {}),
                    ).map(([category, count]) => {
                      const percent = products.length
                        ? Math.round((Number(count) / products.length) * 100)
                        : 0;
                      return (
                        <div key={category}>
                          <div className="flex justify-between font-bold mb-1">
                            <span>{category}</span>
                            <span>{percent}%</span>
                          </div>
                          <div className="w-full bg-[#F5F5F2] h-2 rounded-full overflow-hidden">
                            <div className="bg-[#111111] h-full" style={{ width: `${percent}%` }} />
                          </div>
                        </div>
                      );
                    })}
                    {products.length === 0 && (
                      <p className="text-[#777777]">No product data available.</p>
                    )}
                  </div>
                </div>

                {/* Top Selling Products */}
                <div className="lg:col-span-2 bg-[#FFFFFF] border border-[#E5E5E0] rounded-lg p-6">
                  <h4 className="heading-font text-base uppercase text-[#111111] mb-4">
                    Top Performing Items
                  </h4>
                  <div className="space-y-3">
                    {(overview?.bestSelling ?? []).map((item: any, i: number) => (
                      <div
                        key={`${item.productId ?? item.productName ?? i}`}
                        className="flex items-center justify-between p-3 bg-[#F5F5F2] rounded border border-[#E5E5E0] text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-extrabold text-[#111111] font-mono">
                            #{String(i + 1).padStart(2, "0")}
                          </span>
                          <div>
                            <p className="font-extrabold text-[#111111]">
                              {item.productName ?? item.name ?? "Product"}
                            </p>
                            <p className="text-[10px] text-[#777777]">
                              Units sold: {Number(item._sum?.quantity ?? item.quantity ?? 0)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                    {(!overview?.bestSelling || overview.bestSelling.length === 0) && (
                      <p className="text-xs text-[#777777]">No sales data available yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {}
      {/* MODAL: ADD PRODUCT */}
      {isAddProductOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#111111]/40 backdrop-blur-xs"
            onClick={() => setIsAddProductOpen(false)}
          />
          <div className="bg-[#FFFFFF] border-2 border-[#111111] rounded-xl w-full max-w-md p-6 relative z-10 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="heading-font text-xl text-[#111111] uppercase">Add New Product</h3>
              <button onClick={() => setIsAddProductOpen(false)}>
                <X className="w-5 h-5 text-[#777777]" />
              </button>
            </div>
            <form onSubmit={handleAddProduct} className="space-y-3">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                  Product Title
                </label>
                <input
                  name="name"
                  required
                  placeholder="e.g. Vintage Oversized Tee"
                  className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs text-[#111111] focus:outline-none"
                />
              </div>
              <div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                    Price (LKR)
                  </label>
                  <input
                    name="price"
                    type="number"
                    required
                    placeholder="3500"
                    className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs text-[#111111] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                    Gender
                  </label>
                  <select
                    name="gender"
                    required
                    value={newProductGender}
                    onChange={(event) => {
                      const gender = event.target.value as Gender;
                      setNewProductGender(gender);
                      setNewProductCategoryId("");
                    }}
                    className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs text-[#111111] focus:outline-none"
                  >
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="kids">Kids</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                    Category
                  </label>
                  <select
                    name="categoryId"
                    required
                    value={newProductCategoryId}
                    onChange={(event) => setNewProductCategoryId(event.target.value)}
                    className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs text-[#111111] focus:outline-none"
                  >
                    <option value="">Select category</option>
                    {productCategories
                      .map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.parent?.name ? `${category.parent.name} / ` : ""}
                          {category.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                    Product ID
                  </label>
                  <input
                    name="sku"
                    placeholder="Optional — generated automatically"
                    className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs text-[#111111] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                    Compare-at price (LKR)
                  </label>
                  <input
                    name="compareAtPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Optional"
                    className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs text-[#111111] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                    Initial stock
                  </label>
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    defaultValue="0"
                    required
                    className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs text-[#111111] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  name="meta"
                  placeholder="Short product label"
                  className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs"
                />
                <textarea
                  name="description"
                  placeholder="Product description"
                  rows={2}
                  className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                  Product images
                </label>
                <input
                  name="productImages"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs"
                />
                <p className="mt-1 text-[10px] text-[#777777]">
                  JPEG, PNG, or WebP; up to 5 MB per image.
                </p>
              </div>
              <p className="text-[10px] text-[#777777]">
                After creating the product, configure a unique SKU and stock quantity for each
                available size and colour.
              </p>
              <div className="flex justify-end gap-3 pt-4 border-t border-[#E5E5E0]">
                <button
                  type="button"
                  onClick={() => setIsAddProductOpen(false)}
                  className="px-4 py-2 border border-[#E5E5E0] text-[#777777] font-bold text-xs uppercase rounded"
                >
                  Cancel
                </button>
                {imageUploadProgress !== null && (
                  <span className="self-center text-xs text-[#777777]">
                    Uploading {imageUploadProgress}%
                  </span>
                )}
                <button
                  type="submit"
                  disabled={imageUploadProgress !== null}
                  className="px-5 py-2 bg-[#111111] text-[#F5F5F2] font-extrabold text-xs uppercase rounded disabled:opacity-50"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#111111]/40 backdrop-blur-xs"
            onClick={() => !savingProduct && setEditingProduct(null)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-auto rounded-xl border-2 border-[#111111] bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="heading-font text-xl uppercase text-[#111111]">Edit Product</h3>
                <p className="mt-1 text-xs text-[#777777]">
                  Update product details. Use Images and Variants to manage photos, sizes, colours,
                  and variant stock.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                disabled={savingProduct}
                aria-label="Close product editor"
              >
                <X className="h-5 w-5 text-[#777777]" />
              </button>
            </div>
            <form onSubmit={handleUpdateProduct} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-[10px] font-extrabold uppercase text-[#777777]">
                  Product name
                  <input
                    name="name"
                    required
                    defaultValue={editingProduct.name}
                    className="mt-1 w-full rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs font-normal text-[#111111]"
                  />
                </label>
                <label className="text-[10px] font-extrabold uppercase text-[#777777]">
                  Product URL slug
                  <input
                    name="slug"
                    required
                    defaultValue={editingProduct.slug}
                    className="mt-1 w-full rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs font-normal text-[#111111]"
                  />
                </label>
                <label className="text-[10px] font-extrabold uppercase text-[#777777]">
                  Department
                  <select
                    name="gender"
                    required
                    value={newProductGender}
                    onChange={(event) => {
                      setNewProductGender(event.target.value as Gender);
                      setNewProductCategoryId("");
                    }}
                    className="mt-1 w-full rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs font-normal text-[#111111]"
                  >
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="kids">Kids</option>
                  </select>
                </label>
                <label className="text-[10px] font-extrabold uppercase text-[#777777]">
                  Category
                  <select
                    name="categoryId"
                    required
                    value={newProductCategoryId}
                    onChange={(event) => setNewProductCategoryId(event.target.value)}
                    className="mt-1 w-full rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs font-normal text-[#111111]"
                  >
                    <option value="">Select category</option>
                    {productCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.parent?.name ? `${category.parent.name} / ` : ""}
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-[10px] font-extrabold uppercase text-[#777777]">
                  Price (LKR)
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    defaultValue={editingProduct.price}
                    className="mt-1 w-full rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs font-normal text-[#111111]"
                  />
                </label>
                <label className="text-[10px] font-extrabold uppercase text-[#777777]">
                  Compare-at price (LKR)
                  <input
                    name="compareAtPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={editingProduct.compareAtPrice ?? ""}
                    className="mt-1 w-full rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs font-normal text-[#111111]"
                  />
                </label>
                <label className="text-[10px] font-extrabold uppercase text-[#777777]">
                  Short product label
                  <input
                    name="meta"
                    defaultValue={editingProduct.meta}
                    className="mt-1 w-full rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs font-normal text-[#111111]"
                  />
                </label>
                <label className="text-[10px] font-extrabold uppercase text-[#777777]">
                  Product low-stock alert
                  <input
                    name="lowStockThreshold"
                    type="number"
                    min="0"
                    step="1"
                    required
                    defaultValue={editingProduct.lowStockThreshold}
                    className="mt-1 w-full rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs font-normal text-[#111111]"
                  />
                </label>
                {!editingProduct.variants.some((variant) => variant.active) && (
                  <label className="text-[10px] font-extrabold uppercase text-[#777777]">
                    Stock quantity
                    <input
                      name="stock"
                      type="number"
                      min="0"
                      step="1"
                      required
                      defaultValue={editingProduct.stock}
                      className="mt-1 w-full rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs font-normal text-[#111111]"
                    />
                  </label>
                )}
              </div>
              <label className="block text-[10px] font-extrabold uppercase text-[#777777]">
                Description
                <textarea
                  name="description"
                  rows={4}
                  defaultValue={editingProduct.description}
                  className="mt-1 w-full rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs font-normal text-[#111111]"
                />
              </label>
              <div className="flex flex-wrap gap-5 border-t border-[#E5E5E0] pt-4">
                <label className="flex items-center gap-2 text-xs font-bold text-[#111111]">
                  <input name="active" type="checkbox" defaultChecked={editingProduct.active} />
                  Product is active
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-[#111111]">
                  <input name="isNew" type="checkbox" defaultChecked={editingProduct.isNew} />
                  Mark as new
                </label>
              </div>
              <div className="flex justify-end gap-3 border-t border-[#E5E5E0] pt-4">
                <button
                  type="button"
                  disabled={savingProduct}
                  onClick={() => setEditingProduct(null)}
                  className="rounded border border-[#E5E5E0] px-4 py-2 text-xs font-bold uppercase text-[#777777] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="rounded bg-[#111111] px-5 py-2 text-xs font-extrabold uppercase text-[#F5F5F2] disabled:opacity-50"
                >
                  {savingProduct ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {variantManagerProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#111111]/40 backdrop-blur-xs"
            onClick={() => setVariantManagerProduct(null)}
          />
          <div className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-auto rounded-xl border-2 border-[#111111] bg-[#FFFFFF] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h3 className="heading-font text-xl uppercase text-[#111111]">
                  Size and colour inventory
                </h3>
                <p className="mt-1 text-xs text-[#777777]">
                  {variantManagerProduct.name} · product {variantManagerProduct.sku}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVariantManagerProduct(null)}
                aria-label="Close variant inventory"
              >
                <X className="h-5 w-5 text-[#777777]" />
              </button>
            </div>
            <p className="mb-4 text-xs text-[#777777]">
              Choose or enter a size and colour, then add the stock combination you sell.
            </p>
            <div className="mb-5 grid gap-3 rounded border border-[#E5E5E0] bg-[#111111] p-4">
              <CloudinaryImageUpload
                label="Size guide image"
                folder="products"
                value={sizeGuideImage}
                onChange={setSizeGuideImage}
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                  Size Guide Table
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSizeGuideRows((previous) => [
                      ...previous,
                      { size: "", chest: "", waist: "", hip: "" },
                    ])
                  }
                  className="rounded border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase text-white hover:bg-white/20"
                >
                  + Add Size Row
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-xs">
                  <thead className="uppercase text-[10px] text-[#777777]">
                    <tr>
                      <th className="p-2">Size</th>
                      <th className="p-2">Chest (cm)</th>
                      <th className="p-2">Waist (cm)</th>
                      <th className="p-2">Hip (cm)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sizeGuideRows.map((row, index) => (
                      <tr key={`${row.size}-${index}`} className="border-t border-[#E5E5E0]">
                        <td className="p-2">
                          <input
                            value={row.size}
                            onChange={(event) =>
                              setSizeGuideRows((previous) =>
                                previous.map((item, rowIndex) =>
                                  rowIndex === index ? { ...item, size: event.target.value } : item,
                                ),
                              )
                            }
                            className="w-20 rounded border border-[#E5E5E0] bg-white px-2 py-1.5"
                          />
                        </td>
                        {(["chest", "waist", "hip"] as const).map((field) => (
                          <td key={field} className="p-2">
                            <input
                              value={row[field]}
                              onChange={(event) =>
                                setSizeGuideRows((previous) =>
                                  previous.map((item, rowIndex) =>
                                    rowIndex === index
                                      ? { ...item, [field]: event.target.value }
                                      : item,
                                  ),
                                )
                              }
                              placeholder="—"
                              className="w-24 rounded border border-[#E5E5E0] bg-white px-2 py-1.5"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="mb-3 rounded border border-[#E5E5E0] bg-[#F5F5F2] p-3">
              <div className="mb-2">
                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#555550] mb-1.5">
                  Standard Sizes (tap to pick)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {STANDARD_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setVariantSizeDraft(sz)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                        variantSizeDraft.trim().toLowerCase() === sz.toLowerCase()
                          ? "border-[#111111] bg-[#111111] text-[#FFD000]"
                          : "border-[#D4D4CD] bg-white text-[#111111] hover:border-[#111111]"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#555550] mb-1.5">
                  Standard Colours (tap to pick)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {STANDARD_COLORS.map((clr) => (
                    <button
                      key={clr.name}
                      type="button"
                      onClick={() => setVariantColorDraft(clr.name)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                        variantColorDraft.trim().toLowerCase() === clr.name.toLowerCase()
                          ? "border-[#111111] bg-[#111111] text-[#FFD000]"
                          : "border-[#D4D4CD] bg-white text-[#111111] hover:border-[#111111]"
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/25"
                        style={{ backgroundColor: clr.hex }}
                      />
                      {clr.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mb-4 grid grid-cols-1 gap-2 rounded border border-[#E5E5E0] bg-[#111111] p-3 sm:grid-cols-[1fr_1fr_auto]">
              <input
                value={variantSizeDraft}
                onChange={(event) => setVariantSizeDraft(event.target.value)}
                placeholder="Enter size"
                className="rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs"
              />
              <input
                value={variantColorDraft}
                onChange={(event) => setVariantColorDraft(event.target.value)}
                placeholder="Enter colour"
                className="rounded border border-[#E5E5E0] bg-[#F5F5F2] px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const size = normalizeStandardSize(variantSizeDraft, "");
                  const color = normalizeStandardColor(variantColorDraft, "");
                  if (!size || !color) {
                    showToast("Enter both a size and a colour.");
                    return;
                  }
                  if (variantDrafts.some((variant) =>
                    variant.size.toLowerCase() === size.toLowerCase() &&
                    variant.color.toLowerCase() === color.toLowerCase()
                  )) {
                    showToast("That size and colour combination already exists.");
                    return;
                  }
                  setVariantDrafts((previous) => [
                    ...previous,
                    {
                      size,
                      color,
                      sku: makeVariantSku(variantManagerProduct?.sku ?? "", size, color),
                      stock: 0,
                      lowStockThreshold: 5,
                      active: true,
                    },
                  ]);
                  setSizeGuideRows((previous) =>
                    previous.some((row) => row.size.toLowerCase() === size.toLowerCase())
                      ? previous
                      : [...previous, { size, chest: "", waist: "", hip: "" }],
                  );
                  setVariantSizeDraft("");
                  setVariantColorDraft("");
                }}
                className="rounded bg-[#111111] px-4 py-2 text-xs font-extrabold uppercase text-[#F5F5F2]"
              >
                Add combination
              </button>
            </div>
            <div className="overflow-x-auto border border-[#E5E5E0]">
              <table className="w-full min-w-[640px] text-left text-xs text-[#111111]">
                <thead className="bg-[#111111] text-[10px] uppercase text-[#777777]">
                  <tr>
                    <th className="p-3">Active</th>
                    <th className="p-3">Size</th>
                    <th className="p-3">Colour</th>
                    <th className="p-3">Product image</th>
                    <th className="p-3">Variant SKU</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">Low-stock alert</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E0]">
                  {variantDrafts.map((variant, index) => (
                    <tr key={`${variant.size}-${variant.color}`}>
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={variant.active !== false}
                          aria-label={`Enable ${variant.size} ${variant.color}`}
                          onChange={(event) =>
                            setVariantDrafts((previous) =>
                              previous.map((item, row) =>
                                row === index ? { ...item, active: event.target.checked } : item,
                              ),
                            )
                          }
                        />
                      </td>
                      <td className="p-2">
                        <input
                          value={variant.size}
                          onChange={(event) => {
                            const previousSize = variant.size;
                            const nextSize = event.target.value;
                            setVariantDrafts((previous) =>
                              previous.map((item, row) =>
                                row === index ? { ...item, size: nextSize } : item,
                              ),
                            );
                            setSizeGuideRows((previous) => {
                              if (!nextSize) return previous.filter((row) => row.size !== previousSize);
                              const existing = previous.find(
                                (row) => row.size.toLowerCase() === previousSize.toLowerCase(),
                              );
                              if (existing) {
                                return previous.map((row) =>
                                  row.size.toLowerCase() === previousSize.toLowerCase()
                                    ? { ...row, size: nextSize }
                                    : row,
                                );
                              }
                              return [...previous, { size: nextSize, chest: "", waist: "", hip: "" }];
                            });
                          }}
                          className="w-24 rounded border border-[#E5E5E0] bg-[#F5F5F2] px-2 py-1.5 font-bold"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          value={variant.color}
                          onChange={(event) =>
                            setVariantDrafts((previous) =>
                              previous.map((item, row) =>
                                row === index ? { ...item, color: event.target.value } : item,
                              ),
                            )
                          }
                          className="w-28 rounded border border-[#E5E5E0] bg-[#F5F5F2] px-2 py-1.5"
                        />
                      </td>
                      <td className="p-2">
                        {variant.imageUrl && (
                          <img src={variant.imageUrl} alt="" className="mb-2 h-12 w-12 rounded border object-cover" />
                        )}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={async (event) => {
                            const file = event.currentTarget.files?.[0];
                            if (!file) return;
                            try {
                              const uploaded = await uploadCloudinaryImage(file, "products");
                              setVariantDrafts((previous) =>
                                previous.map((item, row) =>
                                  row === index
                                    ? { ...item, imageUrl: uploaded.url, imagePublicId: uploaded.publicId }
                                    : item,
                                ),
                              );
                            } catch (error) {
                              showToast(error instanceof Error ? error.message : "Image upload failed.");
                            } finally {
                              event.currentTarget.value = "";
                            }
                          }}
                          className="w-32 text-[10px]"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          value={variant.sku}
                          maxLength={64}
                          onChange={(event) =>
                            setVariantDrafts((previous) =>
                              previous.map((item, row) =>
                                row === index
                                  ? { ...item, sku: event.target.value.toUpperCase() }
                                  : item,
                              ),
                            )
                          }
                          className="w-full rounded border border-[#E5E5E0] bg-[#F5F5F2] px-2 py-1.5 font-mono"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={variant.stock}
                          onChange={(event) =>
                            setVariantDrafts((previous) =>
                              previous.map((item, row) =>
                                row === index
                                  ? { ...item, stock: Number(event.target.value) }
                                  : item,
                              ),
                            )
                          }
                          className="w-24 rounded border border-[#E5E5E0] bg-[#F5F5F2] px-2 py-1.5"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          min={0}
                          step={1}
                          value={variant.lowStockThreshold}
                          onChange={(event) =>
                            setVariantDrafts((previous) =>
                              previous.map((item, row) =>
                                row === index
                                  ? { ...item, lowStockThreshold: Number(event.target.value) }
                                  : item,
                              ),
                            )
                          }
                          className="w-24 rounded border border-[#E5E5E0] bg-[#F5F5F2] px-2 py-1.5"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setVariantManagerProduct(null)}
                className="rounded border border-[#E5E5E0] px-4 py-2 text-xs font-bold uppercase text-[#777777]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void saveProductVariants()}
                className="rounded bg-[#111111] px-5 py-2 text-xs font-extrabold uppercase text-[#F5F5F2]"
              >
                Save variants
              </button>
            </div>
          </div>
        </div>
      )}

      {isCategoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#111111]/40 backdrop-blur-xs"
            onClick={() => void closeCategoryModal()}
          />
          <div className="bg-[#FFFFFF] border-2 border-[#111111] rounded-xl w-full max-w-md p-6 relative z-10 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="heading-font text-xl text-[#111111] uppercase">
                {editingCategory ? "Edit Category" : "Add Category"}
              </h3>
              <button type="button" onClick={() => void closeCategoryModal()}>
                <X className="w-5 h-5 text-[#777777]" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-3">
              <input
                name="name"
                required
                defaultValue={editingCategory?.name ?? ""}
                placeholder="Category name"
                className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs"
              />
              <input
                name="slug"
                required
                defaultValue={editingCategory?.slug ?? ""}
                placeholder="category-slug"
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs"
              />
              <textarea
                name="description"
                defaultValue={editingCategory?.description ?? ""}
                placeholder="Description"
                className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs"
              />
              <CloudinaryImageUpload
                label="Category image"
                folder="categories"
                value={categoryImage}
                onChange={setCategoryImage}
              />
              <input
                name="seoTitle"
                defaultValue={editingCategory?.seoTitle ?? ""}
                placeholder="SEO title (optional)"
                className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs"
              />
              <textarea
                name="seoDescription"
                defaultValue={editingCategory?.seoDescription ?? ""}
                placeholder="SEO description (optional)"
                className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs"
              />
              <p className="text-[10px] text-[#777777]">
                Use men, women, or kids as top-level department slugs; add products to active
                subcategories.
              </p>
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                  Department
                </label>
                <select
                  value={categoryGender}
                  onChange={(event) => {
                    setCategoryGender(event.target.value as Gender);
                    setCategoryParentId("");
                    setCategoryPathIds([]);
                  }}
                  className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs"
                >
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="kids">Kids</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                  Place inside
                </label>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCategoryPathIds([]);
                      setCategoryParentId("");
                    }}
                    className={`w-full text-left border rounded px-3 py-2 text-xs ${
                      categoryPathIds.length === 0
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[#E5E5E0] bg-[#F5F5F2]"
                    }`}
                  >
                    {categoryGender[0].toUpperCase() + categoryGender.slice(1)} department
                    <span className="block text-[9px] opacity-70">Add a main category</span>
                  </button>
                  {(() => {
                    const department = categoryDepartments.find(
                      (item) => item.slug === categoryGender,
                    );
                    let parentId = department?.id ?? null;
                    const selects: React.ReactNode[] = [];

                    for (let depth = 0; depth < 8; depth++) {
                      const selectedId = categoryPathIds[depth] ?? "";
                      const children = categories.filter(
                        (category) =>
                          category.active &&
                          category.parentId === parentId &&
                          category.id !== editingCategory?.id,
                      );
                      if (!children.length) break;

                      const parentName =
                        depth === 0
                          ? `${categoryGender[0].toUpperCase()}${categoryGender.slice(1)}`
                          : categories.find((category) => category.id === parentId)?.name ?? "Category";

                      selects.push(
                        <select
                          key={`${depth}-${parentId ?? "department"}`}
                          value={selectedId}
                          onChange={(event) => {
                            const nextId = event.target.value;
                            setCategoryPathIds((previous) =>
                              nextId
                                ? [...previous.slice(0, depth), nextId]
                                : previous.slice(0, depth),
                            );
                            setCategoryParentId(nextId);
                          }}
                          className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs"
                        >
                          <option value="" disabled>
                            Select an existing category under {parentName}
                          </option>
                          {children
                            .slice()
                            .sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name))
                            .map((category) => (
                              <option key={category.id} value={category.id}>
                                {category.name}
                              </option>
                            ))}
                        </select>,
                      );

                      if (!selectedId) break;
                      parentId = selectedId;
                    }
                    return selects;
                  })()}
                </div>
                <input type="hidden" name="parentId" value={categoryPathIds.at(-1) ?? ""} />
              </div>
              <input
                name="displayOrder"
                type="number"
                defaultValue={editingCategory?.displayOrder ?? 0}
                min="0"
                placeholder="Display order"
                className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs"
              />
              <div className="flex justify-end gap-3 pt-4 border-t border-[#E5E5E0]">
                <button
                  type="button"
                  onClick={() => void closeCategoryModal()}
                  className="px-4 py-2 border border-[#E5E5E0] text-[#777777] font-bold text-xs uppercase rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#111111] text-[#F5F5F2] font-extrabold text-xs uppercase rounded"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {imageManagerProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            aria-label="Close image manager"
            className="absolute inset-0 bg-[#111111]/40 backdrop-blur-xs"
            onClick={() => void closeProductImageManager()}
          />
          <section className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border-2 border-[#111111] bg-[#FFFFFF] p-6 shadow-2xl">
            <header className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="heading-font text-xl uppercase">Product images</h2>
                <p className="text-xs text-[#777777]">
                  {imageManagerProduct.name} · First image is the primary image
                </p>
              </div>
              <button
                type="button"
                onClick={() => void closeProductImageManager()}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </header>
            <label className="mb-5 grid gap-2 text-xs font-bold uppercase">
              Add images
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(event) => {
                  void uploadProductImages(event.currentTarget.files);
                  event.currentTarget.value = "";
                }}
                className="border border-[#d6d1c3] bg-white px-3 py-2 normal-case"
              />
              <span className="font-normal normal-case text-[#6b7c70]">
                JPEG, PNG, or WebP; up to 5 MB each.
              </span>
            </label>
            {imageUploadProgress !== null && (
              <p className="mb-3 text-xs text-[#6b7c70]">
                Uploading product images… {imageUploadProgress}%
              </p>
            )}
            <ol className="space-y-3">
              {productImageDrafts.map((image, index) => (
                <li
                  key={`${image.key}-${index}`}
                  className="flex items-center gap-3 border border-[#d6d1c3] bg-[#F5F5F2] p-3"
                >
                  <img src={image.url} alt="" className="h-16 w-16 rounded object-cover" />
                  <span className="flex-1 text-xs font-bold">
                    {index === 0 ? "Primary image" : `Image ${index + 1}`}
                  </span>
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() =>
                      setProductImageDrafts((items) => {
                        const next = [...items];
                        [next[index - 1], next[index]] = [next[index], next[index - 1]];
                        return next;
                      })
                    }
                    className="border px-2 py-1 text-xs disabled:opacity-40"
                  >
                    Move up
                  </button>
                  <button
                    type="button"
                    disabled={index === productImageDrafts.length - 1}
                    onClick={() =>
                      setProductImageDrafts((items) => {
                        const next = [...items];
                        [next[index + 1], next[index]] = [next[index], next[index + 1]];
                        return next;
                      })
                    }
                    className="border px-2 py-1 text-xs disabled:opacity-40"
                  >
                    Move down
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setProductImageDrafts((items) =>
                        items.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                    className="border border-red-300 px-2 py-1 text-xs text-red-800"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ol>
            {!productImageDrafts.length && (
              <p className="py-5 text-sm text-[#6b7c70]">No product images selected.</p>
            )}
            <footer className="mt-6 flex justify-end gap-3 border-t border-[#d6d1c3] pt-4">
              <button
                type="button"
                onClick={() => void closeProductImageManager()}
                className="border px-4 py-2 text-xs font-bold uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void saveProductImages()}
                className="bg-[#111111] px-4 py-2 text-xs font-bold uppercase text-white"
              >
                Save images
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* MODAL: CREATE COUPON */}
      {isAddCouponOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#111111]/40 backdrop-blur-xs"
            onClick={() => setIsAddCouponOpen(false)}
          />
          <div className="bg-[#FFFFFF] border-2 border-[#111111] rounded-xl w-full max-w-md p-6 relative z-10 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="heading-font text-xl text-[#111111] uppercase">Create Promo Code</h3>
              <button onClick={() => setIsAddCouponOpen(false)}>
                <X className="w-5 h-5 text-[#777777]" />
              </button>
            </div>
            <form onSubmit={handleAddCoupon} className="space-y-3">
              <div>
                <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                  Coupon Code
                </label>
                <input
                  name="code"
                  required
                  placeholder="SUMMER2026"
                  className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs font-mono uppercase text-[#111111] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                    Discount Text
                  </label>
                  <input
                    name="discount"
                    required
                    placeholder="15% OFF"
                    className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs text-[#111111] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase text-[#777777] mb-1">
                    Usage Limit
                  </label>
                  <input
                    name="limit"
                    type="number"
                    required
                    placeholder="100"
                    className="w-full bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs text-[#111111] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-[#E5E5E0]">
                <button
                  type="button"
                  onClick={() => setIsAddCouponOpen(false)}
                  className="px-4 py-2 border border-[#E5E5E0] text-[#777777] font-bold text-xs uppercase rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#111111] text-[#F5F5F2] font-extrabold text-xs uppercase rounded"
                >
                  Publish Promo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ORDER DETAILS */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#111111]/40 backdrop-blur-xs"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="bg-[#FFFFFF] border-2 border-[#111111] rounded-xl w-full max-w-md p-6 relative z-10 shadow-2xl">
            <div className="flex justify-between items-start mb-4 border-b border-[#E5E5E0] pb-3">
              <div>
                <h3 className="heading-font text-xl text-[#111111] uppercase">
                  {selectedOrder.id}
                </h3>
                <p className="text-xs text-[#777777]">{selectedOrder.date}</p>
              </div>
              <span className="px-2.5 py-1 rounded text-xs font-bold bg-[#F5F5F2] text-[#111111] border border-[#E5E5E0]">
                {selectedOrder.status.charAt(0) + selectedOrder.status.slice(1).toLowerCase()}
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <h5 className="font-extrabold uppercase text-[#777777] text-[10px]">
                  Customer Details
                </h5>
                <p className="font-bold text-[#111111]">{selectedOrder.customer}</p>
                <p className="text-[#777777]">{selectedOrder.address}</p>
              </div>

              <div>
                <h5 className="font-extrabold uppercase text-[#777777] text-[10px] mb-1">
                  Purchased Items
                </h5>
                <div className="bg-[#F5F5F2] p-3 rounded border border-[#E5E5E0] font-bold text-[#111111] flex justify-between">
                  <span>{selectedOrder.items}</span>
                  <span>LKR {selectedOrder.total.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-[#E5E5E0] text-sm font-bold">
                <span>Total Amount:</span>
                <span className="text-[#111111] heading-font">
                  LKR {selectedOrder.total.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E5E5E0] mt-4">
              <select
                aria-label="Update order status"
                value={selectedOrder.status}
                onChange={(e) => void updateOrderStatus(selectedOrder.id, e.target.value)}
                className="max-w-[210px] bg-[#F5F5F2] border border-[#E5E5E0] rounded px-3 py-2 text-xs text-[#111111]"
              >
                <option value="PENDING">Pending</option>
                <option value="PROCESSING">Processing</option>
                <option value="SHIPPED">Shipped</option>
                <option value="DELIVERED">Delivered</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-1.5 bg-[#111111] text-[#F5F5F2] text-xs font-bold uppercase rounded"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {}
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-[#111111] text-[#F5F5F2] px-5 py-3 rounded-lg font-bold text-xs shadow-2xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
