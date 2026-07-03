import type { Player } from "../types/schema";

/**
 * Mock data ported from AtTheTurn-App-v4.jsx MOCK_PLAYERS.
 * TODO(Firebase): swap the body of each function below for
 * getDocs(collection(db, `teams/${teamId}/players`)) / addDoc / updateDoc —
 * components already call this module, not the array directly, so that
 * swap should be the only change needed (Step 6 of the handoff brief).
 */
let MOCK_PLAYERS: Player[] = [
  { playerId: "p1", teamId: "t1", firstName: "Avery", lastName: "Collins", grade: 12, graduationYear: 2027, parentIds: ["pa1"], active: true, joinedDate: "2023-08-15T00:00:00Z" as unknown as Player["joinedDate"] },
  { playerId: "p2", teamId: "t1", firstName: "Maya", lastName: "Torres", grade: 11, graduationYear: 2028, parentIds: ["pa2"], active: true, joinedDate: "2024-08-12T00:00:00Z" as unknown as Player["joinedDate"] },
  { playerId: "p3", teamId: "t1", firstName: "Quinn", lastName: "Harper", grade: 10, graduationYear: 2029, parentIds: ["pa3"], active: true, joinedDate: "2025-08-11T00:00:00Z" as unknown as Player["joinedDate"] },
  { playerId: "p4", teamId: "t1", firstName: "Riley", lastName: "Okafor", grade: 12, graduationYear: 2027, parentIds: ["pa4"], active: true, joinedDate: "2023-08-15T00:00:00Z" as unknown as Player["joinedDate"] },
  { playerId: "p5", teamId: "t1", firstName: "Sophie", lastName: "Lindqvist", grade: 9, graduationYear: 2030, parentIds: ["pa5"], active: true, joinedDate: "2026-08-10T00:00:00Z" as unknown as Player["joinedDate"] },
  { playerId: "p6", teamId: "t1", firstName: "Jordan", lastName: "Whitfield", grade: 11, graduationYear: 2028, parentIds: ["pa2"], active: true, joinedDate: "2024-08-12T00:00:00Z" as unknown as Player["joinedDate"] },
];

export async function getPlayers(teamId: string): Promise<Player[]> {
  return MOCK_PLAYERS.filter((p) => p.teamId === teamId);
}

export async function addPlayer(player: Player): Promise<Player> {
  MOCK_PLAYERS = [...MOCK_PLAYERS, player];
  return player;
}

export async function archivePlayer(playerId: string): Promise<void> {
  MOCK_PLAYERS = MOCK_PLAYERS.map((p) => (p.playerId === playerId ? { ...p, active: false } : p));
}
