// AtTheTurn — shared mock seed data, copied verbatim from AtTheTurn-App-v4.jsx's
// MOCK_* constants. This is the one shared source the per-collection service
// files below read from. Not itself a "service" — nothing outside src/services
// should import from here directly.
//
// TODO(firebase): once Firestore is wired (handoff brief §6), this file goes
// away entirely and each service function issues its own query instead.

import { mkHoles } from "../lib/scoring";
import { DEFAULT_TEAM_SETTINGS } from "../lib/recordBook";
import type { Award, Coach, Match, Parent, Photo, Player, ProgramRecord, Round, SeasonSummary, SnackSlot, Team } from "../types/schema";

export const TEAM_ID = "t1";

export const MOCK_TEAM: Omit<Team, "createdAt"> = {
  teamId: TEAM_ID,
  schoolName: "Lincoln High School",
  teamName: "Lincoln Girls Golf",
  currentSeason: "2027",
  branding: { primaryColor: "#7A1F2B", secondaryColor: "#C9A46A" },
  settings: DEFAULT_TEAM_SETTINGS,
};

export const MOCK_COACHES: Coach[] = [
  { coachId: "c1", teamId: TEAM_ID, name: "Jeff Anderson", email: "jeff@example.com", role: "head" },
];

export const MOCK_PLAYERS: Array<Omit<Player, "photoUrl" | "joinedDate">> = [
  { playerId: "p1", teamId: TEAM_ID, firstName: "Avery", lastName: "Collins", grade: 12, graduationYear: 2027, parentIds: ["pa1"], active: true },
  { playerId: "p2", teamId: TEAM_ID, firstName: "Maya", lastName: "Torres", grade: 11, graduationYear: 2028, parentIds: ["pa2"], active: true },
  { playerId: "p3", teamId: TEAM_ID, firstName: "Quinn", lastName: "Harper", grade: 10, graduationYear: 2029, parentIds: ["pa3"], active: true },
  { playerId: "p4", teamId: TEAM_ID, firstName: "Riley", lastName: "Okafor", grade: 12, graduationYear: 2027, parentIds: ["pa4"], active: true },
  { playerId: "p5", teamId: TEAM_ID, firstName: "Sophie", lastName: "Lindqvist", grade: 9, graduationYear: 2030, parentIds: ["pa5"], active: true },
  { playerId: "p6", teamId: TEAM_ID, firstName: "Jordan", lastName: "Whitfield", grade: 11, graduationYear: 2028, parentIds: ["pa2"], active: true },
];

export const MOCK_PARENTS: Parent[] = [
  { parentId: "pa1", teamId: TEAM_ID, name: "Dan Collins", email: "dcollins@example.com", linkedPlayerIds: ["p1"] },
  { parentId: "pa2", teamId: TEAM_ID, name: "Elena Torres", email: "etorres@example.com", linkedPlayerIds: ["p2", "p6"] },
  { parentId: "pa3", teamId: TEAM_ID, name: "Sam Harper", email: "sharper@example.com", linkedPlayerIds: ["p3"] },
  { parentId: "pa4", teamId: TEAM_ID, name: "Ada Okafor", email: "aokafor@example.com", linkedPlayerIds: ["p4"] },
  { parentId: "pa5", teamId: TEAM_ID, name: "Nils Lindqvist", email: "nlindqvist@example.com", linkedPlayerIds: ["p5"] },
];

// Demo identity for Parent mode — Elena Torres, linked to two siblings.
// Temporary stand-in for Firebase Auth (handoff brief §Step 4b) — replace with
// the signed-in parent's own uid/doc once Auth is wired.
export const DEMO_PARENT_ID = "pa2";

