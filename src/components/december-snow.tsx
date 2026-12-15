import { useEffect, useState } from "react";

type Snowflake = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  drift: number;
  gold: boolean;
};

const FLAKES: Snowflake[] = Array.from({ length: 34 }, (_, index) => {
  const seed = (index * 37 + 13) % 100;
  const seed2 = (index * 53 + 7) % 100;
  return {
    id: index,
    left: (index * 2.95 + (seed % 4)) % 100,
    size: 4 + (seed % 7),
    duration: 9 + (seed2 % 9),
    delay: -((seed * 0.14) % 14),
    opacity: 0.45 + ((seed % 40) / 100),
    drift: ((seed2 % 40) - 20),
    gold: index % 7 === 0,
  };
});

/**
 * Returns true between December 15 and December 31 (inclusive) every year in Asia/Colombo time.
 */
function isHolidaySnowWindow(now = new Date()): boolean {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Colombo",
      month: "numeric",
      day: "numeric",
    }).formatToParts(now);
    const month = Number(parts.find((part) => part.type === "month")?.value);
    const day = Number(parts.find((part) => part.type === "day")?.value);
    return month === 12 && day >= 15 && day <= 31;
  } catch {
    return now.getMonth() === 11 && now.getDate() >= 15 && now.getDate() <= 31;
  }
}

/**
 * Lightweight, pointer-transparent snowfall overlay shown from Dec 15 to Dec 31 each year.
 * Uses CSS transforms only and disables automatically for reduced-motion preferences.
 */
export function DecemberSnow() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (isHolidaySnowWindow() && !reducedMotion) {
      setEnabled(true);
    }
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="bz-snow-layer pointer-events-none fixed inset-0 z-40 overflow-hidden select-none"
    >
      {FLAKES.map((flake) => (
        <span
          key={flake.id}
          className={`bz-snowflake ${flake.gold ? "bz-snowflake-gold" : ""}`}
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            ["--bz-drift" as string]: `${flake.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
