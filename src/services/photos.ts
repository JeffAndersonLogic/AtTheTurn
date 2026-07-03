// AtTheTurn — service layer for `teams/{teamId}/photos`.
// Returns mock data today; the handoff brief's Step 6 swaps each body for a
// real Firestore call without touching any component code.

import type { Photo } from "../types/schema";
import { MOCK_PHOTOS } from "./mockData";

// TODO(firebase): replace with
//   getDocs(query(collection(db, `teams/${teamId}/photos`), where("approved", "==", true)))
export function getPhotos(_teamId: string): Photo[] {
  return MOCK_PHOTOS;
}