export const MOCK_MATCHES: Array<Omit<Match, "date"> & { date: string }> = [
  {
    matchId: "m1", teamId: TEAM_ID, season: "2027", date: "2027-04-08", opponent: ["Roosevelt"],
    course: { name: "Cedar Ridge GC", teeTime: "3:30 PM" },
    type: "dual", status: "completed", rosterPlayerIds: ["p1", "p2", "p3", "p4", "p5"],
    format: 9, results: { Roosevelt: "W" },
  },
  {
    matchId: "m2", teamId: TEAM_ID, season: "2027", date: "2027-04-15", opponent: ["Westview"],
    course: { name: "Prairie Bend GC", teeTime: "3:45 PM" },
    type: "dual", status: "in_progress", rosterPlayerIds: ["p1", "p2", "p3", "p4", "p6"],
    format: 9,
  },
  {
    matchId: "m3", teamId: TEAM_ID, season: "2027", date: "2027-04-22", opponent: ["Kennedy", "Jefferson", "Central"],
    course: { name: "Oak Hollow CC", teeTime: "9:00 AM" },
    type: "invitational", status: "scheduled", rosterPlayerIds: ["p1", "p2", "p3", "p4", "p5", "p6"],
    format: 18,
  },
];

export const MOCK_ROUNDS: Record<string, Array<Omit<Round, "totalScore" | "toPar" | "lastUpdated">>> = {
  m2: [
    { roundId: "p1", matchId: "m2", playerId: "p1", playerName: "Avery Collins", holeScores: mkHoles([4, 3, 5, 5, 4, 2]), status: "in_progress", enteredBy: "pa1" },
    { roundId: "p2", matchId: "m2", playerId: "p2", playerName: "Maya Torres", holeScores: mkHoles([5, 3, 6, 4, 5, 3]), status: "in_progress", enteredBy: "pa2" },
    { roundId: "p3", matchId: "m2", playerId: "p3", playerName: "Quinn Harper", holeScores: mkHoles([4, 4, 5, 4, 4]), status: "in_progress", enteredBy: "pa3" },
    { roundId: "p4", matchId: "m2", playerId: "p4", playerName: "Riley Okafor", holeScores: mkHoles([6, 3, 5, 5]), status: "in_progress", enteredBy: "pa4" },
    { roundId: "p6", matchId: "m2", playerId: "p6", playerName: "Jordan Whitfield", holeScores: mkHoles([4, 3]), status: "in_progress", enteredBy: "pa2" },
  ],
};

export const MOCK_SNACKS: Record<string, SnackSlot[]> = {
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

export const MOCK_PHOTOS: Photo[] = [];

// Pre-app historical records (set before AtTheTurn existed) — no live
// match/round to link back to, so provenance fields are empty strings rather
// than fabricated ids. Records the app computes itself (via recordBook.ts)
// always carry real matchId/roundId provenance (spec §3.6).
export const MOCK_RECORDS: ProgramRecord[] = [
  { recordId: "r1", teamId: TEAM_ID, category: "Lowest 9-hole score", format: 9, value: 34, holders: [{ playerId: "p1", playerName: "Avery Collins", seasonSet: "2026", matchId: "", roundId: "" }] },
  { recordId: "r2", teamId: TEAM_ID, category: "Lowest 18-hole score", format: 18, value: 71, holders: [{ playerId: "", playerName: "Casey Bloom", seasonSet: "2023", matchId: "", roundId: "" }] },
  { recordId: "r3", teamId: TEAM_ID, category: "Lowest team dual score", format: 9, value: 158, holders: [{ playerId: "team", playerName: "Team", seasonSet: "2025", matchId: "", roundId: "" }] },
];

export const MOCK_AWARDS: Award[] = [
  { awardId: "a1", teamId: TEAM_ID, seasonYear: "2026", title: "MVP", playerId: "p1", playerName: "Avery Collins" },
  { awardId: "a2", teamId: TEAM_ID, seasonYear: "2026", title: "Most Improved", playerId: "p3", playerName: "Quinn Harper" },
  { awardId: "a3", teamId: TEAM_ID, seasonYear: "2026", title: "Coach's Award", playerId: "p4", playerName: "Riley Okafor" },
];

// Pre-app historical seasons — closed before AtTheTurn existed, so there's no
// real closedAt/matchIds/rosterSnapshot to report. Seasons the app closes
// itself (via recordBook.ts closeSeason) always carry that provenance.
export const MOCK_SEASONS: Array<Omit<SeasonSummary, "matchIds" | "invitationalResults" | "rosterSnapshot" | "ties" | "closedAt">> = [
  { seasonYear: "2026", teamId: TEAM_ID, wins: 9, losses: 3, note: "Conference runner-up" },
  { seasonYear: "2025", teamId: TEAM_ID, wins: 11, losses: 1, note: "State champions" },
];
