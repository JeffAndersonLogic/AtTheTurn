// AtTheTurn — shared UI primitives. Extracted verbatim from AtTheTurn-App-v4.jsx.

import type { CSSProperties, InputHTMLAttributes, MouseEvent, ReactNode } from "react";
import { T, cardShadow, num } from "../../lib/theme";
import type { DerivedTheme } from "../../lib/theme";
import { PARS, stripColor } from "../../lib/scoring";
import type { HoleScores } from "../../lib/scoring";

export const h2: CSSProperties = { fontFamily: "Manrope", fontWeight: 800, fontSize: 22, letterSpacing: "-0.025em", margin: 0, color: T.paper, lineHeight: 1.15 };
export const label: CSSProperties = { fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: T.ironDeep, display: "block", marginBottom: 6 };

export const Eyebrow = ({ children }: { children: ReactNode }) => (
  <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 10.5, letterSpacing: "0.18em", color: T.gold, textTransform: "uppercase", marginBottom: 7 }}>
    {children}
  </div>
);

export const SectionLabel = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "20px 0 10px", ...style }}>
    <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.16em", color: T.ironDeep, textTransform: "uppercase", whiteSpace: "nowrap" }}>{children}</span>
    <span style={{ flex: 1, height: 1, background: "linear-gradient(90deg, rgba(255,253,247,0.09), transparent)" }} />
  </div>
);

export const Card = ({ children, style, onClick, className }: { children: ReactNode; style?: CSSProperties; onClick?: () => void; className?: string }) => (
  <div onClick={onClick} className={className}
    style={{
      background: T.surface, border: `1px solid ${T.edge}`, borderRadius: 14,
      padding: 16, boxShadow: cardShadow, ...style,
    }}>
    {children}
  </div>
);

export type ChipTone = "live" | "done" | "next";

export const Chip = ({ children, tone }: { children: ReactNode; tone: ChipTone }) => {
  const tones: Record<ChipTone, { bg: string; fg: string; dot: string; ring: string; pulse?: boolean }> = {
    live: { bg: "rgba(201,164,106,0.12)", fg: T.goldBright, dot: T.gold, ring: "rgba(201,164,106,0.35)", pulse: true },
    done: { bg: "rgba(27,58,45,0.55)", fg: "#A3CBB6", dot: "#7FB496", ring: "rgba(127,180,150,0.25)" },
    next: { bg: "rgba(63,109,246,0.12)", fg: "#A7BCFA", dot: T.blue, ring: "rgba(63,109,246,0.3)" },
  };
  const tones_ = tones[tone];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 7, background: tones_.bg, color: tones_.fg,
      fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", padding: "4px 11px", borderRadius: 99,
      border: `1px solid ${tones_.ring}`, textTransform: "uppercase",
    }}>
      <span className={tones_.pulse ? "att-pulse" : ""} style={{ width: 6, height: 6, borderRadius: 99, background: tones_.dot }} />
      {children}
    </span>
  );
};

export const Btn = ({ children, onClick, primary, small, style }: {
  children: ReactNode; onClick?: (e: MouseEvent<HTMLButtonElement>) => void; primary?: boolean; small?: boolean; style?: CSSProperties;
}) => (
  <button onClick={onClick} className="att-press"
    style={{
      fontFamily: "Inter", fontWeight: 600, fontSize: small ? 12.5 : 14, cursor: "pointer",
      padding: small ? "7px 14px" : "12px 20px", borderRadius: 9,
      border: primary ? "1px solid rgba(255,253,247,0.14)" : `1px solid rgba(255,253,247,0.16)`,
      background: primary ? `linear-gradient(180deg, ${T.goldBright} 0%, ${T.gold} 85%)` : "rgba(255,253,247,0.03)",
      color: primary ? "#141210" : T.paper,
      boxShadow: primary ? "0 1px 2px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.28)" : "inset 0 1px 0 rgba(255,253,247,0.05)",
      transition: "filter .15s ease, transform .1s ease", ...style,
    }}>
    {children}
  </button>
);

export const Input = (props: InputHTMLAttributes<HTMLInputElement>) => (
  <input {...props}
    style={{
      background: T.steelDeep, border: `1px solid rgba(255,253,247,0.12)`, borderRadius: 9,
      color: T.paper, padding: "11px 13px", fontSize: 14, fontFamily: "Inter", width: "100%",
      boxSizing: "border-box", outline: "none", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.35)", ...props.style,
    }} />
);

export const Avatar = ({ first, last, theme, size = 42 }: { first: string; last: string; theme: DerivedTheme; size?: number }) => (
  <div style={{
    width: size, height: size, borderRadius: 99, flexShrink: 0,
    background: `linear-gradient(145deg, ${theme.base} 0%, ${theme.deep} 120%)`,
    boxShadow: `inset 0 1px 0 rgba(255,253,247,0.18), 0 1px 3px rgba(0,0,0,0.4)`,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "Manrope", fontWeight: 800, fontSize: size * 0.34, color: theme.onColor, letterSpacing: "0.02em",
  }}>
    {first[0]}{last[0]}
  </div>
);

/* Skeleton primitives — shown during simulated first boot */
export const Skel = ({ w = "100%", h = 14, r = 7, style }: { w?: number | string; h?: number; r?: number; style?: CSSProperties }) => (
  <div className="att-shimmer" style={{ width: w, height: h, borderRadius: r, ...style }} />
);

export const SkeletonMatchDay = () => (
  <div>
    <Skel w={90} h={11} style={{ marginBottom: 10 }} />
    <Skel w={180} h={24} style={{ marginBottom: 18 }} />
    <Skel h={92} r={16} style={{ marginBottom: 16 }} />
    {[0, 1, 2, 3, 4].map((i) => <Skel key={i} h={64} r={14} style={{ marginBottom: 9 }} />)}
  </div>
);

/* Hole strip — the whole round at a glance, TV-coverage style */
export const HoleStrip = ({ holeScores }: { holeScores: HoleScores }) => (
  <div style={{ display: "flex", gap: 3, marginTop: 5 }}>
    {PARS.map((par, i) => {
      const hs = holeScores[i + 1];
      const c = stripColor(hs.strokes, par);
      return (
        <span key={i} style={{
          width: 9, height: 9, borderRadius: 2.5,
          background: c ?? "transparent",
          border: c ? "none" : "1px solid rgba(255,253,247,0.1)",
          transition: "background .25s ease",
        }} />
      );
    })}
  </div>
);

/* Custom empty-state illustration — a drawn flag, not a stock icon */
export const EmptyFairway = () => (
  <svg width="120" height="84" viewBox="0 0 120 84" fill="none" aria-hidden="true" style={{ margin: "0 auto", display: "block" }}>
    <ellipse cx="60" cy="70" rx="44" ry="8" stroke="rgba(255,253,247,0.12)" strokeWidth="1.5" />
    <ellipse cx="60" cy="70" rx="20" ry="4" stroke="rgba(255,253,247,0.18)" strokeWidth="1.5" />
    <line x1="60" y1="70" x2="60" y2="14" stroke="#C9A46A" strokeWidth="2" strokeLinecap="round" />
    <path d="M60 14 L88 22 L60 30 Z" fill="rgba(201,164,106,0.25)" stroke="#C9A46A" strokeWidth="1.75" strokeLinejoin="round" />
    <circle cx="60" cy="70" r="2.5" fill="#C9A46A" />
  </svg>
);

export { num };
