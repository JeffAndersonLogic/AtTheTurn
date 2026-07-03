// AtTheTurn — service layer for the `teams/{teamId}` root doc (branding + settings).
// Returns mock data today; the handoff brief's Step 6 swaps the body for a
// real Firestore call without touching any component code.

import { Timestamp } from "firebase/firestore";
import type { Team } from "../types/schema";
import { MOCK_TEAM } from "./mockData";

// TODO(firebase): replace with getDoc(doc(db, `teams/${teamId}`))
export function getTeam(_teamId: string): Team {
  return { ...MOCK_TEAM, createdAt: Timestamp.now() };
}
