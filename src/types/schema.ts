import type { Timestamp } from "firebase/firestore";

/**
 * Firestore data model — copied verbatim from AtTheTurn-Data-Schema.md,
 * with the schema deltas from AtTheTurn-RecordBook-Logic.md §5 folded in
 * (marked inline). Source of truth for every collection under
 * teams/{teamId}; see the schema doc for the collection map and the
 * Record Book logic doc for aggregation rules that consume these shapes.
 */

/** Per-team confirmed scoring settings (RecordBook-Logic.md §5, §6) */
export interface TeamSettings {
  countingScores: number; // CONFIRMED: 4
  lineupSize: number; // CONFIRMED: 5
  dualTiebreaker: "fifth_score" | "record_tie"; // CONFIRMED: "fifth_score"
  nineHoleSplitsCount: boolean; // CONFIRMED: false
}

/** Team (root doc — holds branding) */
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
  settings: TeamSettings; // delta: RecordBook-Logic.md §5
  createdAt: Timestamp;
}

/** Coach */
export interface Coach {
  coachId: string; // matches Firebase Auth uid
  teamId: string;
  name: string;
  email: string;
  role: "head" | "assistant";
}

/** Player (Roster) */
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

/** Parent */
export interface Parent {
  parentId: string; // matches Firebase Auth uid
  teamId: string;
  name: string;
  email: string;
  phone?: string;
  linkedPlayerIds: string[]; // usually one, supports siblings
}

/** Per-opponent dual/tri-meet result (RecordBook-Logic.md §1.2) */
export type MatchResults = { [opponentName: string]: "W" | "L" | "T" };

/** Invitational/tournament placement (RecordBook-Logic.md §1.3) */
export interface MatchPlacement {
  finish: number;
  fieldSize: number;
}

/** Match (Schedule) */
export interface Match {
  matchId: string;
  teamId: string;
  season: string; // "2027" — used for Record Book rollup
  date: Timestamp | string;
  opponent: string[]; // array supports invitationals/multi-team
  course: {
    name: string;
    address?: string;
    teeTime?: string;
  };
  type: "dual" | "invitational" | "tournament";
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
  rosterPlayerIds: string[]; // who's competing in this match
  format: 9 | 18; // delta: RecordBook-Logic.md §5
  results?: MatchResults; // delta: per-opponent W/L/T, duals/tri-meets
  placement?: MatchPlacement; // delta: invitationals
  finalizedManually?: boolean; // delta: coach-confirmed via "Finalize match"
}

/** Round hole-score entry — null strokes means not yet entered */
export interface HoleScore {
  par: number;
  strokes: number | null;
}

/**
 * Round (Live Scoring — the real-time piece).
 * One document per player per match. Parents write hole scores here;
 * coach's leaderboard listens here.
 */
export interface Round {
  roundId: string; // convention: playerId
  matchId: string;
  playerId: string;
  playerName: string; // denormalized for leaderboard display
  holeScores: {
    [holeNumber: number]: HoleScore;
  };
  totalScore: number; // denormalized, recomputed on each write
  toPar: number; // denormalized, drives color-coding
  // delta: RecordBook-Logic.md §2 — WD/DQ/NC excluded from team score & records
  status: "not_started" | "in_progress" | "completed" | "WD" | "DQ" | "NC";
  enteredBy: string; // parentId
  lastUpdated: Timestamp;
}

/** Snack Slot */
export interface SnackSlot {
  slotId: string;
  matchId: string;
  label: string; // "Post-match snacks", "Water/Gatorade"
  claimedByParentId?: string;
  claimedByName?: string; // denormalized for display without a join
}

/** Photo */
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

/** Season Summary (Record Book). Doc ID = seasonYear (natural key, §4.1). */
export interface SeasonSummary {
  seasonYear: string; // "2027"
  teamId: string;
  wins: number;
  losses: number;
  ties: number; // delta: RecordBook-Logic.md §1.1/§5
  matchIds: string[]; // all completed matches that season
  invitationalResults: Array<{ matchId: string; finish: number; fieldSize: number }>; // delta: §5
  rosterSnapshot: string[]; // playerIds active that season
  closedAt: Timestamp | string; // when coach "closed" the season
}

/** A single holder of a standing record — supports co-holders on ties (§3.3) */
export interface RecordHolder {
  playerId: string;
  playerName: string;
  seasonSet: string; // "2025" — when it was set
  matchId: string;
  roundId: string; // delta: provenance, §3.6
}

/** Record (Record Book) */
export interface ProgramRecord {
  recordId: string;
  teamId: string;
  category: string; // "Lowest 18-hole score", "Lowest 9-hole score", "Lowest team dual score"
  format: 9 | 18; // delta: RecordBook-Logic.md §3.1 — 9 and 18 hole records never compared
  value: number; // the score itself
  holders: RecordHolder[]; // delta: replaces single-holder fields, §3.3
}

/** Award (Record Book) */
export interface Award {
  awardId: string;
  teamId: string;
  seasonYear: string;
  title: string; // "MVP", "Coach's Award", "Most Improved"
  playerId: string;
  playerName: string;
}
