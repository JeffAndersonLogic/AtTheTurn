import { useState, useRef, useEffect, useLayoutEffect } from "react";

/* ============================================================
   AtTheTurn — v4 · Role-Based Views (Coach vs Parent)
   Adds to v2: FLIP-animated leaderboard, hole-strip data viz,
   season W/L bars, algorithmic school theming with WCAG
   contrast proof, paper-grain materiality, skeleton boot
   states, custom empty-state illustration, score tick motion.
   Adds to v3: coach/parent role model with a demo switcher.
   Coach: all 5 tabs, full edit, Close Season.
   Parent: Match Day (score entry ONLY for linked players),
   Schedule (view + claim snacks), Records (read-only).
   When Firebase Auth lands, `role` + `currentParent` come from
   the signed-in account instead of the demo switcher.
   ============================================================ */

/* ---------- Brand tokens ---------- */
const T = {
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
};

const cardShadow = "0 1px 2px rgba(0,0,0,0.35), 0 4px 14px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,253,247,0.05)";
const num = { fontVariantNumeric: "tabular-nums", fontFeatureSettings: '"tnum" 1' };

/* SVG noise grain — Record Book materiality (paper scorecard nod) */
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E")`;

/* ============================================================
   ALGORITHMIC THEMING — one color in, full legible theme out
   ============================================================ */
const hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
};
const rgbToHex = ([r, g, b]) =>
  "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
