// AtTheTurn — brand tokens + algorithmic theming.
// Extracted verbatim from AtTheTurn-App-v4.jsx — one team color in, a full
// legible theme out, with a WCAG contrast proof.

import type { CSSProperties } from "react";

export const T = {
  steel: "#17191A",
  steelDeep: "#121415",
  surface: "linear-gradient(180deg, #26292B 0%, #1F2224 100%)",
  surfaceFlat: "#212425",
  edge: "rgba(255,253,247,0.07)",
  edgeLit: "rgba(255,253,247,0.13)",
  gold: "#C9A46A",
  goldBright: "#DCBE8B",
  paper: "#FFFDF7",
  iron: "#9A9F9B",
  ironDeep: "#5A5F5C",
  blue: "#3F6DF6",
  fairway: "#1B3A2D",
  red: "#C05B4D",
  redDeep: "#8F3D33",
} as const;

export const cardShadow =
  "0 1px 2px rgba(0,0,0,0.35), 0 4px 14px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,253,247,0.05)";

export const num: CSSProperties = {
  fontVariantNumeric: "tabular-nums",
  fontFeatureSettings: '"tnum" 1',
};

/* SVG noise grain — Record Book materiality (paper scorecard nod) */
export const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E")`;

type RGB = [number, number, number];
type HSL = [number, number, number];

export const hexToRgb = (hex: string): RGB => {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};

export const rgbToHex = ([r, g, b]: RGB): string =>
  "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");

export const rgbToHsl = ([r, g, b]: RGB): HSL => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, sat = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h, sat, l];
};

export const hslToRgb = ([h, sat, l]: HSL): RGB => {
  if (sat === 0) { const v = l * 255; return [v, v, v]; }
  const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat;
  const pp = 2 * l - q;
  const f = (t: number) => {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1 / 6) return pp + (q - pp) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return pp + (q - pp) * (2 / 3 - t) * 6;
    return pp;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
};

export const adjustL = (hex: string, delta: number, satMul = 1): string => {
  const [h, sat, l] = rgbToHsl(hexToRgb(hex));
  return rgbToHex(hslToRgb([h, Math.min(1, sat * satMul), Math.max(0, Math.min(1, l + delta))]));
};

/* WCAG relative luminance + contrast ratio */
export const relLum = (hex: string): number => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (a: string, b: string): number => {
  const [l1, l2] = [relLum(a), relLum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

export interface DerivedTheme {
  base: string;
  tint: string;
  shade: string;
  deep: string;
  onColor: string;
  ratio: number;
  passesAA: boolean;
}

/* Derive the full team theme from one picked color */
export const deriveTheme = (base: string): DerivedTheme => {
  const vsPaper = contrastRatio(base, T.paper);
  const vsDark = contrastRatio(base, "#141210");
  const onColor = vsPaper >= vsDark ? T.paper : "#141210";
  return {
    base,
    tint: adjustL(base, 0.1, 1.05),
    shade: adjustL(base, -0.08),
    deep: adjustL(base, -0.16),
    onColor,
    ratio: Math.max(vsPaper, vsDark),
    passesAA: Math.max(vsPaper, vsDark) >= 4.5,
  };
};

export const SCHOOL_COLORS = ["#7A1F2B", "#14367B", "#1B5E20", "#4A148C", "#B23A00", "#0E5A5A", "#1A1C1D"];
