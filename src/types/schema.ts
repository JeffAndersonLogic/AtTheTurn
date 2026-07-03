// AtTheTurn — Firestore data model.
// Interfaces copied verbatim from AtTheTurn-Data-Schema.md, extended with the
// schema deltas confirmed in AtTheTurn-RecordBook-Logic.md §5.

import type { Timestamp } from "firebase/firestore";

/* ---------- Team (root doc — holds branding) ---------- */
export interface Team {
  teamId: string;
  schoolName: string; // "Lincoln High School"
  teamName: string; // "Lincoln Girls Golf"
  mascot?: string;
  currentSeason: string; // "2027"
  branding: {
    primaryColor: string; // hex, school color
    secondaryColor: string;
    logoUrl?: string; // Storage path
  };
  // RecordBook-Logic.md §5 — per-team scoring/record settings, seeded with
  // Jeff's confirmed conference rules but configurable for other pilot programs.
  settings: TeamSettings;
  createdAt: Timestamp;
}

export interface TeamSettings {
  countingScores: number; // e.g. 4 — how many of the lineup's scores count
  lineupSize: number; // e.g. 5 — full roster size for a match
  dualTiebreaker: "fifth_score" | "record_tie";
  nineHoleSplitsCount: boolean; // does a front/back 9 split of an 18-hole round count toward 9-hole records?
}

/* ---------- Coach ---------- */
export interface Coach {
  coachId: string; // matches Firebase Auth uid
  teamId: string;
  name: string;
  email: string;
  role: "head" | "assistant";
}

/* ---------- Player (Roster) ---------- */
export interface Player {
  playerId: string;
  teamId: string;
  firstName: string;
  lastName: string;
  grade: 9 | 10 | 11 | 12;
  graduationYear: number;
  parentIds: string[]; // links to Parent docs
  active: boolean;
  photoUrl?: string;
  joinedDate: Timestamp;
}

/* ---------- Parent ---------- */
export interface Parent {
  parentId: string; // matches Firebase Auth uid
  teamId: string;
  name: string;
  email: string;
  phone?: string;
  linkedPlayerIds: string[]; // usually one, supports siblings
}

/* ---------- Match (Schedule) ---------- */
export interface Match {
  matchId: string;
  teamId: string;
  season: string; // "2027" — used for Record Book rollup
  date: Timestamp;
  opponent: string[]; // array supports invitationals/multi-team
  course: {
    name: string;
    address?: string;
    teeTime?: string;
  };
  type: "dual" | "invitational" | "tournament";
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
  rosterPlayerIds: string[]; // who's competing in this match

  // RecordBook-Logic.md §5 additions:
  format: 9 | 18;
  // One W/L/T per opponent — a tri/quad-meet records one result per opponent,
  // not a single combined result (§1.2). A dual match has exactly one key.
  results?: { [opponentName: string]: "W" | "L" | "T" };
  // Invitationals/tournaments don't produce a W/L result — they produce a placement (§1.3).
  placement?: { finish: number; fieldSize: number };
  // Suspended/incomplete matches can't auto-resolve; the coach finalizes them manually (§1.4, §2).
  finalizedManually?: boolean;
}

/* ---------- Round (Live Scoring — the real-time piece) ---------- */
// One document per player per match. Parents write hole scores here; coach's leaderboard listens here.
export interface Round {
  roundId: string; // convention: playerId
  matchId: string;
  playerId: string;
  playerName: string; // denormalized for leaderboard display
  holeScores: {
    [holeNumber: number]: {
      par: number;
      strokes: number | null; // null = not yet entered
    };
  };
  totalScore: number; // denormalized, recomputed on each write
  toPar: number; // denormalized, drives color-coding
  // RecordBook-Logic.md §2 — "WD" | "DQ" | "NC" added: excluded from team score
  // and from all record checks.
  status: "not_started" | "in_progress" | "completed" | "WD" | "DQ" | "NC";
  enteredBy: string; // parentId
  lastUpdated: Timestamp;
}

/* ---------- Snack Slot ---------- */
export interface SnackSlot {
  slotId: string;
  matchId: string;
  label: string; // "Post-match snacks", "Water/Gatorade"
  claimedByParentId?: string;
  claimedByName?: string; // denormalized for display without a join
}

/* ---------- Photo ---------- */
export interface Photo {
  photoId: string;
  teamId: string;
  matchId?: string; // optional tag to an event
  uploadedByParentId: string;
  storageUrl: string;
  caption?: string;
  approved: boolean; // coach approval gate before public display
  uploadedAt: Timestamp;
}

/* ---------- Season Summary (Record Book) ---------- */
// Doc ID = seasonYear (natural key) — see RecordBook-Logic.md §4.1 (idempotent close).
export interface SeasonSummary {
  seasonYear: string; // "2027"
  teamId: string;
  wins: number;
  losses: number;
  ties: number; // RecordBook-Logic.md §5
  matchIds: string[]; // all completed matches that season
  invitationalResults: Array<{ matchId: string; finish: number; fieldSize: number }>; // RecordBook-Logic.md §5
  rosterSnapshot: string[]; // playerIds active that season
  closedAt: Timestamp; // when coach "closed" the season
  note?: string; // optional freeform blurb for display, e.g. "State champions"
}

/* ---------- Record (Record Book) ---------- */
export interface RecordHolder {
  playerId: string;
  playerName: string; // denormalized, survives roster turnover
  seasonSet: string; // "2025" — when it was set
  matchId: string; // provenance — link back to the match
  roundId: string; // provenance — link back to the exact scorecard (§3.6)
}

export interface ProgramRecord {
  recordId: string;
  teamId: string;
  category: string; // "Lowest 18-hole score", "Lowest 9-hole score"
  format: 9 | 18; // RecordBook-Logic.md §3.1 — 9 and 18 hole records never compared
  value: number; // the score itself
  // RecordBook-Logic.md §3.3 — a tying score creates a co-holder, never displaces
  // the original. Replaces the single-holder fields from the v1 schema doc.
  holders: RecordHolder[];
}

/* ---------- Award (Record Book) ---------- */
export interface Award {
  awardId: string;
  teamId: string;
  seasonYear: string;
  title: string; // "MVP", "Coach's Award", "Most Improved"
  playerId: string;
  playerName: string;
}
