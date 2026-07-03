import { describe, expect, it } from "vitest";
import type { Match, Round } from "../types/schema";
import { closeSeason, DEFAULT_TEAM_SETTINGS, getBlockingIssues } from "./recordBook";

const TEAM_ID = "t1";
const SEASON = "2027";

function makeRound(overrides: Partial<Round>): Round {
  return {
    roundId: "r",
    matchId: "m1",
    playerId: "p",
    playerName: "Player",
    holeScores: {},
    totalScore: 0,
    toPar: 0,
    status: "completed",
    enteredBy: "pa1",
    lastUpdated: "2027-04-08T00:00:00Z" as unknown as Round["lastUpdated"],
    ...overrides,
  };
}

function makeMatch(overrides: Partial<Match>): Match {
  return {
    matchId: "m1",
    teamId: TEAM_ID,
    season: SEASON,
    date: "2027-04-08",
    opponent: ["Roosevelt"],
    course: { name: "Cedar Ridge GC" },
    type: "dual",
    status: "completed",
    rosterPlayerIds: ["p1", "p2", "p3", "p4", "p5"],
    format: 9,
    ...overrides,
  };
}

const completedDual: Match = makeMatch({ results: { Roosevelt: "W" } });

const fiveRounds: Round[] = [
  makeRound({ roundId: "p1", playerId: "p1", playerName: "Avery Collins", totalScore: 38 }),
  makeRound({ roundId: "p2", playerId: "p2", playerName: "Maya Torres", totalScore: 40 }),
  makeRound({ roundId: "p3", playerId: "p3", playerName: "Quinn Harper", totalScore: 41 }),
  makeRound({ roundId: "p4", playerId: "p4", playerName: "Riley Okafor", totalScore: 45 }),
  makeRound({ roundId: "p5", playerId: "p5", playerName: "Sophie Lindqvist", totalScore: 50 }),
];

describe("closeSeason", () => {
  it("is idempotent — running twice on the same data produces identical output (§4.1)", () => {
    const input = {
      matches: [completedDual],
      roundsByMatch: { m1: fiveRounds },
      existingRecords: [],
      settings: DEFAULT_TEAM_SETTINGS,
      seasonYear: SEASON,
      teamId: TEAM_ID,
      closedAt: "2027-11-01T00:00:00Z",
    };

    const first = closeSeason(input);
    const second = closeSeason(input);

    expect(first).toEqual(second);
    expect(first.ok).toBe(true);
  });

  it("recomputes (not accumulates) records on rerun — a corrected score removes a bogus record (§4.2)", () => {
    const base = {
      matches: [completedDual],
      settings: DEFAULT_TEAM_SETTINGS,
      seasonYear: SEASON,
      teamId: TEAM_ID,
      closedAt: "2027-11-01T00:00:00Z",
    };

    const withTypo = closeSeason({
      ...base,
      roundsByMatch: {
        m1: [
          ...fiveRounds.slice(0, 4),
          makeRound({ roundId: "p5", playerId: "p5", playerName: "Sophie Lindqvist", totalScore: 12 }), // data-entry typo
        ],
      },
      existingRecords: [],
    });
    expect(withTypo.ok).toBe(true);
    if (!withTypo.ok) throw new Error("unreachable");
    const bogusRecord = withTypo.records.find((r) => r.category === "Lowest 9-hole score");
    expect(bogusRecord?.value).toBe(12);

    const corrected = closeSeason({
      ...base,
      roundsByMatch: { m1: fiveRounds },
      existingRecords: withTypo.records, // reuse recordIds, like a real re-close would
    });
    expect(corrected.ok).toBe(true);
    if (!corrected.ok) throw new Error("unreachable");
    const fixedRecord = corrected.records.find((r) => r.category === "Lowest 9-hole score");
    expect(fixedRecord?.value).toBe(38);
    expect(fixedRecord?.recordId).toBe(bogusRecord?.recordId); // stable doc identity preserved
  });

  it("creates co-holders on a tying score instead of displacing the original (§3.3)", () => {
    const tyingRound = makeRound({ roundId: "p2", playerId: "p2", playerName: "Maya Torres", totalScore: 38 });
    const result = closeSeason({
      matches: [completedDual],
      roundsByMatch: { m1: [fiveRounds[0], tyingRound, ...fiveRounds.slice(2)] },
      existingRecords: [],
      settings: DEFAULT_TEAM_SETTINGS,
      seasonYear: SEASON,
      teamId: TEAM_ID,
      closedAt: "2027-11-01T00:00:00Z",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("unreachable");
    const record = result.records.find((r) => r.category === "Lowest 9-hole score");
    expect(record?.value).toBe(38);
    expect(record?.holders).toHaveLength(2);
    expect(record?.holders.map((h) => h.playerId).sort()).toEqual(["p1", "p2"]);
  });

  it("blocks when a match in the season is still in_progress (§4.3)", () => {
    const result = closeSeason({
      matches: [makeMatch({ matchId: "m2", status: "in_progress", results: undefined })],
      roundsByMatch: { m2: [] },
      existingRecords: [],
      settings: DEFAULT_TEAM_SETTINGS,
      seasonYear: SEASON,
      teamId: TEAM_ID,
      closedAt: "2027-11-01T00:00:00Z",
    });
    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("unreachable");
    expect(result.blockingIssues).toHaveLength(1);
    expect(result.blockingIssues[0].matchId).toBe("m2");
  });

  it("excludes WD/DQ/NC rounds from team score and record eligibility (§2, §3.4)", () => {
    const withdrawn = makeRound({ roundId: "p5", playerId: "p5", playerName: "Sophie Lindqvist", totalScore: 1, status: "WD" });
    const result = closeSeason({
      matches: [completedDual],
      roundsByMatch: { m1: [...fiveRounds.slice(0, 4), withdrawn] },
      existingRecords: [],
      settings: DEFAULT_TEAM_SETTINGS,
      seasonYear: SEASON,
      teamId: TEAM_ID,
      closedAt: "2027-11-01T00:00:00Z",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("unreachable");
    const teamRecord = result.records.find((r) => r.category === "Lowest team dual score");
    // top 4 of the 4 remaining completed rounds (38+40+41+45), the WD score never counts
    expect(teamRecord?.value).toBe(38 + 40 + 41 + 45);
    const lowRecord = result.records.find((r) => r.category === "Lowest 9-hole score");
    expect(lowRecord?.holders.some((h) => h.playerId === "p5")).toBe(false);
  });
});

describe("getBlockingIssues", () => {
  it("does not block a completed dual that already has a finalized result", () => {
    const issues = getBlockingIssues([completedDual], { m1: fiveRounds }, SEASON, DEFAULT_TEAM_SETTINGS);
    expect(issues).toHaveLength(0);
  });
});
