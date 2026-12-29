import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { type Product } from "@/lib/catalog";
import { getProducts } from "@/lib/products";
import { api } from "@/lib/api";

// ---------- Auth ----------
export type User = {
  id: string;
  email: string;
  name: string;
  role: "CUSTOMER" | "ADMIN";
  addresses: Address[];
  paymentMethods: PaymentMethod[];
  orders: Order[];
};

export type Address = {
  id: string;
  label: string;
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
};

export type PaymentMethod = {
  id: string;
  brand: "Visa" | "Mastercard" | "PayPal";
  last4: string;
};

export type Order = {
  id: string;
  date: string;
  status: "Processing" | "Shipped" | "Delivered";
  total: number;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    size: string;
    color: string;
  }[];
  shipping: Address;
  estimatedDelivery: string;
};

type BackendUser = {
  id: string;
  email: string;
  name: string;
  role?: "CUSTOMER" | "ADMIN";
};

type BackendAddress = {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  createdAt?: string;
};

type BackendOrder = {
  id: string;
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  createdAt: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  items: {
    productId: string;
    productName: string;
    price: number;
    quantity: number;
    size: string;
    color: string;
  }[];
};

type AuthState = {
  user: User | null;
  loading: boolean;
  isMounted: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  loginWithGoogle: (credential: string, remember?: boolean) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (
    patch: Partial<Pick<User, "name" | "email">>,
  ) => Promise<void>;
  addAddress: (a: Omit<Address, "id">) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
  addPaymentMethod: (p: Omit<PaymentMethod, "id">) => void;
  removePaymentMethod: (id: string) => void;
  addOrder: (
    o: Omit<Order, "id" | "date" | "status" | "estimatedDelivery">,
  ) => Order;
};

const AuthCtx = createContext<AuthState | null>(null);

const TOKEN_KEY = "bz_token";

function mapAddress(address: BackendAddress): Address {
  return {
    id: address.id,
    label: "Address",
    fullName: address.fullName,
    line1: address.address,
    line2: "",
    city: address.city,
    postalCode: address.postalCode,
    country: "Sri Lanka",
    phone: address.phone,
  };
}

function mapOrder(order: BackendOrder): Order {
  const status =
    order.status === "SHIPPED"
      ? "Shipped"
      : order.status === "DELIVERED"
        ? "Delivered"
        : "Processing";

  return {
    id: order.id,
    date: order.createdAt,
    status,
    total: order.total,
    items: order.items.map((item) => ({
      productId: item.productId,
      name: item.productName,
      price: item.price,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    })),
    shipping: {
      id: `shipping-${order.id}`,
      label: "Shipping",
      fullName: order.fullName,
      line1: order.address,
      line2: "",
      city: order.city,
      postalCode: order.postalCode,
      country: "Sri Lanka",
      phone: order.phone,
    },
    estimatedDelivery: new Date(
      new Date(order.createdAt).getTime() + 5 * 86400_000,
    ).toISOString(),
  };
}

