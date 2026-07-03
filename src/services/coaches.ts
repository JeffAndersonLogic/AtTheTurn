// AtTheTurn — service layer for `teams/{teamId}/coaches`.
// Returns mock data today; the handoff brief's Step 6 swaps each body for a
// real Firestore call without touching any component code.

import type { Coach } from "../types/schema";
import { MOCK_COACHES } from "./mockData";

// TODO(firebase): replace with getDocs(collection(db, `teams/${teamId}/coaches`))
export function getCoaches(_teamId: string): Coach[] {
  return MOCK_COACHES;
}
