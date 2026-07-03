// AtTheTurn — score helpers. Extracted verbatim from AtTheTurn-App-v4.jsx.

import { T } from "./theme";
import type { Round } from "../types/schema";

export type HoleScores = Round["holeScores"];

// Standard 9-hole par sequence used by the mock course data.
export const PARS = [4, 3, 5, 4, 4, 3, 4, 5, 4];

export const mkHoles = (scores: Array<number | null | undefined>): HoleScores =>
  Object.fromEntries(PARS.map((par, i) => [i + 1, { par, strokes: scores[i] ?? null }]));

export const roundTotals = (holeScores: HoleScores) => {
  let strokes = 0, par = 0, played = 0;
  Object.values(holeScores).forEach((h) => {
    if (h.strokes != null) { strokes += h.strokes; par += h.par; played++; }
  });
  return { strokes, toPar: strokes - par, thru: played };
};

export const toParLabel = (n: number): string => (n === 0 ? "E" : n > 0 ? `+${n}` : `${n}`);

export interface CellColor {
  bg: string;
  fg: string;
  ring: string;
}

export const cellColor = (strokes: number | null, par: number): CellColor => {
  if (strokes == null) return { bg: "transparent", fg: T.ironDeep, ring: "rgba(255,253,247,0.08)" };
  const d = strokes - par;
  if (d <= -2) return { bg: `linear-gradient(180deg, ${T.goldBright}, ${T.gold})`, fg: T.steel, ring: "transparent" };
  if (d === -1) return { bg: "rgba(201,164,106,0.22)", fg: T.goldBright, ring: "rgba(201,164,106,0.45)" };
  if (d === 0) return { bg: "rgba(255,253,247,0.06)", fg: T.paper, ring: "rgba(255,253,247,0.1)" };
  if (d === 1) return { bg: "rgba(192,91,77,0.22)", fg: "#EBA99E", ring: "rgba(192,91,77,0.4)" };
  return { bg: `linear-gradient(180deg, #A0473B, ${T.redDeep})`, fg: T.paper, ring: "transparent" };
};

/* Solid swatch colors for the tiny hole strip */
export const stripColor = (strokes: number | null, par: number): string | null => {
  if (strokes == null) return null;
  const d = strokes - par;
  if (d <= -2) return T.goldBright;
  if (d === -1) return T.gold;
  if (d === 0) return "rgba(255,253,247,0.35)";
  if (d === 1) return T.red;
  return T.redDeep;
};
