import type { CartItem } from "@/lib/store";

const PENDING_CART_ITEM_KEY = "brandzone.pendingCartItem";
const CART_FLOW_MESSAGE_KEY = "brandzone.cartFlowMessage";

export type PendingCartItem = {
  item: CartItem;
  productPath: string;
};

export function savePendingCartItem(item: CartItem, productPath: string) {
  sessionStorage.setItem(
    PENDING_CART_ITEM_KEY,
    JSON.stringify({
      item: {
        productId: item.productId,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
      },
      productPath,
    }),
  );
}

export function getPendingCartItem(): PendingCartItem | null {
  const serialized = sessionStorage.getItem(PENDING_CART_ITEM_KEY);
  if (!serialized) return null;

  try {
    const pending: unknown = JSON.parse(serialized);
    if (typeof pending !== "object" || pending === null || !("item" in pending)) {
      throw new Error("Invalid saved purchase details");
    }

    const item = pending.item;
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
      item.quantity > 0 &&
      "productPath" in pending &&
      typeof pending.productPath === "string" &&
      pending.productPath.startsWith("/product/") &&
      !pending.productPath.startsWith("//")
    ) {
      return {
        item: {
          productId: item.productId,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        },
        productPath: pending.productPath,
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

export function saveCartFlowMessage(message: string) {
  sessionStorage.setItem(CART_FLOW_MESSAGE_KEY, message);
}

export function takeCartFlowMessage() {
  const message = sessionStorage.getItem(CART_FLOW_MESSAGE_KEY);
  if (message) sessionStorage.removeItem(CART_FLOW_MESSAGE_KEY);
  return message ?? "";
}