function mapUser(
  user: BackendUser,
  addresses: BackendAddress[] = [],
  orders: BackendOrder[] = [],
): User {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role ?? "CUSTOMER",
    addresses: addresses.map(mapAddress),
    paymentMethods: [],
    orders: orders.map(mapOrder),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const authRequestId = useRef(0);

  const loadCurrentUser = useCallback(async () => {
    const requestId = ++authRequestId.current;
    try {
      const storedToken =
        localStorage.getItem(TOKEN_KEY) ??
        sessionStorage.getItem(TOKEN_KEY);

      if (!storedToken) {
        setUser(null);
        return;
      }

      const [{ user: backendUser }, { addresses }, { orders }] =
        await Promise.all([
          api.get<{ user: BackendUser }>("/api/users/me"),
          api.get<{ addresses: BackendAddress[] }>("/api/addresses"),
          api.get<{ orders: BackendOrder[] }>("/api/orders"),
        ]);

      if (
        requestId !== authRequestId.current ||
        !localStorage.getItem(TOKEN_KEY) && !sessionStorage.getItem(TOKEN_KEY)
      ) {
        return;
      }
      setUser(mapUser(backendUser, addresses, orders));
    } catch {
      if (requestId !== authRequestId.current) return;
      localStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setIsMounted(true);
    void loadCurrentUser();
  }, [loadCurrentUser]);

  const login: AuthState["login"] = async (
    email,
    password,
    remember = true,
  ) => {
    const response = await api.post<{
      token: string;
      user: BackendUser;
    }>(
      "/api/auth/login",
      {
        email,
        password,
      },
      {
        auth: false,
      },
    );

    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);

    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, response.token);

    let addresses: BackendAddress[] = [];
    let orders: BackendOrder[] = [];
    try {
      const results = await Promise.all([
        api.get<{ addresses: BackendAddress[] }>("/api/addresses"),
        api.get<{ orders: BackendOrder[] }>("/api/orders"),
      ]);
      addresses = results[0].addresses;
      orders = results[1].orders;
    } catch {
      // Continue even if initial addresses/orders fetch fails
    }

    setUser(mapUser(response.user, addresses, orders));
  };

  const loginWithGoogle: AuthState["loginWithGoogle"] = async (
    credential,
    remember = true,
  ) => {
    const response = await api.post<{
      token: string;
      user: BackendUser;
    }>(
      "/api/auth/google",
      { credential },
      { auth: false },
    );

    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(TOKEN_KEY, response.token);

    let addresses: BackendAddress[] = [];
    let orders: BackendOrder[] = [];
    try {
      const results = await Promise.all([
        api.get<{ addresses: BackendAddress[] }>("/api/addresses"),
        api.get<{ orders: BackendOrder[] }>("/api/orders"),
      ]);
      addresses = results[0].addresses;
      orders = results[1].orders;
    } catch {
      // Continue even if initial addresses/orders fetch fails
    }

    setUser(mapUser(response.user, addresses, orders));
  };

  const register: AuthState["register"] = async (
    name,
    email,
    password,
  ) => {
    const response = await api.post<{
      token: string;
      user: BackendUser;
    }>(
      "/api/auth/register",
      {
        name,
        email,
        password,
      },
      {
        auth: false,
      },
    );

    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.setItem(TOKEN_KEY, response.token);

    setUser(mapUser(response.user));
  };

  const logout = () => {
    authRequestId.current += 1;
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const updateProfile: AuthState["updateProfile"] = async (patch) => {
    if (!user) return;

    const response = await api.put<{ user: BackendUser }>(
      "/api/users/me",
      {
        name: patch.name,
        email: patch.email,
      },
    );

    setUser((current) =>
      current
        ? {
            ...current,
            name: response.user.name,
            email: response.user.email,
          }
        : current,
    );
  };

  const addAddress: AuthState["addAddress"] = async (address) => {
    const response = await api.post<{ address: BackendAddress }>(
      "/api/addresses",
      {
        fullName: address.fullName,
        phone: address.phone,
        address: address.line1,
        city: address.city,
        postalCode: address.postalCode,
      },
    );

    setUser((current) =>
      current
        ? {
            ...current,
            addresses: [...current.addresses, mapAddress(response.address)],
          }
        : current,
    );
  };

  const removeAddress: AuthState["removeAddress"] = async (id) => {
    await api.delete(`/api/addresses/${id}`);

    setUser((current) =>
      current
        ? {
            ...current,
            addresses: current.addresses.filter(
              (address) => address.id !== id,
            ),
          }
        : current,
    );
  };

  // Payment methods are still UI-only because the current backend
  // does not have a saved-payment-method endpoint.
  const addPaymentMethod: AuthState["addPaymentMethod"] = (payment) => {
    if (!user) return;

    setUser((current) =>
      current
        ? {
            ...current,
            paymentMethods: [
              ...current.paymentMethods,
              {
                ...payment,
                id: `pm_${Date.now()}`,
              },
            ],
          }
        : current,
    );
  };

  const removePaymentMethod: AuthState["removePaymentMethod"] = (id) => {
    setUser((current) =>
      current
        ? {
            ...current,
            paymentMethods: current.paymentMethods.filter(
              (payment) => payment.id !== id,
            ),
          }
        : current,
    );
  };

  // Orders will be created by the checkout API.
  // Keep this compatibility function for the existing UI.
  const addOrder: AuthState["addOrder"] = (order) => {
    const createdOrder: Order = {
      ...order,
      id: `BZ-${Date.now().toString().slice(-8)}`,
      date: new Date().toISOString(),
      status: "Processing",
      estimatedDelivery: new Date(
        Date.now() + 5 * 86400_000,
      ).toISOString(),
    };

    setUser((current) =>
      current
        ? {
            ...current,
            orders: [createdOrder, ...current.orders],
          }
        : current,
    );

    return createdOrder;
  };

  const value = useMemo<AuthState>(
    () => ({
      user: isMounted ? user : null,
      loading: isMounted ? loading : true,
      isMounted,
      login,
      loginWithGoogle,
      register,
      logout,
      updateProfile,
      addAddress,
      removeAddress,
      addPaymentMethod,
      removePaymentMethod,
      addOrder,
    }),
    [user, loading, isMounted],
  );

  return (
    <AuthCtx.Provider value={value}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthCtx);

  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return ctx;
}

