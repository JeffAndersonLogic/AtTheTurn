import type { SeasonSummary } from "../types/schema";

/**
 * Mock data ported from AtTheTurn-App-v4.jsx MOCK_SEASONS. v4's UI shows a
 * short editorial `note` per season ("Conference runner-up") that isn't
 * part of the canonical SeasonSummary shape in the schema doc — it's kept
 * here as display-only sugar so the Record Book UI is preserved exactly,
 * not folded into schema.ts.
 * TODO(Firebase): swap for getDocs on `teams/${teamId}/seasons`
 * (doc ID = season year, per RecordBook-Logic.md §4.1).
 */
export type SeasonSummaryWithNote = SeasonSummary & { note?: string };

let MOCK_SEASONS: SeasonSummaryWithNote[] = [
  {
    seasonYear: "2026", teamId: "t1", wins: 9, losses: 3, ties: 0,
    matchIds: [], invitationalResults: [], rosterSnapshot: [],
    closedAt: "2026-11-15T00:00:00Z", note: "Conference runner-up",
  },
  {
    seasonYear: "2025", teamId: "t1", wins: 11, losses: 1, ties: 0,
    matchIds: [], invitationalResults: [], rosterSnapshot: [],
    closedAt: "2025-11-15T00:00:00Z", note: "State champions",
  },
];

export async function getSeasons(teamId: string): Promise<SeasonSummaryWithNote[]> {
  return MOCK_SEASONS.filter((s) => s.teamId === teamId).sort((a, b) => Number(b.seasonYear) - Number(a.seasonYear));
}

export async function saveSeasonSummary(summary: SeasonSummaryWithNote): Promise<void> {
  MOCK_SEASONS = [summary, ...MOCK_SEASONS.filter((s) => s.seasonYear !== summary.seasonYear)];
}
