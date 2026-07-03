import type { Match } from "../types/schema";

/**
 * Mock data ported from AtTheTurn-App-v4.jsx MOCK_MATCHES, extended with
 * the schema deltas from RecordBook-Logic.md §5 (format, results,
 * placement, finalizedManually). All matches are 9-hole — the confirmed
 * golf logic (handoff brief §6) — so `format` is always 9 for now.
 * TODO(Firebase): swap for getDocs on `teams/${teamId}/matches`.
 */
const MOCK_MATCHES: Match[] = [
  {
    matchId: "m1", teamId: "t1", season: "2027", date: "2027-04-08", opponent: ["Roosevelt"],
    course: { name: "Cedar Ridge GC", teeTime: "3:30 PM" },
    type: "dual", status: "completed", rosterPlayerIds: ["p1", "p2", "p3", "p4", "p5"],
    format: 9, results: { Roosevelt: "W" },
  },
  {
    matchId: "m2", teamId: "t1", season: "2027", date: "2027-04-15", opponent: ["Westview"],
    course: { name: "Prairie Bend GC", teeTime: "3:45 PM" },
    type: "dual", status: "in_progress", rosterPlayerIds: ["p1", "p2", "p3", "p4", "p6"],
    format: 9,
  },
  {
    matchId: "m3", teamId: "t1", season: "2027", date: "2027-04-22", opponent: ["Kennedy", "Jefferson", "Central"],
    course: { name: "Oak Hollow CC", teeTime: "9:00 AM" },
    type: "invitational", status: "scheduled", rosterPlayerIds: ["p1", "p2", "p3", "p4", "p5", "p6"],
    format: 9,
  },
];

export async function getMatches(teamId: string): Promise<Match[]> {
  return MOCK_MATCHES.filter((m) => m.teamId === teamId);
}
