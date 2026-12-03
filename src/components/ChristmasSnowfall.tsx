"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function isChristmasSeason(now: Date = new Date()): boolean {
  const month = now.getMonth() + 1; // 1-12
  const day = now.getDate();
  // Auto-starts every year from December 1 (12-01) to December 31 (12-31)
  return month === 12 && day >= 1 && day <= 31;
}

export function isSeasonalEffectsAllowed(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const val =
      localStorage.getItem("frametoque_seasonal_effects") ??
      localStorage.getItem("framebooks_seasonal_effects");
    if (val === "false") return false;
  } catch {}
  return true;
}

function buildSnowTileUri(
  size: number,
  colorHex: string,
  flakes: ReadonlyArray<readonly [cx: number, cy: number, r: number, opacity: number]>
): string {
  const circles = flakes
    .map(
      ([cx, cy, r, opacity]) =>
        `<circle cx='${cx}' cy='${cy}' r='${r}' fill='${colorHex}' fill-opacity='${opacity}'/>`
    )
    .join("");
  return `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}'>${circles}</svg>`
  )}")`;
}

const LAYER_1_FLAKES = [
  [64, 52, 1.5, 0.34],
  [248, 128, 2.1, 0.48],
  [136, 274, 1.7, 0.42],
  [352, 344, 1.4, 0.3],
] as const;

const LAYER_2_FLAKES = [
  [104, 88, 2.7, 0.65],
  [392, 236, 3.2, 0.72],
  [216, 452, 2.4, 0.56],
] as const;

const TILES = {
  dark: {
    layer1: buildSnowTileUri(420, "#ffffff", LAYER_1_FLAKES),
    layer2: buildSnowTileUri(560, "#ffffff", LAYER_2_FLAKES),
  },
  light: {
    layer1: buildSnowTileUri(420, "#8cb9e1", LAYER_1_FLAKES),
    layer2: buildSnowTileUri(560, "#8cb9e1", LAYER_2_FLAKES),
  },
} as const;

interface ChristmasSnowfallProps {
  tone?: "auto" | "light" | "dark";
  className?: string;
}

export function ChristmasSnowfall({
  tone = "auto",
  className = "z-[9999]",
}: ChristmasSnowfallProps = {}) {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState<boolean>(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = (allowed: boolean) => {
      setEnabled(!motionQuery.matches && isChristmasSeason() && allowed);
    };

    const checkState = () => update(isSeasonalEffectsAllowed());

    checkState();

    const handleToggle = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      if (typeof custom.detail === "boolean") {
        update(custom.detail);
      } else {
        checkState();
      }
    };

    window.addEventListener("seasonal-effects:change", handleToggle);
    window.addEventListener("storage", checkState);
    motionQuery.addEventListener("change", checkState);
    return () => {
      window.removeEventListener("seasonal-effects:change", handleToggle);
      window.removeEventListener("storage", checkState);
      motionQuery.removeEventListener("change", checkState);
    };
  }, []);

  if (!enabled) return null;

  const isLightRoute = pathname?.startsWith("/rentals") ?? false;
  const isDark =
    tone === "dark" ? true : tone === "light" ? false : !isLightRoute;
  const tiles = isDark ? TILES.dark : TILES.light;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 overflow-hidden select-none ${className}`}
      style={{ contain: "strict", opacity: isDark ? 1 : 0.75 }}
    >
      <div
        className="ft-snow-layer-1 absolute -left-6 -right-6 bottom-0"
        style={{
          top: "-420px",
          backgroundImage: tiles.layer1,
          backgroundSize: "420px 420px",
          backgroundRepeat: "repeat",
        }}
      />
      <div
        className="ft-snow-layer-2 absolute -left-6 -right-6 bottom-0"
        style={{
          top: "-560px",
          backgroundImage: tiles.layer2,
          backgroundSize: "560px 560px",
          backgroundRepeat: "repeat",
        }}
      />
    </div>
  );
}

export default ChristmasSnowfall;
