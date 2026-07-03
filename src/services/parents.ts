import type { Parent } from "../types/schema";

/**
 * Mock data ported from AtTheTurn-App-v4.jsx MOCK_PARENTS.
 * TODO(Firebase): swap for getDocs/addDoc on `teams/${teamId}/parents`.
 */
let MOCK_PARENTS: Parent[] = [
  { parentId: "pa1", teamId: "t1", name: "Dan Collins", email: "dcollins@example.com", linkedPlayerIds: ["p1"] },
  { parentId: "pa2", teamId: "t1", name: "Elena Torres", email: "etorres@example.com", linkedPlayerIds: ["p2", "p6"] },
  { parentId: "pa3", teamId: "t1", name: "Sam Harper", email: "sharper@example.com", linkedPlayerIds: ["p3"] },
  { parentId: "pa4", teamId: "t1", name: "Ada Okafor", email: "aokafor@example.com", linkedPlayerIds: ["p4"] },
  { parentId: "pa5", teamId: "t1", name: "Nils Lindqvist", email: "nlindqvist@example.com", linkedPlayerIds: ["p5"] },
];

/** Demo identity for Parent-role mode — Elena Torres, linked to two siblings. */
export const DEMO_PARENT_ID = "pa2";

export async function getParents(teamId: string): Promise<Parent[]> {
  return MOCK_PARENTS.filter((p) => p.teamId === teamId);
}

export async function addParent(parent: Parent): Promise<Parent> {
  MOCK_PARENTS = [...MOCK_PARENTS, parent];
  return parent;
}