const rgbToHsl = ([r, g, b]) => {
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
const hslToRgb = ([h, sat, l]) => {
  if (sat === 0) { const v = l * 255; return [v, v, v]; }
  const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat;
  const pp = 2 * l - q;
  const f = (t) => {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1 / 6) return pp + (q - pp) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return pp + (q - pp) * (2 / 3 - t) * 6;
    return pp;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
};
const adjustL = (hex, delta, satMul = 1) => {
  const [h, sat, l] = rgbToHsl(hexToRgb(hex));
  return rgbToHex(hslToRgb([h, Math.min(1, sat * satMul), Math.max(0, Math.min(1, l + delta))]));
};
/* WCAG relative luminance + contrast ratio */
const relLum = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrastRatio = (a, b) => {
  const [l1, l2] = [relLum(a), relLum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};
/* Derive the full team theme from one picked color */
const deriveTheme = (base) => {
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

/* ============================================================
   FLIP — leaderboard rows glide to new positions on re-sort
   ============================================================ */
function useFlip() {
  const nodes = useRef(new Map());
  const prevTops = useRef(new Map());
  useLayoutEffect(() => {
    const current = new Map();
    nodes.current.forEach((node, key) => {
      if (node) current.set(key, node.getBoundingClientRect().top);
    });
    current.forEach((top, key) => {
      const old = prevTops.current.get(key);
      const node = nodes.current.get(key);
      if (old != null && node && Math.abs(old - top) > 1) {
        node.style.transition = "none";
        node.style.transform = `translateY(${old - top}px)`;
        requestAnimationFrame(() => {
          node.style.transition = "transform .5s cubic-bezier(.22,.8,.36,1)";
          node.style.transform = "";
        });
      }
    });
    prevTops.current = current;
  });
  return (key) => (el) => {
    if (el) nodes.current.set(key, el);
    else nodes.current.delete(key);
  };
}

/* Solid swatch colors for the tiny hole strip */
const stripColor = (strokes, par) => {
  if (strokes == null) return null;
  const d = strokes - par;
  if (d <= -2) return T.goldBright;
  if (d === -1) return T.gold;
  if (d === 0) return "rgba(255,253,247,0.35)";
  if (d === 1) return T.red;
  return T.redDeep;
};

/* ---------- Icon system (1.75px stroke, geometric, consistent) ---------- */
const Icon = ({ d, size = 20, filled = false, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"}
    stroke={filled ? "none" : "currentColor"} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"
    style={{ display: "block", ...style }} aria-hidden="true">
    {d}
  </svg>
);

const IconFlag = (p) => <Icon {...p} d={<><path d="M5 21V4" /><path d="M5 4c4.5-2.2 8 2.2 13 0v9c-5 2.2-8.5-2.2-13 0" /></>} />;
const IconUsers = (p) => <Icon {...p} d={<><circle cx="9" cy="8" r="3.25" /><path d="M3.5 20c.6-3.4 2.8-5 5.5-5s4.9 1.6 5.5 5" /><path d="M15.5 5.4a3.25 3.25 0 0 1 0 5.2" /><path d="M17.8 15.3c1.6.7 2.5 2.2 2.7 4.7" /></>} />;
const IconCalendar = (p) => <Icon {...p} d={<><rect x="4" y="5.5" width="16" height="15" rx="2.5" /><path d="M4 10.5h16" /><path d="M8.5 3.5v3.5M15.5 3.5v3.5" /></>} />;
const IconBook = (p) => <Icon {...p} d={<><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17.5H7.5A2.5 2.5 0 0 0 5 22z" /><path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19" /><path d="M9.5 7.5h5.5" /></>} />;
const IconPalette = (p) => <Icon {...p} d={<><path d="M12 21a9 9 0 1 1 8.6-11.7c.6 2-1 3.7-3.1 3.7h-1.8a2.3 2.3 0 0 0-1.8 3.7c.9 1.2.2 4.3-1.9 4.3z" /><circle cx="8" cy="10" r="0.6" fill="currentColor" stroke="none" /><circle cx="12" cy="7.5" r="0.6" fill="currentColor" stroke="none" /><circle cx="16" cy="10" r="0.6" fill="currentColor" stroke="none" /></>} />;
const IconTrophy = (p) => <Icon {...p} d={<><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 5H5.5a0 0 0 0 0 0 0c0 2.6 1.1 4.2 2.9 4.7M16 5h2.5c0 2.6-1.1 4.2-2.9 4.7" /><path d="M12 13v3.5" /><path d="M8.5 20h7M10 16.5h4a0 0 0 0 1 0 0l.6 3.5H9.4z" /></>} />;
const IconPin = (p) => <Icon {...p} d={<><path d="M12 21s6.5-5.7 6.5-11a6.5 6.5 0 1 0-13 0c0 5.3 6.5 11 6.5 11z" /><circle cx="12" cy="9.8" r="2.2" /></>} />;
const IconPlus = (p) => <Icon {...p} d={<path d="M12 5.5v13M5.5 12h13" />} />;
const IconChevron = (p) => <Icon {...p} d={<path d="M8.5 5.5 15 12l-6.5 6.5" />} />;
const IconCheck = (p) => <Icon {...p} d={<path d="M4.5 12.5 10 18 19.5 6.5" />} />;
const IconShield = (p) => <Icon {...p} d={<><path d="M12 2.5 19.5 5v6c0 5-3.2 8.6-7.5 10.5C7.7 19.6 4.5 16 4.5 11V5z" /><path d="M8.8 12l2.2 2.2 4.2-4.6" /></>} />;
/* The turn glyph — a dogleg arrow, the brand mark */
const IconTurn = (p) => <Icon {...p} d={<><path d="M5 19V9.5A4.5 4.5 0 0 1 9.5 5H17" /><path d="M13.5 1.5 17 5l-3.5 3.5" /></>} />;

/* ---------- Mock data (matches schema interfaces — unchanged) ---------- */
const MOCK_TEAM = {
  teamId: "t1",
  schoolName: "Lincoln High School",
  teamName: "Lincoln Girls Golf",
  currentSeason: "2027",
  branding: { primaryColor: "#7A1F2B", secondaryColor: "#C9A46A" },
};

const MOCK_PLAYERS = [
  { playerId: "p1", firstName: "Avery", lastName: "Collins", grade: 12, graduationYear: 2027, parentIds: ["pa1"], active: true },
  { playerId: "p2", firstName: "Maya", lastName: "Torres", grade: 11, graduationYear: 2028, parentIds: ["pa2"], active: true },
  { playerId: "p3", firstName: "Quinn", lastName: "Harper", grade: 10, graduationYear: 2029, parentIds: ["pa3"], active: true },
  { playerId: "p4", firstName: "Riley", lastName: "Okafor", grade: 12, graduationYear: 2027, parentIds: ["pa4"], active: true },
  { playerId: "p5", firstName: "Sophie", lastName: "Lindqvist", grade: 9, graduationYear: 2030, parentIds: ["pa5"], active: true },
  { playerId: "p6", firstName: "Jordan", lastName: "Whitfield", grade: 11, graduationYear: 2028, parentIds: ["pa2"], active: true },
];

const MOCK_PARENTS = [
  { parentId: "pa1", name: "Dan Collins", email: "dcollins@example.com", linkedPlayerIds: ["p1"] },
  { parentId: "pa2", name: "Elena Torres", email: "etorres@example.com", linkedPlayerIds: ["p2", "p6"] },
  { parentId: "pa3", name: "Sam Harper", email: "sharper@example.com", linkedPlayerIds: ["p3"] },
  { parentId: "pa4", name: "Ada Okafor", email: "aokafor@example.com", linkedPlayerIds: ["p4"] },
  { parentId: "pa5", name: "Nils Lindqvist", email: "nlindqvist@example.com", linkedPlayerIds: ["p5"] },
];

/* Demo identity for Parent mode — Elena Torres, linked to two siblings */
const DEMO_PARENT_ID = "pa2";

const PARS = [4, 3, 5, 4, 4, 3, 4, 5, 4];

const mkHoles = (scores) =>
  Object.fromEntries(PARS.map((par, i) => [i + 1, { par, strokes: scores[i] ?? null }]));

const MOCK_MATCHES = [
  {
    matchId: "m1", season: "2027", date: "2027-04-08", opponent: ["Roosevelt"],
    course: { name: "Cedar Ridge GC", teeTime: "3:30 PM" },
    type: "dual", status: "completed", rosterPlayerIds: ["p1", "p2", "p3", "p4", "p5"],
  },
  {
    matchId: "m2", season: "2027", date: "2027-04-15", opponent: ["Westview"],
    course: { name: "Prairie Bend GC", teeTime: "3:45 PM" },
    type: "dual", status: "in_progress", rosterPlayerIds: ["p1", "p2", "p3", "p4", "p6"],
  },
  {
    matchId: "m3", season: "2027", date: "2027-04-22", opponent: ["Kennedy", "Jefferson", "Central"],
    course: { name: "Oak Hollow CC", teeTime: "9:00 AM" },
    type: "invitational", status: "scheduled", rosterPlayerIds: ["p1", "p2", "p3", "p4", "p5", "p6"],
  },
];

const MOCK_ROUNDS = {
  m2: [
    { roundId: "p1", playerId: "p1", playerName: "Avery Collins", holeScores: mkHoles([4, 3, 5, 5, 4, 2]), status: "in_progress", enteredBy: "pa1" },
    { roundId: "p2", playerId: "p2", playerName: "Maya Torres", holeScores: mkHoles([5, 3, 6, 4, 5, 3]), status: "in_progress", enteredBy: "pa2" },
    { roundId: "p3", playerId: "p3", playerName: "Quinn Harper", holeScores: mkHoles([4, 4, 5, 4, 4]), status: "in_progress", enteredBy: "pa3" },
    { roundId: "p4", playerId: "p4", playerName: "Riley Okafor", holeScores: mkHoles([6, 3, 5, 5]), status: "in_progress", enteredBy: "pa4" },
    { roundId: "p6", playerId: "p6", playerName: "Jordan Whitfield", holeScores: mkHoles([4, 3]), status: "in_progress", enteredBy: "pa2" },
  ],
};

const MOCK_SNACKS = {
  m2: [
    { slotId: "s1", label: "Post-match snacks", claimedByName: "Elena Torres" },
    { slotId: "s2", label: "Water / Gatorade", claimedByName: null },
  ],
  m3: [
    { slotId: "s3", label: "Breakfast bars (early tee)", claimedByName: null },
    { slotId: "s4", label: "Post-round snacks", claimedByName: null },
    { slotId: "s5", label: "Cooler + ice", claimedByName: "Dan Collins" },
  ],
};

const MOCK_RECORDS = [
  { recordId: "r1", category: "Lowest 9-hole score", holderName: "Avery Collins", value: 34, seasonSet: "2026" },
  { recordId: "r2", category: "Lowest 18-hole score", holderName: "Casey Bloom", value: 71, seasonSet: "2023" },
  { recordId: "r3", category: "Lowest team dual score", holderName: "Team", value: 158, seasonSet: "2025" },
];

const MOCK_AWARDS = [
  { awardId: "a1", seasonYear: "2026", title: "MVP", playerName: "Avery Collins" },
  { awardId: "a2", seasonYear: "2026", title: "Most Improved", playerName: "Quinn Harper" },
  { awardId: "a3", seasonYear: "2026", title: "Coach's Award", playerName: "Riley Okafor" },
];

const MOCK_SEASONS = [
  { seasonYear: "2026", wins: 9, losses: 3, note: "Conference runner-up" },
  { seasonYear: "2025", wins: 11, losses: 1, note: "State champions" },
];

/* ---------- Score helpers (unchanged) ---------- */
const roundTotals = (holeScores) => {
  let strokes = 0, par = 0, played = 0;
  Object.values(holeScores).forEach((h) => {
    if (h.strokes != null) { strokes += h.strokes; par += h.par; played++; }
  });
  return { strokes, toPar: strokes - par, thru: played };
};

const toParLabel = (n) => (n === 0 ? "E" : n > 0 ? `+${n}` : `${n}`);

const cellColor = (strokes, par) => {
  if (strokes == null) return { bg: "transparent", fg: T.ironDeep, ring: "rgba(255,253,247,0.08)" };
  const d = strokes - par;
  if (d <= -2) return { bg: `linear-gradient(180deg, ${T.goldBright}, ${T.gold})`, fg: T.steel, ring: "transparent" };
  if (d === -1) return { bg: "rgba(201,164,106,0.22)", fg: T.goldBright, ring: "rgba(201,164,106,0.45)" };
  if (d === 0) return { bg: "rgba(255,253,247,0.06)", fg: T.paper, ring: "rgba(255,253,247,0.1)" };
  if (d === 1) return { bg: "rgba(192,91,77,0.22)", fg: "#EBA99E", ring: "rgba(192,91,77,0.4)" };
  return { bg: `linear-gradient(180deg, #A0473B, ${T.redDeep})`, fg: T.paper, ring: "transparent" };
};

/* ---------- Shared UI primitives ---------- */
const Eyebrow = ({ children }) => (
  <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 10.5, letterSpacing: "0.18em", color: T.gold, textTransform: "uppercase", marginBottom: 7 }}>
    {children}
  </div>
);

const SectionLabel = ({ children, style }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "20px 0 10px", ...style }}>
    <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.16em", color: T.ironDeep, textTransform: "uppercase", whiteSpace: "nowrap" }}>{children}</span>
    <span style={{ flex: 1, height: 1, background: "linear-gradient(90deg, rgba(255,253,247,0.09), transparent)" }} />
  </div>
);

const Card = ({ children, style, onClick, className }) => (
  <div onClick={onClick} className={className}
    style={{
      background: T.surface, border: `1px solid ${T.edge}`, borderRadius: 14,
      padding: 16, boxShadow: cardShadow, ...style,
    }}>
    {children}
  </div>
);

const Chip = ({ children, tone }) => {
  const tones = {
    live: { bg: "rgba(201,164,106,0.12)", fg: T.goldBright, dot: T.gold, ring: "rgba(201,164,106,0.35)", pulse: true },
    done: { bg: "rgba(27,58,45,0.55)", fg: "#A3CBB6", dot: "#7FB496", ring: "rgba(127,180,150,0.25)" },
    next: { bg: "rgba(63,109,246,0.12)", fg: "#A7BCFA", dot: T.blue, ring: "rgba(63,109,246,0.3)" },
  }[tone];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 7, background: tones.bg, color: tones.fg,
      fontSize: 10.5, fontWeight: 700, letterSpacing: "0.08em", padding: "4px 11px", borderRadius: 99,
      border: `1px solid ${tones.ring}`, textTransform: "uppercase",
    }}>
      <span className={tones.pulse ? "att-pulse" : ""} style={{ width: 6, height: 6, borderRadius: 99, background: tones.dot }} />
      {children}
    </span>
  );
};

