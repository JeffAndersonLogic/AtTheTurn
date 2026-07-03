// AtTheTurn — service layer for `teams/{teamId}/records`.
// Returns mock data today; the handoff brief's Step 6 swaps each body for a
// real Firestore call without touching any component code.

import type { ProgramRecord } from "../types/schema";
import { MOCK_RECORDS } from "./mockData";

// TODO(firebase): replace with getDocs(collection(db, `teams/${teamId}/records`))
export function getRecords(_teamId: string): ProgramRecord[] {
  return MOCK_RECORDS;
}

// TODO(firebase): replace with a batched setDoc per record returned by
// recordBook.ts's checkRecords() — recomputed records fully replace the
// prior doc for that category+format, per the idempotency rule in §4.1.
export function saveRecords(_teamId: string, records: ProgramRecord[]): void {
  void records;
}
