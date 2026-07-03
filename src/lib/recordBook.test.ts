import { describe, expect, it } from "vitest";
import { Timestamp } from "firebase/firestore";
import { DEFAULT_TEAM_SETTINGS, closeSeason } from "./recordBook";
import type { Match, Round } from "../types/schema";

const ts = () => Timestamp.fromMillis(0);

const mkRound = (overrides: Partial<Round>): Round => ({
  roundId: "r",
  matchId: "m",
  playerId: "p",
  playerName: "Player",
  holeScores: {},
  totalScore: 0,
  toPar: 0,
  status: "completed",
  enteredBy: "pa",
  lastUpdated: ts(),
  ...overrides,
});

const nineHoles = (scores: number[]) =>
  Object.fromEntries(
    [4, 3, 5, 4, 4, 3, 4, 5, 4].map((par, i) => [i + 1, { par, strokes: scores[i] }])
  );

const matches: Match[] = [
  {
    matchId: "m1", teamId: "t1", season: "2027", date: ts(), opponent: ["Roosevelt"],
    course: { name: "Cedar Ridge GC" }, type: "dual", status: "completed",
    rosterPlayerIds: ["p1", "p2", "p3", "p4", "p5"], format: 9,
    results: { Roosevelt: "W" },
  },
  {
    matchId: "m2", teamId: "t1", season: "2027", date: ts(), opponent: ["Westview"],
    course: { name: "Prairie Bend GC" }, type: "dual", status: "completed",
    rosterPlayerIds: ["p1", "p2", "p3", "p4", "p6"], format: 9,
    results: { Westview: "L" },
  },
  {
    matchId: "m3", teamId: "t1", season: "2027", date: ts(),
    opponent: ["Kennedy", "Jefferson", "Central"], course: { name: "Oak Hollow CC" },
    type: "invitational", status: "completed", rosterPlayerIds: ["p1", "p2", "p3", "p4", "p5", "p6"],
    format: 18, placement: { finish: 3, fieldSize: 12 },
  },
];

const rounds: Round[] = [
  mkRound({ roundId: "p1-m1", matchId: "m1", playerId: "p1", playerName: "Avery Collins", holeScores: nineHoles([4, 3, 5, 4, 4, 3, 4, 5, 4]) }), // 36
  mkRound({ roundId: "p2-m1", matchId: "m1", playerId: "p2", playerName: "Maya Torres", holeScores: nineHoles([5, 3, 6, 4, 5, 3, 4, 5, 4]) }), // 39
  mkRound({ roundId: "p3-m1", matchId: "m1", playerId: "p3", playerName: "Quinn Harper", holeScores: nineHoles([4, 4, 5, 4, 4, 4, 4, 5, 4]) }), // 38
  mkRound({ roundId: "p4-m1", matchId: "m1", playerId: "p4", playerName: "Riley Okafor", holeScores: nineHoles([6, 3, 5, 5, 4, 3, 4, 5, 4]) }), // 39
  mkRound({ roundId: "p5-m1", matchId: "m1", playerId: "p5", playerName: "Sophie Lindqvist", holeScores: nineHoles([5, 4, 5, 5, 5, 4, 5, 5, 5]) }), // 43

  mkRound({ roundId: "p1-m2", matchId: "m2", playerId: "p1", playerName: "Avery Collins", holeScores: nineHoles([5, 3, 5, 4, 4, 3, 4, 5, 4]) }), // 37
  mkRound({ roundId: "p2-m2", matchId: "m2", playerId: "p2", playerName: "Maya Torres", holeScores: nineHoles([5, 3, 6, 4, 5, 3, 4, 5, 4]) }), // 39
  mkRound({ roundId: "p3-m2", matchId: "m2", playerId: "p3", playerName: "Quinn Harper", holeScores: nineHoles([4, 4, 5, 4, 4, 4, 4, 5, 4]) }), // 38
  mkRound({ roundId: "p4-m2", matchId: "m2", playerId: "p4", playerName: "Riley Okafor", holeScores: nineHoles([6, 3, 5, 5, 4, 3, 4, 5, 4]) }), // 39
  mkRound({ roundId: "p6-m2", matchId: "m2", playerId: "p6", playerName: "Jordan Whitfield", holeScores: nineHoles([4, 3, 5, 4, 4, 3, 4, 5, 4]) }), // 36
];