const Btn = ({ children, onClick, primary, small, style }) => (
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

const Input = (props) => (
  <input {...props}
    style={{
      background: T.steelDeep, border: `1px solid rgba(255,253,247,0.12)`, borderRadius: 9,
      color: T.paper, padding: "11px 13px", fontSize: 14, fontFamily: "Inter", width: "100%",
      boxSizing: "border-box", outline: "none", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.35)", ...props.style,
    }} />
);

const Avatar = ({ first, last, theme, size = 42 }) => (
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
const Skel = ({ w = "100%", h = 14, r = 7, style }) => (
  <div className="att-shimmer" style={{ width: w, height: h, borderRadius: r, ...style }} />
);
const SkeletonMatchDay = () => (
  <div>
    <Skel w={90} h={11} style={{ marginBottom: 10 }} />
    <Skel w={180} h={24} style={{ marginBottom: 18 }} />
    <Skel h={92} r={16} style={{ marginBottom: 16 }} />
    {[0, 1, 2, 3, 4].map((i) => <Skel key={i} h={64} r={14} style={{ marginBottom: 9 }} />)}
  </div>
);

/* Hole strip — the whole round at a glance, TV-coverage style */
const HoleStrip = ({ holeScores }) => (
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
const EmptyFairway = () => (
  <svg width="120" height="84" viewBox="0 0 120 84" fill="none" aria-hidden="true" style={{ margin: "0 auto", display: "block" }}>
    <ellipse cx="60" cy="70" rx="44" ry="8" stroke="rgba(255,253,247,0.12)" strokeWidth="1.5" />
    <ellipse cx="60" cy="70" rx="20" ry="4" stroke="rgba(255,253,247,0.18)" strokeWidth="1.5" />
    <line x1="60" y1="70" x2="60" y2="14" stroke="#C9A46A" strokeWidth="2" strokeLinecap="round" />
    <path d="M60 14 L88 22 L60 30 Z" fill="rgba(201,164,106,0.25)" stroke="#C9A46A" strokeWidth="1.75" strokeLinejoin="round" />
    <circle cx="60" cy="70" r="2.5" fill="#C9A46A" />
  </svg>
);

/* ============================================================
   FEATURE 1 — ROSTER MANAGEMENT
   ============================================================ */
function RosterView({ players, setPlayers, parents, setParents, theme }) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ first: "", last: "", grade: "9", parentName: "", parentEmail: "" });

  const addPlayer = () => {
    if (!form.first || !form.last) return;
    const pid = `p${Date.now()}`;
    let parentIds = [];
    if (form.parentName) {
      const paid = `pa${Date.now()}`;
      setParents([...parents, { parentId: paid, name: form.parentName, email: form.parentEmail, linkedPlayerIds: [pid] }]);
      parentIds = [paid];
    }
    setPlayers([...players, {
      playerId: pid, firstName: form.first, lastName: form.last,
      grade: Number(form.grade), graduationYear: 2027 + (12 - Number(form.grade)),
      parentIds, active: true,
    }]);
    setForm({ first: "", last: "", grade: "9", parentName: "", parentEmail: "" });
    setAdding(false);
  };

  return (
    <div className="att-fade">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 18 }}>
        <div>
          <Eyebrow>Roster</Eyebrow>
          <h2 style={h2}>Your program</h2>
          <div style={{ color: T.iron, fontSize: 13, marginTop: 3, ...num }}>
            {players.filter(p => p.active).length} active players · {parents.length} linked parents
          </div>
        </div>
        <Btn primary small onClick={() => setAdding(!adding)}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            {!adding && <IconPlus size={14} />}{adding ? "Cancel" : "Add player"}
          </span>
        </Btn>
      </div>

      {adding && (
        <Card style={{ marginBottom: 14 }} className="att-fade">
          <div style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Input placeholder="First name" value={form.first} onChange={(e) => setForm({ ...form, first: e.target.value })} />
              <Input placeholder="Last name" value={form.last} onChange={(e) => setForm({ ...form, last: e.target.value })} />
            </div>
            <select value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}
              style={{
                background: T.steelDeep, border: "1px solid rgba(255,253,247,0.12)", borderRadius: 9,
                color: T.paper, padding: "11px 13px", fontSize: 14, fontFamily: "Inter",
                boxShadow: "inset 0 1px 3px rgba(0,0,0,0.35)",
              }}>
              {[9, 10, 11, 12].map((g) => <option key={g} value={g}>Grade {g}</option>)}
            </select>
            <Input placeholder="Parent name (optional)" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} />
            <Input placeholder="Parent email" value={form.parentEmail} onChange={(e) => setForm({ ...form, parentEmail: e.target.value })} />
            <Btn primary onClick={addPlayer}>Add to roster</Btn>
          </div>
        </Card>
      )}

      <div style={{ display: "grid", gap: 10 }}>
        {players.filter(p => p.active).map((p) => {
          const linked = parents.filter((pa) => p.parentIds.includes(pa.parentId));
          return (
            <Card key={p.playerId} style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 16px" }}>
              <Avatar first={p.firstName} last={p.lastName} theme={theme} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 15, letterSpacing: "-0.01em" }}>{p.firstName} {p.lastName}</div>
                <div style={{ color: T.iron, fontSize: 12, marginTop: 3, display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", ...num }}>
                  Grade {p.grade} · Class of {p.graduationYear}
                  {linked.length > 0 && (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: T.ironDeep }}>
                      <IconUsers size={12} style={{ display: "inline-block" }} /> {linked.map((l) => l.name).join(", ")}
                    </span>
                  )}
                </div>
              </div>
              <button className="att-press"
                onClick={() => setPlayers(players.map((x) => x.playerId === p.playerId ? { ...x, active: false } : x))}
                style={{
                  background: "none", border: "1px solid rgba(255,253,247,0.1)", borderRadius: 7,
                  color: T.ironDeep, fontSize: 11.5, fontWeight: 600, cursor: "pointer", padding: "5px 10px",
                }}>
                Archive
              </button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================
   FEATURE 2 — LIVE SCORING
   ============================================================ */
function MatchDayView({ matches, rounds, setRounds, theme, booting, role, linkedPlayerIds }) {
  const live = matches.find((m) => m.status === "in_progress");
  const [entryFor, setEntryFor] = useState(null);
  const flipRef = useFlip();
  const canEdit = (r) => role === "coach" || linkedPlayerIds.includes(r.playerId);

  if (booting) return <SkeletonMatchDay />;

  if (!live) return (
    <Card className="att-fade" style={{ textAlign: "center", padding: "40px 20px" }}>
      <EmptyFairway />
      <div style={{ color: T.paper, fontSize: 14.5, fontWeight: 600, marginTop: 14 }}>No match in progress</div>
      <div style={{ color: T.ironDeep, fontSize: 12.5, marginTop: 4 }}>Start one from the Schedule tab.</div>
    </Card>
  );

  const matchRounds = rounds[live.matchId] || [];
  const board = [...matchRounds]
    .map((r) => ({ ...r, ...roundTotals(r.holeScores) }))
    .sort((a, b) => (a.thru === 0 ? 1 : b.thru === 0 ? -1 : a.toPar - b.toPar));

  const teamToPar = board.slice(0, 4).reduce((s, r) => s + r.toPar, 0);

  const setStroke = (roundId, hole, delta) => {
    setRounds({
      ...rounds,
      [live.matchId]: rounds[live.matchId].map((r) => {
        if (r.roundId !== roundId) return r;
        const cur = r.holeScores[hole];
        const next = cur.strokes == null ? cur.par + delta : Math.max(1, cur.strokes + delta);
        return { ...r, holeScores: { ...r.holeScores, [hole]: { ...cur, strokes: next } } };
      }),
    });
  };

  const clearStroke = (roundId, hole) => {
    setRounds({
      ...rounds,
      [live.matchId]: rounds[live.matchId].map((r) =>
        r.roundId === roundId
          ? { ...r, holeScores: { ...r.holeScores, [hole]: { ...r.holeScores[hole], strokes: null } } }
          : r
      ),
    });
  };

  return (
    <div className="att-fade">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 6 }}>
        <div>
          <Eyebrow>Match Day</Eyebrow>
          <h2 style={h2}>vs {live.opponent.join(", ")}</h2>
          <div style={{ color: T.iron, fontSize: 13, marginTop: 3, display: "flex", alignItems: "center", gap: 5 }}>
            <IconPin size={13} style={{ display: "inline-block", color: T.ironDeep }} />
            {live.course.name} · {live.course.teeTime}
          </div>
        </div>
        <Chip tone="live">Live</Chip>
      </div>

      {/* Team score strip — broadcast graphic, the signature element */}
      <div style={{
        margin: "16px 0", borderRadius: 16, overflow: "hidden", position: "relative",
        background: `linear-gradient(135deg, #235240 0%, ${T.fairway} 55%, #142B21 100%)`,
        border: "1px solid rgba(255,253,247,0.1)",
        boxShadow: "0 2px 4px rgba(0,0,0,0.4), 0 10px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,253,247,0.12)",
      }}>
        {/* fairway mow lines */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.5, pointerEvents: "none",
          background: "repeating-linear-gradient(115deg, rgba(255,253,247,0.03) 0 16px, transparent 16px 32px)",
        }} />
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${T.gold}, rgba(201,164,106,0.15))` }} />
        <div style={{ position: "relative", padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 10.5, letterSpacing: "0.16em", color: "rgba(255,253,247,0.55)", textTransform: "uppercase", fontWeight: 700 }}>
              Team score · top 4 count
            </div>
            <div key={teamToPar} className="att-tick"
              style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 42, letterSpacing: "-0.03em", color: T.paper, lineHeight: 1.05, marginTop: 2, ...num }}>
              {toParLabel(teamToPar)}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 19, color: T.goldBright, ...num }}>
              {board.filter((r) => r.thru > 0).length}<span style={{ color: "rgba(255,253,247,0.35)", fontWeight: 700 }}> / {board.length}</span>
            </div>
            <div style={{ color: "rgba(255,253,247,0.5)", fontSize: 11, letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600 }}>on course</div>
          </div>
        </div>
      </div>

      {/* Live leaderboard */}
      <div style={{ display: "grid", gap: 9 }}>
        {board.map((r, i) => {
          const leader = i === 0 && r.thru > 0;
          return (
            <div key={r.roundId} ref={flipRef(r.roundId)} style={{ willChange: "transform" }}>
              <Card className={canEdit(r) ? "att-hover" : undefined}
                onClick={() => canEdit(r) && setEntryFor(entryFor === r.roundId ? null : r.roundId)}
                style={{
                  display: "flex", alignItems: "center", gap: 13, cursor: canEdit(r) ? "pointer" : "default", padding: "12px 14px",
                  borderColor: leader ? "rgba(201,164,106,0.35)" : T.edge,
                  background: leader
                    ? "linear-gradient(180deg, rgba(201,164,106,0.09) 0%, rgba(38,41,43,0.9) 40%), linear-gradient(180deg, #26292B, #1F2224)"
                    : T.surface,
                }}>
                <div style={{
                  width: 26, height: 26, borderRadius: 7, flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "Manrope", fontWeight: 800, fontSize: 13, ...num,
                  background: leader ? `linear-gradient(180deg, ${T.goldBright}, ${T.gold})` : "rgba(255,253,247,0.05)",
                  color: leader ? "#141210" : T.ironDeep,
                  boxShadow: leader ? "0 1px 3px rgba(0,0,0,0.4)" : "none",
                }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14.5, letterSpacing: "-0.01em", display: "flex", alignItems: "center", gap: 7 }}>
                    {r.playerName}
                    {role === "parent" && linkedPlayerIds.includes(r.playerId) && (
                      <span style={{
                        fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase",
                        color: T.goldBright, background: "rgba(201,164,106,0.14)",
                        border: "1px solid rgba(201,164,106,0.35)", borderRadius: 99, padding: "2px 7px",
                      }}>Yours</span>
                    )}
                  </div>
                  <HoleStrip holeScores={r.holeScores} />
                </div>
                <div style={{ textAlign: "right", display: "flex", alignItems: "center", gap: 10 }}>
                  <div>
                    <div key={r.toPar} className="att-tick"
                      style={{
                        fontFamily: "Manrope", fontWeight: 800, fontSize: 21, letterSpacing: "-0.02em", ...num,
                        color: r.thru === 0 ? T.ironDeep : r.toPar < 0 ? T.goldBright : r.toPar > 0 ? "#EBA99E" : T.paper,
                      }}>
                      {r.thru > 0 ? toParLabel(r.toPar) : "—"}
                    </div>
                    <div style={{ color: T.ironDeep, fontSize: 10.5, ...num }}>
                      {r.thru > 0 ? `Thru ${r.thru}` : "Not started"}
                    </div>
                  </div>
                  {canEdit(r) && (
                    <span style={{
                      color: T.ironDeep, transition: "transform .2s ease",
                      transform: entryFor === r.roundId ? "rotate(90deg)" : "none",
                    }}>
                      <IconChevron size={15} />
                    </span>
                  )}
                </div>
              </Card>

              {/* Parent score entry — scorecard grid */}
              {entryFor === r.roundId && (
                <Card className="att-fade" style={{ marginTop: 7, border: `1px solid ${theme.base}66`, padding: 14 }}>
                  <div style={{ fontSize: 11.5, color: T.iron, marginBottom: 12, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", fontSize: 10.5, color: T.ironDeep }}>{role === "coach" ? "Hole-by-hole entry · coach" : "Scoring your player"}</span>
                    <span style={{ color: T.ironDeep, fontSize: 10.5 }}>double-tap a score to clear</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 9 }}>
                    {PARS.map((par, hi) => {
                      const hole = hi + 1;
                      const hs = r.holeScores[hole];
                      const c = cellColor(hs.strokes, par);
                      return (
                        <div key={hole} style={{
                          background: T.steelDeep, borderRadius: 11, padding: "9px 6px 10px", textAlign: "center",
                          border: "1px solid rgba(255,253,247,0.05)", boxShadow: "inset 0 1px 3px rgba(0,0,0,0.3)",
                        }}>
                          <div style={{ fontSize: 9.5, color: T.ironDeep, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", ...num }}>
                            H{hole} · Par {par}
                          </div>
                          <div onDoubleClick={() => clearStroke(r.roundId, hole)}
                            style={{
                              fontFamily: "Manrope", fontWeight: 800, fontSize: 21, margin: "7px auto", ...num,
                              background: c.bg, color: c.fg, borderRadius: 8, width: 40, height: 34,
                              border: `1px solid ${c.ring}`,
                              display: "flex", alignItems: "center", justifyContent: "center",
                              transition: "background .2s ease, color .2s ease",
                            }}>
                            {hs.strokes ?? "·"}
                          </div>
                          <div style={{ display: "flex", justifyContent: "center", gap: 7 }}>
                            {[-1, 1].map((d) => (
                              <button key={d} className="att-press"
                                onClick={(e) => { e.stopPropagation(); setStroke(r.roundId, hole, d); }}
                                style={{
                                  width: 27, height: 27, borderRadius: 99, cursor: "pointer",
                                  border: "1px solid rgba(255,253,247,0.14)",
                                  background: "rgba(255,253,247,0.04)", color: T.paper,
                                  fontSize: 15, fontWeight: 600, lineHeight: 1,
                                  display: "flex", alignItems: "center", justifyContent: "center",
                                  boxShadow: "inset 0 1px 0 rgba(255,253,247,0.06)",
                                }}>
                                {d < 0 ? "−" : "+"}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================
   FEATURE 3 — SCHEDULE + SNACK SIGNUP
   ============================================================ */
function ScheduleView({ matches, snacks, setSnacks }) {
  const claim = (matchId, slotId) => {
    setSnacks({
      ...snacks,
      [matchId]: snacks[matchId].map((s) =>
        s.slotId === slotId ? { ...s, claimedByName: s.claimedByName ? null : "You (Elena Torres)" } : s
      ),
    });
  };

  const statusChip = { in_progress: <Chip tone="live">Live</Chip>, completed: <Chip tone="done">Final</Chip>, scheduled: <Chip tone="next">Upcoming</Chip> };

  return (
    <div className="att-fade">
      <Eyebrow>Schedule</Eyebrow>
      <h2 style={h2}>2027 season</h2>
      <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
        {matches.map((m) => (
          <Card key={m.matchId} style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "15px 16px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
              <div style={{ display: "flex", gap: 13, alignItems: "flex-start" }}>
                {/* Date block — scorecard style */}
                <div style={{
                  width: 46, borderRadius: 10, overflow: "hidden", flexShrink: 0, textAlign: "center",
                  border: "1px solid rgba(255,253,247,0.09)", boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
                }}>
                  <div style={{ background: T.fairway, fontSize: 9, fontWeight: 800, letterSpacing: "0.12em", color: "rgba(255,253,247,0.8)", padding: "3px 0", textTransform: "uppercase" }}>
                    {new Date(m.date + "T12:00:00").toLocaleDateString("en-US", { month: "short" })}
                  </div>
                  <div style={{ background: T.steelDeep, fontFamily: "Manrope", fontWeight: 800, fontSize: 18, padding: "4px 0 5px", ...num }}>
                    {new Date(m.date + "T12:00:00").getDate()}
                  </div>
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15, letterSpacing: "-0.01em" }}>
                    {m.type === "invitational" ? `${m.course.name} Invitational` : `vs ${m.opponent[0]}`}
                  </div>
                  <div style={{ color: T.iron, fontSize: 12, marginTop: 3, display: "flex", alignItems: "center", gap: 5 }}>
                    <IconPin size={12} style={{ display: "inline-block", color: T.ironDeep }} />
                    {m.course.teeTime} · {m.course.name}
                  </div>
                </div>
              </div>
              {statusChip[m.status]}
            </div>

            {snacks[m.matchId] && (
              <div style={{ padding: "12px 16px 14px", borderTop: "1px solid rgba(255,253,247,0.06)", background: "rgba(0,0,0,0.14)" }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.14em", color: T.ironDeep, textTransform: "uppercase", marginBottom: 9 }}>
                  Snack signup
                </div>
                <div style={{ display: "grid", gap: 7 }}>
                  {snacks[m.matchId].map((s) => (
                    <div key={s.slotId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                      <span style={{ color: s.claimedByName ? T.iron : T.paper }}>{s.label}</span>
                      {s.claimedByName ? (
                        <span onClick={() => s.claimedByName.startsWith("You") && claim(m.matchId, s.slotId)}
                          style={{
                            color: T.goldBright, fontSize: 12, display: "inline-flex", alignItems: "center", gap: 5,
                            cursor: s.claimedByName.startsWith("You") ? "pointer" : "default",
                          }}>
                          <IconCheck size={12} style={{ display: "inline-block" }} /> {s.claimedByName}
                        </span>
                      ) : (
                        <Btn small onClick={() => claim(m.matchId, s.slotId)}>Claim</Btn>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   FEATURE 4 — RECORD BOOK
   ============================================================ */
function RecordBookView({ records, awards, seasons, onCloseSeason, seasonClosed, role }) {
  const maxMatches = Math.max(...seasons.map((s) => s.wins + s.losses), 1);
  return (
    <div className="att-fade">
      <Eyebrow>Record Book</Eyebrow>
      <h2 style={h2}>Program history</h2>
      <div style={{ color: T.iron, fontSize: 13, marginTop: 3 }}>
        Auto-built from every match your program plays. Nothing extra to maintain.
      </div>

      <SectionLabel>Standing records</SectionLabel>
      <div style={{ display: "grid", gap: 9 }}>
        {records.map((r) => (
          <Card key={r.recordId} style={{
            display: "flex", alignItems: "center", gap: 15, padding: "13px 16px",
            backgroundImage: `${GRAIN}, linear-gradient(180deg, #26292B 0%, #1F2224 100%)`,
          }}>
            <div style={{ width: 56, textAlign: "center", flexShrink: 0 }}>
              <div style={{
                fontFamily: "Manrope", fontWeight: 800, fontSize: 27, letterSpacing: "-0.02em",
                color: T.goldBright, lineHeight: 1, ...num,
                textShadow: "0 1px 12px rgba(201,164,106,0.25)",
              }}>{r.value}</div>
              <div style={{ width: 22, height: 2, background: `linear-gradient(90deg, ${T.gold}, transparent)`, margin: "6px auto 0", borderRadius: 2 }} />
            </div>
            <div style={{ borderLeft: "1px solid rgba(255,253,247,0.07)", paddingLeft: 15 }}>
              <div style={{ fontWeight: 600, fontSize: 14, letterSpacing: "-0.01em" }}>{r.category}</div>
              <div style={{ color: T.iron, fontSize: 12, marginTop: 2, ...num }}>{r.holderName} · set {r.seasonSet}</div>
            </div>
          </Card>
        ))}
      </div>

      <SectionLabel>Season archive</SectionLabel>
      <div style={{ display: "grid", gap: 9 }}>
        {seasons.map((s) => {
          const total = s.wins + s.losses;
          const width = (total / maxMatches) * 100;
          return (
            <Card key={s.seasonYear} style={{
              padding: "13px 16px",
              backgroundImage: `${GRAIN}, linear-gradient(180deg, #26292B 0%, #1F2224 100%)`,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 9 }}>
                <div>
                  <span style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 16, letterSpacing: "-0.01em", ...num }}>{s.seasonYear}</span>
                  <span style={{ color: T.iron, fontSize: 12, marginLeft: 9 }}>{s.note}</span>
                </div>
                <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 17, color: T.paper, ...num }}>
                  {s.wins}<span style={{ color: T.ironDeep, margin: "0 2px" }}>–</span>{s.losses}
                </div>
              </div>
              {/* proportional W/L bar — width encodes matches played, split encodes results */}
              <div style={{ width: `${width}%`, minWidth: 60, height: 7, borderRadius: 4, overflow: "hidden", display: "flex", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.4)" }}>
                <div style={{ width: `${(s.wins / total) * 100}%`, background: `linear-gradient(90deg, ${T.gold}, ${T.goldBright})` }} />
                <div style={{ flex: 1, background: "rgba(192,91,77,0.45)" }} />
              </div>
            </Card>
          );
        })}
      </div>

      <SectionLabel>Awards</SectionLabel>
      <Card style={{ padding: "6px 16px", backgroundImage: `${GRAIN}, linear-gradient(180deg, #26292B 0%, #1F2224 100%)` }}>
        {awards.map((a, i) => (
          <div key={a.awardId} style={{
            display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, padding: "11px 0",
            borderBottom: i < awards.length - 1 ? "1px solid rgba(255,253,247,0.05)" : "none",
          }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
              <span style={{ color: T.gold }}><IconTrophy size={15} /></span>
              <span style={{ fontWeight: 600 }}>{a.title}</span>
              <span style={{ color: T.ironDeep, fontSize: 12, ...num }}>{a.seasonYear}</span>
            </span>
            <span style={{ color: T.iron }}>{a.playerName}</span>
          </div>
        ))}
      </Card>

      {role === "coach" && <Card style={{
        marginTop: 18, border: "1px solid rgba(201,164,106,0.3)",
        background: "linear-gradient(180deg, rgba(201,164,106,0.06) 0%, rgba(38,41,43,0.9) 55%), linear-gradient(180deg, #26292B, #1F2224)",
      }}>
        <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 5, letterSpacing: "-0.01em" }}>Close the 2027 season</div>
        <div style={{ color: T.iron, fontSize: 12.5, lineHeight: 1.55, marginBottom: 13 }}>
          Aggregates every completed match into a season summary, checks all rounds against standing records, and archives the roster snapshot. One tap, done.
        </div>
        {seasonClosed
          ? <Chip tone="done">2027 archived to Record Book</Chip>
          : <Btn primary onClick={onCloseSeason}>Close season & archive</Btn>}
      </Card>}
    </div>
  );
}

