import type { Award } from "../types/schema";

/**
 * Mock data ported from AtTheTurn-App-v4.jsx MOCK_AWARDS, with playerId
 * added (matched against players.ts by name — v4's mock only had names).
 * TODO(Firebase): swap for getDocs/addDoc on `teams/${teamId}/awards`.
 */
const MOCK_AWARDS: Award[] = [
  { awardId: "a1", teamId: "t1", seasonYear: "2026", title: "MVP", playerId: "p1", playerName: "Avery Collins" },
  { awardId: "a2", teamId: "t1", seasonYear: "2026", title: "Most Improved", playerId: "p3", playerName: "Quinn Harper" },
  { awardId: "a3", teamId: "t1", seasonYear: "2026", title: "Coach's Award", playerId: "p4", playerName: "Riley Okafor" },
];

export async function getAwards(teamId: string): Promise<Award[]> {
  return MOCK_AWARDS.filter((a) => a.teamId === teamId);
}
