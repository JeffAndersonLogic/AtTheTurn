import type { SnackSlot } from "../types/schema";

/**
 * Mock data ported from AtTheTurn-App-v4.jsx MOCK_SNACKS.
 * TODO(Firebase): swap for getDocs/updateDoc on
 * `teams/${teamId}/matches/${matchId}/snackSlots`.
 */
let MOCK_SNACKS: Record<string, SnackSlot[]> = {
  m2: [
    { slotId: "s1", matchId: "m2", label: "Post-match snacks", claimedByName: "Elena Torres" },
    { slotId: "s2", matchId: "m2", label: "Water / Gatorade" },
  ],
  m3: [
    { slotId: "s3", matchId: "m3", label: "Breakfast bars (early tee)" },
    { slotId: "s4", matchId: "m3", label: "Post-round snacks" },
    { slotId: "s5", matchId: "m3", label: "Cooler + ice", claimedByName: "Dan Collins" },
  ],
};

export async function getSnackSlots(matchId: string): Promise<SnackSlot[]> {
  return MOCK_SNACKS[matchId] ?? [];
}

export async function getAllSnackSlots(): Promise<Record<string, SnackSlot[]>> {
  return MOCK_SNACKS;
}

/** Toggling claimedByName off (unclaim) mirrors v4's demo behavior of only being able to un-claim your own slot. */
export async function claimSnackSlot(matchId: string, slotId: string, claimedByParentId?: string, claimedByName?: string | null): Promise<void> {
  const slots = MOCK_SNACKS[matchId];
  if (!slots) return;
  MOCK_SNACKS = {
    ...MOCK_SNACKS,
    [matchId]: slots.map((s) =>
      s.slotId === slotId ? { ...s, claimedByParentId: claimedByName ? claimedByParentId : undefined, claimedByName: claimedByName ?? undefined } : s
    ),
  };
}