// ---------- Cart ----------
export type CartItem = {
  id?: string;
  productId: string;
  size: string;
  color: string;
  quantity: number;
};

type BackendCartItem = {
  id: string;
  cartId: string;
  productId: string;
  size: string;
  color: string;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  products: Record<string, Product>;
  isLoading: boolean;
  catalogLoaded: boolean;
  refreshCatalog: () => Promise<void>;
  add: (item: CartItem) => Promise<void>;
  remove: (productId: string, size: string, color: string) => Promise<void>;
  setQty: (
    productId: string,
    size: string,
    color: string,
    qty: number,
  ) => Promise<void>;
  clear: () => Promise<void>;
  count: number;
  subtotal: number;
};

const CartCtx = createContext<CartState | null>(null);

function mapCartItem(item: BackendCartItem): CartItem {
  return {
    id: item.id,
    productId: item.productId,
    size: item.size,
    color: item.color,
    quantity: item.quantity,
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();

  const [items, setItems] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Record<string, Product>>({});
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const isLoading = authLoading || (user !== null && loadedUserId !== user.id);

  const refreshCatalog = useCallback(async () => {
    if (!user) {
      setProducts({});
      setCatalogLoaded(false);
      return;
    }

    try {
      const productList = await getProducts();

      const productMap: Record<string, Product> = {};

      for (const product of productList) {
        productMap[product.id] = product;
      }

      setProducts(productMap);
      setCatalogLoaded(true);
    } catch (error) {
      console.error("Failed to load products for cart:", error);
    }
  }, [user]);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const loadCart = useCallback(async () => {
    if (authLoading) return;

    if (!user) {
      setItems([]);
      setLoadedUserId(null);
      return;
    }

    try {
      const response = await api.get<{
        cart: {
          items: BackendCartItem[];
        };
      }>("/api/cart");

      setItems(response.cart.items.map(mapCartItem));
    } catch (error) {
      console.error("Failed to load cart:", error);
    } finally {
      setLoadedUserId(user.id);
    }
  }, [authLoading, user]);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const add: CartState["add"] = async (item) => {
    if (!user) {
      throw new Error("Please log in to add items to your cart");
    }

    const response = await api.post<{
      item: BackendCartItem;
    }>("/api/cart/items", {
      productId: item.productId,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
    });

    setItems((current) => {
      const mapped = mapCartItem(response.item);

      const existingIndex = current.findIndex(
        (x) =>
          x.productId === mapped.productId &&
          x.size === mapped.size &&
          x.color === mapped.color,
      );

      if (existingIndex === -1) {
        return [...current, mapped];
      }

      const next = [...current];
      next[existingIndex] = mapped;
      return next;
    });
  };

  const remove: CartState["remove"] = async (
    productId,
    size,
    color,
  ) => {
    if (!user) return;

    const item = items.find(
      (x) =>
        x.productId === productId &&
        x.size === size &&
        x.color === color,
    );

    if (!item?.id) return;

    await api.delete(`/api/cart/items/${item.id}`);

    setItems((current) =>
      current.filter(
        (x) =>
          !(
            x.productId === productId &&
            x.size === size &&
            x.color === color
          ),
      ),
    );
  };

  const setQty: CartState["setQty"] = async (
    productId,
    size,
    color,
    qty,
  ) => {
    if (!user) return;

    const item = items.find(
      (x) =>
        x.productId === productId &&
        x.size === size &&
        x.color === color,
    );

    if (!item?.id) return;

    if (qty <= 0) {
      await api.delete(`/api/cart/items/${item.id}`);

      setItems((current) =>
        current.filter((x) => x.id !== item.id),
      );

      return;
    }

    const response = await api.put<{
      item: BackendCartItem;
    }>(`/api/cart/items/${item.id}`, {
      quantity: qty,
    });

    const updatedItem = mapCartItem(response.item);

    setItems((current) =>
      current.map((x) =>
        x.id === item.id ? updatedItem : x,
      ),
    );
  };

  const clear: CartState["clear"] = async () => {
    if (!user) {
      setItems([]);
      return;
    }

    await api.delete("/api/cart");
    setItems([]);
  };

  const count = items.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );

  const subtotal = items.reduce((sum, item) => {
    const product = products[item.productId];

    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  return (
    <CartCtx.Provider
      value={{
        items,
        products,
        isLoading,
        catalogLoaded,
        refreshCatalog,
        add,
        remove,
        setQty,
        clear,
        count,
        subtotal,
      }}
    >
      {children}
    </CartCtx.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartCtx);

  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }

  return ctx;
}

// ---------- Wishlist ----------
type BackendWishlistItem = {
  id: string;
  userId: string;
  productId: string;
  createdAt?: string;
};

type WishlistState = {
  ids: string[];
  toggle: (productId: string) => Promise<void>;
  has: (productId: string) => boolean;
  remove: (productId: string) => Promise<void>;
  items: Product[];
};

const WishlistCtx = createContext<WishlistState | null>(null);

export function WishlistProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();

  const [ids, setIds] = useState<string[]>([]);
  const [products, setProducts] = useState<Record<string, Product>>({});

  useEffect(() => {
    if (!user) {
      setProducts({});
      return;
    }

    const loadProducts = async () => {
      try {
        const productList = await getProducts();

        const productMap: Record<string, Product> = {};

        for (const product of productList) {
          productMap[product.id] = product;
        }

        setProducts(productMap);
      } catch (error) {
        console.error(
          "Failed to load products for wishlist:",
          error,
        );
      }
    };

    void loadProducts();
  }, [user]);

  const loadWishlist = useCallback(async () => {
    if (!user) {
      setIds([]);
      return;
    }

    try {
      const response = await api.get<{
        items: BackendWishlistItem[];
      }>("/api/wishlist");

      setIds(response.items.map((item) => item.productId));
    } catch (error) {
      console.error("Failed to load wishlist:", error);
    }
  }, [user]);

  useEffect(() => {
    void loadWishlist();
  }, [loadWishlist]);

  const toggle: WishlistState["toggle"] = async (productId) => {
    if (!user) {
      throw new Error("Please log in to manage your wishlist");
    }

    const response = await api.post<{
      wishListed: boolean;
    }>(`/api/wishlist/${productId}`);

    setIds((current) => {
      if (response.wishListed) {
        return current.includes(productId)
          ? current
          : [...current, productId];
      }

      return current.filter((id) => id !== productId);
    });
  };

  const has = (productId: string) => ids.includes(productId);

  const remove: WishlistState["remove"] = async (productId) => {
    if (!user) return;

    if (!ids.includes(productId)) return;

    await api.post(`/api/wishlist/${productId}`);

    setIds((current) =>
      current.filter((id) => id !== productId),
    );
  };

  const items = ids
    .map((id) => products[id])
    .filter(Boolean);

  return (
    <WishlistCtx.Provider
      value={{
        ids,
        toggle,
        has,
        remove,
        items,
      }}
    >
      {children}
    </WishlistCtx.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistCtx);

  if (!ctx) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }

  return ctx;
}
export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>{children}</WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
