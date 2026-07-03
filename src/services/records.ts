import type { ProgramRecord } from "../types/schema";

/**
 * Mock data ported from AtTheTurn-App-v4.jsx MOCK_RECORDS, reshaped to the
 * holders[] array from RecordBook-Logic.md §3.3 (co-holder support) and
 * tagged with `format` per §3.1. All 9-hole — see matches.ts.
 * TODO(Firebase): swap for getDocs on `teams/${teamId}/records`.
 */
let MOCK_RECORDS: ProgramRecord[] = [
  {
    recordId: "r1", teamId: "t1", category: "Lowest 9-hole score", format: 9, value: 34,
    holders: [{ playerId: "p1", playerName: "Avery Collins", seasonSet: "2026", matchId: "", roundId: "" }],
  },
  {
    recordId: "r2", teamId: "t1", category: "Lowest 18-hole score", format: 18, value: 71,
    holders: [{ playerId: "p0", playerName: "Casey Bloom", seasonSet: "2023", matchId: "", roundId: "" }],
  },
  {
    recordId: "r3", teamId: "t1", category: "Lowest team dual score", format: 9, value: 158,
    holders: [{ playerId: "team", playerName: "Team", seasonSet: "2025", matchId: "", roundId: "" }],
  },
];

export async function getRecords(teamId: string): Promise<ProgramRecord[]> {
  return MOCK_RECORDS.filter((r) => r.teamId === teamId);
}

export async function saveRecords(teamId: string, records: ProgramRecord[]): Promise<void> {
  MOCK_RECORDS = [...MOCK_RECORDS.filter((r) => r.teamId !== teamId), ...records];
}
