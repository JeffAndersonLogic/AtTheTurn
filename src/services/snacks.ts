// AtTheTurn — service layer for `teams/{teamId}/matches/{matchId}/snackSlots`.
// Returns mock data today; the handoff brief's Step 6 swaps each body for a
// real Firestore call without touching any component code.

import type { SnackSlot } from "../types/schema";
import { MOCK_SNACKS } from "./mockData";

// TODO(firebase): replace with getDocs(collection(db, `teams/${teamId}/matches/${matchId}/snackSlots`))
export function getSnackSlotsForMatch(matchId: string): SnackSlot[] {
  return MOCK_SNACKS[matchId] ?? [];
}
