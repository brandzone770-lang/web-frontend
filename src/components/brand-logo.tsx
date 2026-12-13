export function BrandLogo({
  variant = "light",
  className = "",
  size = "default",
  showIcon = true,
  showText = true,
}: {
  variant?: "light" | "dark";
  className?: string;
  size?: "sm" | "default" | "lg" | "xl";
  showIcon?: boolean;
  showText?: boolean;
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

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none font-display leading-none ${className}`}
    >
      {showIcon && (
        <img
          src="/brand-logo.png"
          alt="Brand Zone"
          className={`${iconSizes[size]} object-contain shrink-0`}
        />
      )}
      {showText && (
        <span className={`font-black uppercase leading-none ${textSizes[size]}`}>
          <span className={variant === "dark" ? "text-white" : "text-[#111111]"}>BRAND</span>
          <span className="text-[#FFD000] ml-1.5">ZONE</span>
        </span>
      )}
    </span>
  );
}
