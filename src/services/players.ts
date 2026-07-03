// AtTheTurn — service layer for `teams/{teamId}/players`.
// Returns mock data today; the handoff brief's Step 6 swaps each body for a
// real Firestore call without touching any component code.

import { Timestamp } from "firebase/firestore";
import type { Player } from "../types/schema";
import { MOCK_PLAYERS } from "./mockData";

// TODO(firebase): replace with getDocs(collection(db, `teams/${teamId}/players`))
export function getPlayers(_teamId: string): Player[] {
  return MOCK_PLAYERS.map((p) => ({ ...p, joinedDate: Timestamp.now() }));
}
