export function BrandLogo({
  variant = "light",
  className = "",
  size = "default",
  showIcon = true,
  showText = true,
  logoUrl,
  storeName = "Brand Zone",
}: {
  variant?: "light" | "dark";
  className?: string;
  size?: "sm" | "default" | "lg" | "xl";
  showIcon?: boolean;
  showText?: boolean;
  logoUrl?: string;
  storeName?: string;
}) {
  const iconSizes = {
    sm: "h-8 w-auto max-w-10",
    default: "h-10 w-auto max-w-12",
    lg: "h-12 w-auto max-w-14",
    xl: "h-14 w-auto max-w-16",
  };

  const textSizes = {
    sm: "text-lg tracking-tight",
    default: "text-xl md:text-2xl tracking-tight",
    lg: "text-2xl md:text-3xl tracking-tight",
    xl: "text-3xl md:text-4xl tracking-tight",
  };
  const logoSize = logoUrl
    ? size === "xl"
      ? "h-14 w-auto max-w-[14rem]"
      : size === "lg"
        ? "h-12 w-auto max-w-[12rem]"
        : "h-10 w-auto max-w-[10rem]"
    : iconSizes[size];

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none font-display leading-none ${className}`}
    >
      {showIcon && (
        <img
          src={logoUrl || "/brand-logo.png"}
          alt={storeName}
          className={`${logoSize} object-contain shrink-0`}
        />
      )}
      {showText && !logoUrl && (
        <span className={`font-black uppercase leading-none ${textSizes[size]}`}>
          {storeName.trim().toLowerCase() === "brand zone" ? (
            <>
              <span className={variant === "dark" ? "text-white" : "text-[#111111]"}>BRAND</span>
              <span className="text-[#FFD000] ml-1.5">ZONE</span>
            </>
          ) : (
            <span className={variant === "dark" ? "text-white" : "text-[#111111]"}>
              {storeName}
            </span>
          )}
        </span>
      )}
      {showText && logoUrl && <span className="sr-only">{storeName}</span>}
    </span>
  );
}
