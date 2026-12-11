import type { CartItem } from "@/lib/store";

const PENDING_CART_ITEM_KEY = "brandzone.pendingCartItem";

export function savePendingCartItem(item: CartItem) {
  sessionStorage.setItem(
    PENDING_CART_ITEM_KEY,
    JSON.stringify({
      productId: item.productId,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
    }),
  );
}

export function getPendingCartItem(): CartItem | null {
  const serialized = sessionStorage.getItem(PENDING_CART_ITEM_KEY);
  if (!serialized) return null;

  try {
    const item: unknown = JSON.parse(serialized);
    if (
      typeof item === "object" &&
      item !== null &&
      "productId" in item &&
      typeof item.productId === "string" &&
      item.productId.length > 0 &&
      "size" in item &&
      typeof item.size === "string" &&
      "color" in item &&
      typeof item.color === "string" &&
      "quantity" in item &&
      typeof item.quantity === "number" &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
    ) {
      return {
        productId: item.productId,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
      };
    }
  } catch {
    sessionStorage.removeItem(PENDING_CART_ITEM_KEY);
    throw new Error("Saved purchase details are invalid. Please try again.");
  }

  sessionStorage.removeItem(PENDING_CART_ITEM_KEY);
  throw new Error("Saved purchase details are invalid. Please try again.");
}

export function clearPendingCartItem() {
  sessionStorage.removeItem(PENDING_CART_ITEM_KEY);
}
