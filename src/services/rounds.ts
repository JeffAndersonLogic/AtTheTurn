// AtTheTurn — service layer for `teams/{teamId}/matches/{matchId}/rounds`.
// This is the one collection that needs a real-time subscription even before
// Firebase is wired (handoff brief Step 3) — MatchDayView calls
// subscribeToRounds the same way before and after the Firestore swap.

import { Timestamp } from "firebase/firestore";
import type { Round } from "../types/schema";
import { roundTotals } from "../lib/scoring";
import { MOCK_ROUNDS } from "./mockData";

const hydrate = (r: Omit<Round, "totalScore" | "toPar" | "lastUpdated">): Round => {
  const totals = roundTotals(r.holeScores);
  return { ...r, totalScore: totals.strokes, toPar: totals.toPar, lastUpdated: Timestamp.now() };
};

// TODO(firebase): replace with getDocs(collection(db, `teams/${teamId}/matches/${matchId}/rounds`))
export function getRoundsForMatch(matchId: string): Round[] {
  return (MOCK_ROUNDS[matchId] ?? []).map(hydrate);
}

/**
 * Live leaderboard feed. Mock implementation invokes `callback` once with the
 * current mock rounds and returns a no-op unsubscribe — there's no real-time
 * source yet, so the leaderboard won't re-sort on its own until Firestore is
 * wired (score edits still flow through MatchDayView's local state).
 *
 * TODO(firebase): replace the body with
 *   return onSnapshot(collection(db, `teams/${teamId}/matches/${matchId}/rounds`),
 *     (snap) => callback(snap.docs.map((d) => d.data() as Round)));
 * The signature stays the same, so callers don't change.
 */
export function subscribeToRounds(matchId: string, callback: (rounds: Round[]) => void): () => void {
  callback(getRoundsForMatch(matchId));
  return () => {};
}