/* ============================================================
   FEATURE 5 — BRANDING
   ============================================================ */
const SCHOOL_COLORS = ["#7A1F2B", "#14367B", "#1B5E20", "#4A148C", "#B23A00", "#0E5A5A", "#1A1C1D"];

function BrandingView({ team, setTeam, theme }) {
  return (
    <div className="att-fade">
      <Eyebrow>Your Branding</Eyebrow>
      <h2 style={h2}>Make it yours</h2>
      <div style={{ color: T.iron, fontSize: 13, marginTop: 3, marginBottom: 18 }}>
        Pick one color. AtTheTurn builds your whole theme from it — and checks it stays readable.
      </div>

      <Card style={{ display: "grid", gap: 14 }}>
        <div>
          <label style={label}>School name</label>
          <Input value={team.schoolName} onChange={(e) => setTeam({ ...team, schoolName: e.target.value })} />
        </div>
        <div>
          <label style={label}>Team name</label>
          <Input value={team.teamName} onChange={(e) => setTeam({ ...team, teamName: e.target.value })} />
        </div>
        <div>
          <label style={label}>School color</label>
          <div style={{ display: "flex", gap: 11, flexWrap: "wrap", marginTop: 7 }}>
            {SCHOOL_COLORS.map((c) => {
              const active = team.branding.primaryColor === c;
              return (
                <button key={c} className="att-press"
                  onClick={() => setTeam({ ...team, branding: { ...team.branding, primaryColor: c } })}
                  aria-label={`School color ${c}`}
                  style={{
                    width: 38, height: 38, borderRadius: 99, cursor: "pointer", padding: 0,
                    background: `linear-gradient(145deg, ${c}, rgba(0,0,0,0.35)), ${c}`,
                    border: active ? `2px solid ${T.goldBright}` : "1px solid rgba(255,253,247,0.16)",
                    boxShadow: active
                      ? `0 0 0 3px rgba(201,164,106,0.2), inset 0 1px 0 rgba(255,253,247,0.25)`
                      : "inset 0 1px 0 rgba(255,253,247,0.2), 0 1px 3px rgba(0,0,0,0.4)",
                    transition: "border .15s ease, box-shadow .15s ease",
                  }} />
              );
            })}
          </div>
        </div>
      </Card>

      <SectionLabel>Your generated theme</SectionLabel>
      <Card>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          {[["Base", theme.base], ["Tint", theme.tint], ["Shade", theme.shade], ["Deep", theme.deep]].map(([name, c]) => (
            <div key={name} style={{ flex: 1, textAlign: "center" }}>
              <div style={{
                height: 34, borderRadius: 8, background: c,
                border: "1px solid rgba(255,253,247,0.12)",
                boxShadow: "inset 0 1px 0 rgba(255,253,247,0.15)",
                transition: "background .25s ease",
              }} />
              <div style={{ fontSize: 9.5, color: T.ironDeep, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 5 }}>{name}</div>
            </div>
          ))}
        </div>
        <div style={{
          display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: theme.passesAA ? "#A3CBB6" : "#EBA99E",
          background: theme.passesAA ? "rgba(27,58,45,0.4)" : "rgba(192,91,77,0.15)",
          border: `1px solid ${theme.passesAA ? "rgba(127,180,150,0.25)" : "rgba(192,91,77,0.3)"}`,
          borderRadius: 9, padding: "8px 12px",
        }}>
          <IconShield size={14} />
          <span style={num}>
            Text contrast {theme.ratio.toFixed(1)}:1 — {theme.passesAA ? "passes WCAG AA. Readable for every parent and player." : "below WCAG AA. Try a darker shade."}
          </span>
        </div>
      </Card>

      <SectionLabel>Live preview — team header</SectionLabel>
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <div style={{
          background: `linear-gradient(160deg, ${theme.tint} -30%, ${theme.base} 45%, ${theme.shade} 100%)`,
          padding: "20px 18px", position: "relative", transition: "background .25s ease",
        }}>
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${T.gold}, transparent 70%)` }} />
          <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 20, letterSpacing: "-0.02em", color: theme.onColor }}>{team.teamName}</div>
          <div style={{ color: theme.onColor, opacity: 0.72, fontSize: 12, marginTop: 2, ...num }}>{team.schoolName} · {team.currentSeason} season</div>
        </div>
        <div style={{ padding: "12px 18px", fontSize: 12, color: T.iron }}>
          This header is what parents see when they open your team link.
        </div>
      </Card>
    </div>
  );
}

/* ============================================================
   APP SHELL
   ============================================================ */
const h2 = { fontFamily: "Manrope", fontWeight: 800, fontSize: 22, letterSpacing: "-0.025em", margin: 0, color: T.paper, lineHeight: 1.15 };
const label = { fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: T.ironDeep, display: "block", marginBottom: 6 };

const TABS = [
  { id: "match", label: "Match Day", Ico: IconFlag },
  { id: "roster", label: "Roster", Ico: IconUsers },
  { id: "schedule", label: "Schedule", Ico: IconCalendar },
  { id: "records", label: "Records", Ico: IconBook },
  { id: "branding", label: "Branding", Ico: IconPalette },
];

export default function AtTheTurnApp() {
  const [tab, setTab] = useState("match");
  const [team, setTeam] = useState(MOCK_TEAM);
  const [players, setPlayers] = useState(MOCK_PLAYERS);
  const [parents, setParents] = useState(MOCK_PARENTS);
  const [matches] = useState(MOCK_MATCHES);
  const [rounds, setRounds] = useState(MOCK_ROUNDS);
  const [snacks, setSnacks] = useState(MOCK_SNACKS);
  const [records] = useState(MOCK_RECORDS);
  const [awards] = useState(MOCK_AWARDS);
  const [seasons, setSeasons] = useState(MOCK_SEASONS);
  const [seasonClosed, setSeasonClosed] = useState(false);
  const [booting, setBooting] = useState(true);
  const [role, setRole] = useState("coach");
  const currentParent = MOCK_PARENTS.find((pa) => pa.parentId === DEMO_PARENT_ID);
  const linkedPlayerIds = role === "parent" ? currentParent.linkedPlayerIds : [];

  /* Parents never land on coach-only tabs */
  useEffect(() => {
    if (role === "parent" && (tab === "roster" || tab === "branding")) setTab("match");
  }, [role, tab]);

  /* Simulated first-boot fetch — demonstrates skeleton states.
     When Firestore is wired, this becomes the real loading state. */
  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 750);
    return () => clearTimeout(t);
  }, []);

  const closeSeason = () => {
    const completed = matches.filter((m) => m.season === "2027" && m.status === "completed").length;
    setSeasons([{ seasonYear: "2027", wins: completed, losses: 0, note: "Season archived (demo)" }, ...seasons]);
    setSeasonClosed(true);
  };

  const theme = deriveTheme(team.branding.primaryColor);

  return (
    <div style={{
      minHeight: "100vh", color: T.paper, fontFamily: "Inter, system-ui, sans-serif",
      background: `radial-gradient(1200px 500px at 50% -10%, rgba(201,164,106,0.05), transparent 60%), ${T.steel}`,
      WebkitFontSmoothing: "antialiased",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        * { -webkit-tap-highlight-color: transparent; box-sizing: border-box; }
        button { font-family: Inter, system-ui, sans-serif; }
        button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid ${T.blue}; outline-offset: 2px; }
        input::placeholder { color: ${T.ironDeep}; }
        .att-press { transition: transform .1s ease, filter .15s ease; }
        .att-press:active { transform: scale(0.96); }
        .att-press:hover { filter: brightness(1.08); }
        .att-hover { transition: border-color .18s ease, transform .18s ease; }
        .att-hover:hover { border-color: rgba(255,253,247,0.16); }
        .att-fade { animation: attFade .32s cubic-bezier(.22,.8,.36,1); }
        @keyframes attFade { from { opacity: 0; transform: translateY(7px); } to { opacity: 1; transform: none; } }
        .att-pulse { animation: attPulse 1.6s ease-in-out infinite; }
        @keyframes attPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(201,164,106,0.45); } 55% { box-shadow: 0 0 0 5px rgba(201,164,106,0); } }
        .att-tick { animation: attTick .35s cubic-bezier(.22,.8,.36,1); }
        @keyframes attTick { 0% { opacity: 0; transform: translateY(-6px) scale(1.06); } 100% { opacity: 1; transform: none; } }
        .att-shimmer {
          background: linear-gradient(90deg, rgba(255,253,247,0.04) 25%, rgba(255,253,247,0.09) 50%, rgba(255,253,247,0.04) 75%);
          background-size: 400% 100%;
          animation: attShimmer 1.4s ease infinite;
        }
        @keyframes attShimmer { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }
        @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }
      `}</style>

      {/* Team header */}
      <div style={{
        background: `linear-gradient(160deg, ${theme.tint} -40%, ${theme.base} 40%, ${theme.shade} 110%)`,
        padding: "15px 18px 13px", position: "sticky", top: 0, zIndex: 10,
        boxShadow: "0 2px 14px rgba(0,0,0,0.45)", transition: "background .25s ease",
      }}>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${T.gold}, rgba(201,164,106,0.05) 75%)` }} />
        <div style={{ maxWidth: 560, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 16.5, letterSpacing: "-0.02em", color: theme.onColor }}>{team.teamName}</div>
            <div style={{ fontSize: 11, color: theme.onColor, opacity: 0.68, marginTop: 1 }}>{team.schoolName}</div>
          </div>
          {/* Brand lockup */}
          <div style={{
            display: "flex", alignItems: "center", gap: 7,
            background: "rgba(18,20,21,0.85)", backdropFilter: "blur(6px)",
            padding: "6px 11px", borderRadius: 8,
            border: "1px solid rgba(255,253,247,0.1)",
            boxShadow: "inset 0 1px 0 rgba(255,253,247,0.07), 0 1px 3px rgba(0,0,0,0.35)",
          }}>
            <span style={{ color: T.gold }}><IconTurn size={14} /></span>
            <span style={{ fontFamily: "Manrope", fontWeight: 800, fontSize: 10.5, letterSpacing: "0.1em", color: T.gold }}>
              AT THE TURN
            </span>
          </div>
        </div>
      </div>

      {/* Role switcher — demo stand-in for Firebase Auth */}
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "12px 18px 0" }}>
        <div style={{
          display: "flex", gap: 3, padding: 3, borderRadius: 10,
          background: "rgba(255,253,247,0.04)", border: "1px solid rgba(255,253,247,0.08)",
        }}>
          {[["coach", "Coach"], ["parent", "Parent"]].map(([id, lbl]) => {
            const active = role === id;
            return (
              <button key={id} onClick={() => setRole(id)} className="att-press"
                style={{
                  flex: 1, padding: "8px 0", borderRadius: 8, cursor: "pointer",
                  border: "none", fontSize: 12, fontWeight: 700, letterSpacing: "0.03em",
                  background: active ? `linear-gradient(180deg, ${T.goldBright}, ${T.gold})` : "transparent",
                  color: active ? "#141210" : T.ironDeep,
                  transition: "background .18s ease, color .18s ease",
                }}>
                {lbl}
              </button>
            );
          })}
        </div>
        {role === "parent" && (
          <div className="att-fade" style={{ fontSize: 11, color: T.ironDeep, marginTop: 7, textAlign: "center", ...num }}>
            Signed in as {currentParent.name} · parent of {currentParent.linkedPlayerIds.length} players
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "22px 18px 96px" }}>
        {tab === "roster" && <RosterView players={players} setPlayers={setPlayers} parents={parents} setParents={setParents} theme={theme} />}
        {tab === "match" && <MatchDayView matches={matches} rounds={rounds} setRounds={setRounds} theme={theme} booting={booting} role={role} linkedPlayerIds={linkedPlayerIds} />}
        {tab === "schedule" && <ScheduleView matches={matches} snacks={snacks} setSnacks={setSnacks} />}
        {tab === "records" && <RecordBookView records={records} awards={awards} seasons={seasons} onCloseSeason={closeSeason} seasonClosed={seasonClosed} role={role} />}
        {tab === "branding" && <BrandingView team={team} setTeam={setTeam} theme={theme} />}
      </div>

      {/* Bottom tab bar */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 10,
        background: "rgba(24,26,27,0.92)", backdropFilter: "blur(14px)",
        borderTop: "1px solid rgba(255,253,247,0.08)",
        boxShadow: "0 -4px 20px rgba(0,0,0,0.35)",
      }}>
        <div style={{ maxWidth: 560, margin: "0 auto", display: "flex", paddingBottom: "env(safe-area-inset-bottom)" }}>
          {TABS.filter(({ id }) => role === "coach" || (id !== "roster" && id !== "branding")).map(({ id, label: lbl, Ico }) => {
            const active = tab === id;
            return (
              <button key={id} onClick={() => setTab(id)} className="att-press"
                style={{
                  flex: 1, background: "none", border: "none", cursor: "pointer", position: "relative",
                  padding: "11px 0 12px", color: active ? T.goldBright : T.ironDeep,
                  fontSize: 9.5, fontWeight: 600, letterSpacing: "0.04em",
                  transition: "color .18s ease",
                }}>
                {active && (
                  <span style={{
                    position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
                    width: 26, height: 2, borderRadius: 2,
                    background: `linear-gradient(90deg, transparent, ${T.gold}, transparent)`,
                  }} />
                )}
                <span style={{ display: "flex", justifyContent: "center", marginBottom: 4 }}>
                  <Ico size={19} />
                </span>
                {lbl}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
