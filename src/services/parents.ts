// AtTheTurn — service layer for `teams/{teamId}/parents`.
// Returns mock data today; the handoff brief's Step 6 swaps each body for a
// real Firestore call without touching any component code.

import type { Parent } from "../types/schema";
import { MOCK_PARENTS } from "./mockData";

// TODO(firebase): replace with getDocs(collection(db, `teams/${teamId}/parents`))
export function getParents(_teamId: string): Parent[] {
  return MOCK_PARENTS;
}

// TODO(firebase): replace with getDoc(doc(db, `teams/${teamId}/parents/${parentId}`)) —
// once Auth is wired, this is how `role`/`linkedPlayerIds` get resolved for the
// signed-in parent instead of the demo DEMO_PARENT_ID stand-in (handoff brief Step 4b).
export function getParentById(teamId: string, parentId: string): Parent | undefined {
  return getParents(teamId).find((p) => p.parentId === parentId);
}
