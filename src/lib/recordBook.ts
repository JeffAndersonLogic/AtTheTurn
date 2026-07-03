// AtTheTurn — Record Book aggregation logic.
// Pure functions implementing AtTheTurn-RecordBook-Logic.md. No Firestore
// calls in here — everything takes plain data in and returns plain data out,
// so the same inputs always produce the same outputs (§4.1 idempotency).

import type { Timestamp } from "firebase/firestore";
import type { Match, ProgramRecord, RecordHolder, Round, SeasonSummary, TeamSettings } from "../types/schema";

// Confirmed defaults (RecordBook-Logic.md §6) — seed value for new teams.
// Still a per-team setting, not a constant, so other pilot programs can differ.
export const DEFAULT_TEAM_SETTINGS: TeamSettings = {
  countingScores: 4,
  lineupSize: 5,
  dualTiebreaker: "fifth_score",
  nineHoleSplitsCount: false,
};

const isEligibleRound = (round: Round): boolean =>
  round.status === "completed";

const isEligibleMatch = (match: Match): boolean =>
  match.status === "completed" || match.finalizedManually === true;

/* ---------- §1 Win/Loss accounting + §1.3 invitationals + §5 SeasonSummary ---------- */

export function computeSeasonSummary(
  season: string,
  teamId: string,
  matches: Match[],
  rounds: Round[]
): Omit<SeasonSummary, "closedAt"> {
  const seasonMatches = matches.filter(
    (m) => m.season === season && m.status !== "cancelled" && isEligibleMatch(m)
  );

  let wins = 0;
  let losses = 0;
  let ties = 0;
  const invitationalResults: SeasonSummary["invitationalResults"] = [];
  const matchIds: string[] = [];

  for (const match of seasonMatches) {
    matchIds.push(match.matchId);

    if (match.type === "dual") {
      // §1.2 — a tri/quad-meet is multiple simultaneous duals: one W/L/T per
      // opponent, not one combined result.
      const results = match.results ?? {};
      for (const outcome of Object.values(results)) {
        if (outcome === "W") wins++;
        else if (outcome === "L") losses++;
        else if (outcome === "T") ties++;
      }
    } else if (match.placement) {
      // §1.3 — invitationals/tournaments don't count toward dual W/L; placement only.
      invitationalResults.push({
        matchId: match.matchId,
        finish: match.placement.finish,
        fieldSize: match.placement.fieldSize,
      });
    }
  }

  // §4.4 — every player with at least one round that season, regardless of
  // current active status. Archiving a player never deletes history.
  const seasonMatchIds = new Set(seasonMatches.map((m) => m.matchId));
  const rosterSnapshot = Array.from(
    new Set(rounds.filter((r) => seasonMatchIds.has(r.matchId)).map((r) => r.playerId))
  );

  return { seasonYear: season, teamId, wins, losses, ties, matchIds, invitationalResults, rosterSnapshot };
}

/* ---------- §2/§3 Standing records ---------- */

const sumRange = (
  holeScores: Round["holeScores"],
  holes: number[]
): { strokes: number; thru: number } => {
  let strokes = 0;
  let thru = 0;
  for (const h of holes) {
    const cell = holeScores[h];
    if (cell && cell.strokes != null) {
      strokes += cell.strokes;
      thru++;
    }
  }
  return { strokes, thru };
};

interface Candidate {
  value: number;
  format: 9 | 18;
  playerId: string;
  playerName: string;
  seasonSet: string;
  matchId: string;
  roundId: string;
}

/**
 * Recomputes every standing record from source rounds — never incrementally
 * appended. Running this twice on the same data yields the same output;
 * that's what makes closeSeason idempotent (§4.1) and safe to re-run after
 * a reopen-and-correct (§4.2). A record kept alive only by a bad data entry
 * simply disappears the next time this runs.
 */
