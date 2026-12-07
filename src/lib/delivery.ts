import type { StorefrontSettings } from "@/lib/storefront";

type DeliverySettings = Pick<
  StorefrontSettings,
  "deliveryFee" | "freeDeliveryThreshold" | "freeDeliveryItemThreshold"
>;

export function calculateDeliveryFee(
  subtotal: number,
  itemCount: number,
  settings: DeliverySettings | null | undefined,
) {
  if (!settings) return 0;

  const qualifiesBySubtotal =
    settings.freeDeliveryThreshold > 0 && subtotal >= settings.freeDeliveryThreshold;
  const qualifiesByItemCount =
    settings.freeDeliveryItemThreshold > 0 && itemCount > settings.freeDeliveryItemThreshold;

  return qualifiesBySubtotal || qualifiesByItemCount ? 0 : settings.deliveryFee;
}