describe("closeSeason", () => {
  it("is idempotent — identical inputs produce identical output (spec §4.1)", () => {
    const closedAt = Timestamp.fromMillis(1234567890);
    const first = closeSeason("2027", "t1", matches, rounds, DEFAULT_TEAM_SETTINGS, closedAt);
    const second = closeSeason("2027", "t1", matches, rounds, DEFAULT_TEAM_SETTINGS, closedAt);
    expect(second).toEqual(first);
  });

  it("aggregates dual W/L and invitational placement separately (spec §1.1, §1.3)", () => {
    const result = closeSeason("2027", "t1", matches, rounds, DEFAULT_TEAM_SETTINGS, ts());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.seasonSummary.wins).toBe(1);
    expect(result.seasonSummary.losses).toBe(1);
    expect(result.seasonSummary.ties).toBe(0);
    expect(result.seasonSummary.invitationalResults).toEqual([{ matchId: "m3", finish: 3, fieldSize: 12 }]);
    expect(result.seasonSummary.matchIds.sort()).toEqual(["m1", "m2", "m3"]);
  });

  it("blocks when a match is in_progress and not manually finalized (spec §4.3)", () => {
    const blockedMatches: Match[] = [
      ...matches,
      {
        matchId: "m4", teamId: "t1", season: "2027", date: ts(), opponent: ["Central"],
        course: { name: "Course" }, type: "dual", status: "in_progress",
        rosterPlayerIds: [], format: 9,
      },
    ];
    const result = closeSeason("2027", "t1", blockedMatches, rounds, DEFAULT_TEAM_SETTINGS, ts());
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.blocking).toHaveLength(1);
    expect(result.blocking[0]).toContain("m4");
  });

  it("finds the lowest 9-hole score and co-holders on a tie (spec §3.3)", () => {
    const result = closeSeason("2027", "t1", matches, rounds, DEFAULT_TEAM_SETTINGS, ts());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const nineHoleRecord = result.records.find((r) => r.category === "Lowest 9-hole score");
    expect(nineHoleRecord?.value).toBe(36);
    expect(nineHoleRecord?.holders.map((h) => h.playerId).sort()).toEqual(["p1", "p6"]);
  });

  it("only counts dual matches with a full counting lineup toward team records (spec §3.5)", () => {
    const result = closeSeason("2027", "t1", matches, rounds, DEFAULT_TEAM_SETTINGS, ts());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const teamRecord = result.records.find((r) => r.category === "Lowest team dual score" && r.format === 9);
    // m1 top-4 of [36, 38, 39, 39, 43] = 36+38+39+39 = 152
    // m2 top-4 of [36, 37, 38, 39]    = 36+37+38+39 = 150
    expect(teamRecord?.value).toBe(150);
  });

  it("re-closing after correcting a score changes the outcome (spec §4.2 reopen and correct)", () => {
    const before = closeSeason("2027", "t1", matches, rounds, DEFAULT_TEAM_SETTINGS, ts());
    expect(before.ok).toBe(true);
    if (!before.ok) return;
    const nineHoleBefore = before.records.find((r) => r.category === "Lowest 9-hole score");
    expect(nineHoleBefore?.value).toBe(36);

    const correctedRounds = rounds.map((r) =>
      r.roundId === "p1-m1" ? { ...r, holeScores: nineHoles([9, 3, 5, 4, 4, 3, 4, 5, 4]) } : r
    );
    const after = closeSeason("2027", "t1", matches, correctedRounds, DEFAULT_TEAM_SETTINGS, ts());
    expect(after.ok).toBe(true);
    if (!after.ok) return;
    const nineHoleAfter = after.records.find((r) => r.category === "Lowest 9-hole score");
    // p1's erroneous 36 is gone; only p6's 36 remains as sole holder.
    expect(nineHoleAfter?.value).toBe(36);
    expect(nineHoleAfter?.holders.map((h) => h.playerId)).toEqual(["p6"]);
  });
});
