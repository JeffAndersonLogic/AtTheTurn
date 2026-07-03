// AtTheTurn — service layer for `teams/{teamId}/matches`.
// Returns mock data today; the handoff brief's Step 6 swaps each body for a
// real Firestore call without touching any component code.

import { Timestamp } from "firebase/firestore";
import type { Match } from "../types/schema";
import { MOCK_MATCHES } from "./mockData";

// TODO(firebase): replace with getDocs(collection(db, `teams/${teamId}/matches`))
export function getMatches(_teamId: string): Match[] {
  return MOCK_MATCHES.map((m) => ({ ...m, date: Timestamp.fromDate(new Date(`${m.date}T12:00:00`)) }));
}

// TODO(firebase): replace with getDoc(doc(db, `teams/${teamId}/matches/${matchId}`))
export function getMatchById(teamId: string, matchId: string): Match | undefined {
  return getMatches(teamId).find((m) => m.matchId === matchId);
}
