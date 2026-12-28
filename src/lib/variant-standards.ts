export const STANDARD_SIZES = [
  "XS", "S", "M", "L", "XL", "XXL", "3XL",
  "28", "30", "32", "34", "36", "38",
  "2Y", "4Y", "6Y", "8Y", "10Y", "12Y",
  "Free Size",
] as const;

const SIZE_ALIASES: Record<string, string> = {
  xs: "XS", "x-small": "XS", "extra small": "XS",
  s: "S", small: "S",
  m: "M", med: "M", medium: "M",
  l: "L", large: "L",
  xl: "XL", "x-large": "XL", "extra large": "XL",
  xxl: "XXL", "2xl": "XXL",
  xxxl: "3XL", "3xl": "3XL",
  free: "Free Size", "free size": "Free Size", freesize: "Free Size",
  "one size": "Free Size", onesize: "Free Size", os: "Free Size",
};

export const STANDARD_COLORS = [
  { name: "Black", hex: "#111111" },
  { name: "White", hex: "#ffffff" },
  { name: "Grey", hex: "#9ca3af" },
  { name: "Charcoal", hex: "#374151" },
  { name: "Navy", hex: "#1e3a8a" },
  { name: "Blue", hex: "#2563eb" },
  { name: "Sky Blue", hex: "#38bdf8" },
  { name: "Green", hex: "#15803d" },
  { name: "Olive", hex: "#4d7c0f" },
  { name: "Khaki", hex: "#c3b091" },
  { name: "Beige", hex: "#e7d8c3" },
  { name: "Cream", hex: "#fef3c7" },
  { name: "Brown", hex: "#78350f" },
  { name: "Maroon", hex: "#7f1d1d" },
  { name: "Red", hex: "#dc2626" },
  { name: "Pink", hex: "#ec4899" },
  { name: "Yellow", hex: "#facc15" },
  { name: "Gold", hex: "#d4af37" },
  { name: "Purple", hex: "#7e22ce" },
  { name: "Orange", hex: "#ea580c" },
  { name: "Default", hex: "#d4d4cd" },
] as const;

const COLOR_ALIASES: Record<string, string> = {
  ...Object.fromEntries(STANDARD_COLORS.map((c) => [c.name.toLowerCase(), c.name])),
  gray: "Grey",
  "dark blue": "Navy",
  "navy blue": "Navy",
  "off white": "Cream",
  "off-white": "Cream",
  "light blue": "Sky Blue",
};

export function normalizeStandardSize(raw: string, fallback = "Free Size"): string {
  const cleaned = raw.trim().replace(/\s+/g, " ");
  if (!cleaned) return fallback;
  const alias = SIZE_ALIASES[cleaned.toLowerCase()];
  if (alias) return alias;
  if (/^\d{1,2}y$/i.test(cleaned)) return cleaned.toUpperCase();
  if (/^\d{1,3}$/.test(cleaned)) return cleaned;
  if (cleaned.length <= 4 && /^[a-z0-9]+$/i.test(cleaned)) return cleaned.toUpperCase();
  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function normalizeStandardColor(raw: string, fallback = "Default"): string {
  const cleaned = raw.trim().replace(/\s+/g, " ");
  if (!cleaned) return fallback;
  return (
    COLOR_ALIASES[cleaned.toLowerCase()] ??
    cleaned.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase())
  );
}