export function checkRecords(rounds: Round[], matches: Match[], settings: TeamSettings): ProgramRecord[] {
  const matchById = new Map(matches.map((m) => [m.matchId, m]));

  const nineHoleCandidates: Candidate[] = [];
  const eighteenHoleCandidates: Candidate[] = [];
  // Team dual score candidates, bucketed by format.
  const teamCandidates: Record<9 | 18, Candidate[]> = { 9: [], 18: [] };

  // Group eligible individual rounds by match for the team-score pass.
  const roundsByMatch = new Map<string, Round[]>();

  for (const round of rounds) {
    if (!isEligibleRound(round)) continue;
    const match = matchById.get(round.matchId);
    if (!match || !isEligibleMatch(match)) continue;

    if (!roundsByMatch.has(match.matchId)) roundsByMatch.set(match.matchId, []);
    roundsByMatch.get(match.matchId)!.push(round);

    const allHoles = Object.keys(round.holeScores).map(Number).sort((a, b) => a - b);

    if (match.format === 9) {
      const { strokes, thru } = sumRange(round.holeScores, allHoles);
      if (thru === allHoles.length && allHoles.length > 0) {
        nineHoleCandidates.push({
          value: strokes, format: 9, playerId: round.playerId, playerName: round.playerName,
          seasonSet: match.season, matchId: match.matchId, roundId: round.roundId,
        });
      }
    } else if (match.format === 18) {
      const { strokes, thru } = sumRange(round.holeScores, allHoles);
      if (thru === allHoles.length && allHoles.length > 0) {
        eighteenHoleCandidates.push({
          value: strokes, format: 18, playerId: round.playerId, playerName: round.playerName,
          seasonSet: match.season, matchId: match.matchId, roundId: round.roundId,
        });
      }

      // §3.2 — front/back-nine splits of an 18-hole round only count toward
      // 9-hole records when the team has opted in.
      if (settings.nineHoleSplitsCount && allHoles.length === 18) {
        const front = allHoles.slice(0, 9);
        const back = allHoles.slice(9, 18);
        const frontTotals = sumRange(round.holeScores, front);
        const backTotals = sumRange(round.holeScores, back);
        if (frontTotals.thru === 9) {
          nineHoleCandidates.push({
            value: frontTotals.strokes, format: 9, playerId: round.playerId, playerName: round.playerName,
            seasonSet: match.season, matchId: match.matchId, roundId: round.roundId,
          });
        }
        if (backTotals.thru === 9) {
          nineHoleCandidates.push({
            value: backTotals.strokes, format: 9, playerId: round.playerId, playerName: round.playerName,
            seasonSet: match.season, matchId: match.matchId, roundId: round.roundId,
          });
        }
      }
    }
  }

  // §3.5 — lowest team dual score: duals only, full counting lineup required.
  for (const [matchId, matchRounds] of roundsByMatch) {
    const match = matchById.get(matchId);
    if (!match || match.type !== "dual") continue;
    if (matchRounds.length < settings.countingScores) continue;

    const totals = matchRounds
      .map((r) => ({ round: r, ...roundStrokes(r) }))
      .filter((t) => t.thru === Object.keys(t.round.holeScores).length && t.thru > 0)
      .sort((a, b) => a.strokes - b.strokes);

    if (totals.length < settings.countingScores) continue;
    const counting = totals.slice(0, settings.countingScores);
    const teamScore = counting.reduce((sum, t) => sum + t.strokes, 0);

    teamCandidates[match.format].push({
      value: teamScore, format: match.format, playerId: "team", playerName: "Team",
      seasonSet: match.season, matchId: match.matchId, roundId: matchId,
    });
  }

  const records: ProgramRecord[] = [];
  let recordCounter = 0;
  const buildRecord = (category: string, format: 9 | 18, candidates: Candidate[]): ProgramRecord | null => {
    if (candidates.length === 0) return null;
    const min = Math.min(...candidates.map((c) => c.value));
    const holders: RecordHolder[] = candidates
      .filter((c) => c.value === min)
      .map((c) => ({
        playerId: c.playerId, playerName: c.playerName, seasonSet: c.seasonSet,
        matchId: c.matchId, roundId: c.roundId,
      }));
    recordCounter++;
    return {
      recordId: `${category}-${format}`.toLowerCase().replace(/\s+/g, "-") + `-${recordCounter}`,
      teamId: "", // filled in by caller (closeSeason) — pure function has no team context otherwise
      category, format, value: min, holders,
    };
  };

  const nine = buildRecord("Lowest 9-hole score", 9, nineHoleCandidates);
  const eighteen = buildRecord("Lowest 18-hole score", 18, eighteenHoleCandidates);
  const teamNine = buildRecord("Lowest team dual score", 9, teamCandidates[9]);
  const teamEighteen = buildRecord("Lowest team dual score", 18, teamCandidates[18]);

  for (const r of [nine, eighteen, teamNine, teamEighteen]) if (r) records.push(r);
  return records;
}

const roundStrokes = (round: Round): { strokes: number; thru: number } => {
  const holes = Object.keys(round.holeScores).map(Number);
  return sumRange(round.holeScores, holes);
};

/* ---------- §4 Season close mechanics ---------- */

export type CloseSeasonResult =
  | { ok: true; seasonSummary: SeasonSummary; records: ProgramRecord[] }
  | { ok: false; blocking: string[] };

/**
 * Close Season — recomputes everything from source data every time (§4.1),
 * so calling it twice with identical inputs produces identical output. Never
 * mutates or incrementally appends to prior results.
 */
export function closeSeason(
  season: string,
  teamId: string,
  matches: Match[],
  rounds: Round[],
  settings: TeamSettings,
  closedAt: Timestamp
): CloseSeasonResult {
  // §4.3 — blocking conditions: an in_progress match that hasn't been
  // manually finalized means we can't trust the W/L totals yet.
  const blocking = matches
    .filter((m) => m.season === season && m.status === "in_progress" && !m.finalizedManually)
    .map((m) => `Match ${m.matchId} vs ${m.opponent.join(", ")} is still in progress — end or finalize it before closing the season.`);

  if (blocking.length > 0) {
    return { ok: false, blocking };
  }

  const summary = computeSeasonSummary(season, teamId, matches, rounds);
  // Records recompute across ALL seasons' rounds, not just the one being
  // closed (§4.1) — a season close can surface a record set in an earlier year.
  const records = checkRecords(rounds, matches, settings).map((r) => ({ ...r, teamId }));

  return {
    ok: true,
    seasonSummary: { ...summary, closedAt },
    records,
  };
}
