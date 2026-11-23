import { createContext, useContext } from "react";
import type { StorefrontData } from "@/lib/storefront";

export type StorefrontState = {
  data: StorefrontData | null;
  loading: boolean;
  error: string;
};

export type StorefrontContextValue = StorefrontState & {
  refresh: () => Promise<boolean>;
};

export const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function useStorefrontData() {
  const value = useContext(StorefrontContext);
  if (!value) throw new Error("useStorefrontData must be used within StorefrontProvider");
  return value;
}
