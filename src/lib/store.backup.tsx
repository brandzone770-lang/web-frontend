import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/lib/catalog";

const ALL_PRODUCTS: Product[] = [];

// ---------- Auth ----------
export type User = {
  id: string;
  email: string;
  name: string;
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
  items: { productId: string; name: string; price: number; quantity: number; size: string; color: string }[];
  shipping: Address;
  estimatedDelivery: string;
};

type AuthState = {
  user: User | null;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (patch: Partial<Pick<User, "name" | "email">>) => void;
  addAddress: (a: Omit<Address, "id">) => void;
  removeAddress: (id: string) => void;
  addPaymentMethod: (p: Omit<PaymentMethod, "id">) => void;
  removePaymentMethod: (id: string) => void;
  addOrder: (o: Omit<Order, "id" | "date" | "status" | "estimatedDelivery">) => Order;
};

const AuthCtx = createContext<AuthState | null>(null);

const USERS_KEY = "bz_users";
const SESSION_KEY = "bz_session";

type StoredUser = User & { password: string };

const loadUsers = (): StoredUser[] => {
  if (typeof localStorage === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]"); } catch { return []; }
};
const saveUsers = (us: StoredUser[]) => localStorage.setItem(USERS_KEY, JSON.stringify(us));

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const sid = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    if (!sid) return;
    const us = loadUsers();
    const found = us.find((u) => u.id === sid);
    if (found) {
      const { password: _pw, ...rest } = found;
      setUser(rest);
    }
  }, []);

  const persistUser = useCallback((updater: (u: StoredUser) => StoredUser) => {
    setUser((current) => {
      if (!current) return current;
      const us = loadUsers();
      const idx = us.findIndex((x) => x.id === current.id);
      if (idx === -1) return current;
      us[idx] = updater(us[idx]);
      saveUsers(us);
      const { password: _pw, ...rest } = us[idx];
      return rest;
    });
  }, []);

  const login: AuthState["login"] = async (email, password, remember = true) => {
    const us = loadUsers();
    const found = us.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!found) throw new Error("Invalid email or password");
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(SESSION_KEY, found.id);
    const { password: _pw, ...rest } = found;
    setUser(rest);
  };

  const register: AuthState["register"] = async (name, email, password) => {
    const us = loadUsers();
    if (us.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("An account with this email already exists");
    }
    const newUser: StoredUser = {
      id: `u_${Date.now()}`,
      email, name, password,
      addresses: [], paymentMethods: [], orders: [],
    };
    us.push(newUser);
    saveUsers(us);
    localStorage.setItem(SESSION_KEY, newUser.id);
    const { password: _pw, ...rest } = newUser;
    setUser(rest);
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  const updateProfile: AuthState["updateProfile"] = (patch) =>
    persistUser((u) => ({ ...u, ...patch }));

  const addAddress: AuthState["addAddress"] = (a) =>
    persistUser((u) => ({ ...u, addresses: [...u.addresses, { ...a, id: `a_${Date.now()}` }] }));

  const removeAddress: AuthState["removeAddress"] = (id) =>
    persistUser((u) => ({ ...u, addresses: u.addresses.filter((x) => x.id !== id) }));

  const addPaymentMethod: AuthState["addPaymentMethod"] = (p) =>
    persistUser((u) => ({ ...u, paymentMethods: [...u.paymentMethods, { ...p, id: `pm_${Date.now()}` }] }));

  const removePaymentMethod: AuthState["removePaymentMethod"] = (id) =>
    persistUser((u) => ({ ...u, paymentMethods: u.paymentMethods.filter((x) => x.id !== id) }));

  const addOrder: AuthState["addOrder"] = (o) => {
    const order: Order = {
      ...o,
      id: `BZ-${Date.now().toString().slice(-8)}`,
      date: new Date().toISOString(),
      status: "Processing",
      estimatedDelivery: new Date(Date.now() + 5 * 86400_000).toISOString(),
    };
    persistUser((u) => ({ ...u, orders: [order, ...u.orders] }));
    return order;
  };

  const value = useMemo<AuthState>(
    () => ({ user, login, register, logout, updateProfile, addAddress, removeAddress, addPaymentMethod, removePaymentMethod, addOrder }),
    [user, persistUser],
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

// ---------- Cart ----------
export type CartItem = {
  productId: string;
  size: string;
  color: string;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (productId: string, size: string, color: string) => void;
  setQty: (productId: string, size: string, color: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotal: number;
};

const CartCtx = createContext<CartState | null>(null);
const CART_KEY = "bz_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const add: CartState["add"] = (item) => {
    setItems((cur) => {
      const idx = cur.findIndex((x) => x.productId === item.productId && x.size === item.size && x.color === item.color);
      if (idx === -1) return [...cur, item];
      const next = [...cur];
      next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
      return next;
    });
  };

  const remove: CartState["remove"] = (productId, size, color) =>
    setItems((cur) => cur.filter((x) => !(x.productId === productId && x.size === size && x.color === color)));

  const setQty: CartState["setQty"] = (productId, size, color, qty) =>
    setItems((cur) =>
      cur
        .map((x) =>
          x.productId === productId && x.size === size && x.color === color ? { ...x, quantity: Math.max(0, qty) } : x,
        )
        .filter((x) => x.quantity > 0),
    );

  const clear = () => setItems([]);

  const count = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((s, i) => {
    const p = ALL_PRODUCTS.find((x) => x.id === i.productId);
    return s + (p ? p.price * i.quantity : 0);
  }, 0);

  return <CartCtx.Provider value={{ items, add, remove, setQty, clear, count, subtotal }}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

// ---------- Wishlist ----------
type WishlistState = {
  ids: string[];
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
  remove: (productId: string) => void;
  items: Product[];
};

const WishlistCtx = createContext<WishlistState | null>(null);
const WL_KEY = "bz_wishlist";

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(WL_KEY);
      if (raw) setIds(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(WL_KEY, JSON.stringify(ids));
  }, [ids]);

  const toggle = (id: string) =>
    setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const has = (id: string) => ids.includes(id);
  const remove = (id: string) => setIds((cur) => cur.filter((x) => x !== id));
  const items = ids.map((id) => ALL_PRODUCTS.find((p) => p.id === id)).filter(Boolean) as Product[];

  return <WishlistCtx.Provider value={{ ids, toggle, has, remove, items }}>{children}</WishlistCtx.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistCtx);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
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
