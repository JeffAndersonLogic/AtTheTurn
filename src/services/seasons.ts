// AtTheTurn — service layer for `teams/{teamId}/seasons`. Doc ID is the
// season year (recordBook.ts §4.1's natural key for idempotent Close Season).
// Returns mock data today; the handoff brief's Step 6 swaps each body for a
// real Firestore call without touching any component code.

import { Timestamp } from "firebase/firestore";
import type { SeasonSummary } from "../types/schema";
import { MOCK_SEASONS } from "./mockData";

// TODO(firebase): replace with getDocs(collection(db, `teams/${teamId}/seasons`))
export function getSeasons(_teamId: string): SeasonSummary[] {
  return MOCK_SEASONS.map((s) => ({
    matchIds: [],
    invitationalResults: [],
    rosterSnapshot: [],
    ties: 0,
    closedAt: Timestamp.now(),
    ...s,
  }));
}

// TODO(firebase): replace with
//   setDoc(doc(db, `teams/${teamId}/seasons/${summary.seasonYear}`), summary)
// — writing to the season-year doc ID is what makes closeSeason() idempotent
// once this is live (recordBook.ts §4.1).
export function saveSeasonSummary(_teamId: string, summary: SeasonSummary): void {
  void summary;
}
