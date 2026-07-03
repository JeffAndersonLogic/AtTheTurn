// AtTheTurn — service layer for `teams/{teamId}/awards`.
// Returns mock data today; the handoff brief's Step 6 swaps each body for a
// real Firestore call without touching any component code.

import type { Award } from "../types/schema";
import { MOCK_AWARDS } from "./mockData";

// TODO(firebase): replace with getDocs(collection(db, `teams/${teamId}/awards`))
export function getAwards(_teamId: string): Award[] {
  return MOCK_AWARDS;
}
