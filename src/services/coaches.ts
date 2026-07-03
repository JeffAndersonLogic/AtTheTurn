import type { Coach } from "../types/schema";

/**
 * v4 has no coach mock data (the demo role switcher stands in for
 * Firebase Auth instead of a signed-in coach account) — this seeds one
 * plausible head coach so the collection isn't empty.
 * TODO(Firebase): swap for getDocs on `teams/${teamId}/coaches`, and once
 * Auth is wired, look up the signed-in uid against this collection to
 * derive `role` instead of using the demo switcher.
 */
const MOCK_COACHES: Coach[] = [
  { coachId: "c1", teamId: "t1", name: "Jeff Anderson", email: "jeff@andersonlogicai.com", role: "head" },
];

export async function getCoaches(teamId: string): Promise<Coach[]> {
  return MOCK_COACHES.filter((c) => c.teamId === teamId);
}
