import type {
  Match,
  ProgramRecord,
  RecordHolder,
  Round,
  SeasonSummary,
  TeamSettings,
} from "../types/schema";

/**
 * Pure functions implementing AtTheTurn-RecordBook-Logic.md. No Firestore
 * calls in here — callers pass in already-fetched data and persist the
 * result themselves. That's what makes closeSeason's idempotency (§4.1)
 * testable: same inputs must always produce the same output.
 */

/** Seed defaults confirmed July 1, 2026 (RecordBook-Logic.md §6) */
export const DEFAULT_TEAM_SETTINGS: TeamSettings = {
  countingScores: 4,
  lineupSize: 5,
  dualTiebreaker: "fifth_score",
  nineHoleSplitsCount: false,
};

export type RoundsByMatch = Record<string, Round[]>;

const NON_COUNTING_ROUND_STATUSES = new Set(["WD", "DQ", "NC", "not_started", "in_progress"]);

/** Rounds excluded from team score and all record checks (§2, §3.4) */
function isCountingRound(round: Round): boolean {
  return !NON_COUNTING_ROUND_STATUSES.has(round.status);
}

/**
 * Team score = sum of the N lowest counting scores (§2). Returns total:null
 * when fewer than settings.countingScores rounds finished — that incompleteness
 * is what routes a match to the manual "Finalize match" path instead of
 * auto-resolving.
 */
export function computeTeamScore(
  rounds: Round[],
  settings: TeamSettings
): { total: number | null; eligibleCount: number } {
  const eligible = rounds.filter(isCountingRound);
  const sorted = [...eligible].sort((a, b) => a.totalScore - b.totalScore);
  const counting = sorted.slice(0, settings.countingScores);
  if (counting.length < settings.countingScores) {
    return { total: null, eligibleCount: eligible.length };
  }
  return { total: counting.reduce((sum, r) => sum + r.totalScore, 0), eligibleCount: eligible.length };
}

export interface BlockingIssue {
  matchId: string;
  reason: string;
}

/**
 * Close Season refuses to run while any match in the season is unresolved
 * (§4.3): still in_progress, or completed without a finalized result. A
 * match the coach has finalized manually is trusted as-is and never blocks.
 */
export function getBlockingIssues(
  matches: Match[],
  roundsByMatch: RoundsByMatch,
  seasonYear: string,
  settings: TeamSettings
): BlockingIssue[] {
  const issues: BlockingIssue[] = [];

  for (const m of matches) {
    if (m.season !== seasonYear || m.status === "cancelled") continue;

    if (m.status === "in_progress") {
      issues.push({ matchId: m.matchId, reason: "Match is still in progress — end it before closing the season." });
      continue;
    }
    if (m.status !== "completed") continue; // scheduled matches simply haven't happened yet
    if (m.finalizedManually) continue;

    if (m.type === "dual") {
      if (!m.results) {
        issues.push({ matchId: m.matchId, reason: 'Dual result not finalized — use "Finalize match" to record W/L/T.' });
        continue;
      }
      const { total } = computeTeamScore(roundsByMatch[m.matchId] ?? [], settings);
      if (total == null) {
        issues.push({
          matchId: m.matchId,
          reason: `Fewer than ${settings.countingScores} completed rounds — finalize match manually.`,
        });
      }
    } else if (!m.placement) {
      issues.push({ matchId: m.matchId, reason: "Invitational placement not recorded." });
    }
  }

  return issues;
}

export type SeasonSummaryDraft = Omit<SeasonSummary, "closedAt">;

/**
 * Aggregates completed matches for one season into W/L/T + invitational
 * placements + roster snapshot (§1, §4.4). Assumes blocking issues have
 * already been checked — this does not itself validate completeness.
 */
export function computeSeasonSummary(
  matches: Match[],
  roundsByMatch: RoundsByMatch,
  settings: TeamSettings,
  seasonYear: string,
  teamId: string
): SeasonSummaryDraft {
  const seasonMatches = matches.filter((m) => m.season === seasonYear && m.status === "completed");

  let wins = 0, losses = 0, ties = 0;
  const invitationalResults: SeasonSummaryDraft["invitationalResults"] = [];
  const matchIds: string[] = [];
  const rosterSnapshot = new Set<string>();

  for (const m of seasonMatches) {
    matchIds.push(m.matchId);
    for (const playerId of m.rosterPlayerIds) rosterSnapshot.add(playerId);

    if (m.type === "dual") {
      // Tri/quad-meets are multiple simultaneous duals (§1.2) — one W/L/T per opponent.
      for (const result of Object.values(m.results ?? {})) {
        if (result === "W") wins++;
        else if (result === "L") losses++;
        else ties++;
      }
    } else if (m.placement) {
      invitationalResults.push({ matchId: m.matchId, finish: m.placement.finish, fieldSize: m.placement.fieldSize });
    }
  }

  return {
    seasonYear,
    teamId,
    wins,
    losses,
    ties,
    matchIds,
    invitationalResults,
    rosterSnapshot: [...rosterSnapshot],
  };
}

function frontNineTotal(round: Round): number | null {
  let total = 0;
  for (let hole = 1; hole <= 9; hole++) {
    const hs = round.holeScores[hole];
    if (!hs || hs.strokes == null) return null;
    total += hs.strokes;
  }
  return total;
}

function recordKey(category: string, format: 9 | 18): string {
  return `${format}::${category}`;
}

function makeRecordId(category: string, format: 9 | 18): string {
  return `${format}h-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-+|-+$)/g, "")}`;
}

function mergeHolder(holders: RecordHolder[], holder: RecordHolder): RecordHolder[] {
  const exists = holders.some(
    (h) => h.matchId === holder.matchId && h.roundId === holder.roundId && h.playerId === holder.playerId
  );
  return exists ? holders : [...holders, holder];
}

/**
 * Recomputes every standing record from source rounds every time (§4.1) —
 * it does not trust existingRecords' values, only reuses their recordId for
 * stable Firestore doc identity. This is what makes §4.2 (reopen/correct)
 * work automatically: a record that only existed because of a bad score
 * disappears the moment the underlying round is fixed and this reruns.
 *
 * `roundsByMatch`/`matchesById` should cover every season on record, not
 * just the one being closed — standing records span program history.
 */
export function checkRecords(
  roundsByMatch: RoundsByMatch,
  matchesById: Record<string, Match>,
  existingRecords: ProgramRecord[],
  settings: TeamSettings,
  teamId: string
): ProgramRecord[] {
  const existingIdByKey = new Map(existingRecords.map((r) => [recordKey(r.category, r.format), r.recordId]));
  const computed = new Map<string, ProgramRecord>();

  const consider = (category: string, format: 9 | 18, value: number, holder: RecordHolder) => {
    const key = recordKey(category, format);
    const current = computed.get(key);
    if (!current || value < current.value) {
      computed.set(key, {
        recordId: existingIdByKey.get(key) ?? makeRecordId(category, format),
        teamId,
        category,
        format,
        value,
        holders: [holder],
      });
    } else if (value === current.value) {
      computed.set(key, { ...current, holders: mergeHolder(current.holders, holder) });
    }
  };

  // Individual standing records — only completed rounds from completed
  // (or manually finalized) matches are ever eligible (§3.4).
  for (const [matchId, rounds] of Object.entries(roundsByMatch)) {
    const match = matchesById[matchId];
    if (!match) continue;
    if (match.status !== "completed" && !match.finalizedManually) continue;

    for (const round of rounds) {
      if (round.status !== "completed") continue;
      const holder: RecordHolder = {
        playerId: round.playerId,
        playerName: round.playerName,
        seasonSet: match.season,
        matchId: match.matchId,
        roundId: round.roundId,
      };

      if (match.format === 9) {
        consider("Lowest 9-hole score", 9, round.totalScore, holder);
      } else {
        consider("Lowest 18-hole score", 18, round.totalScore, holder);
        // Front-nine splits of an 18-hole round only count if the team opts in (§3.2).
        if (settings.nineHoleSplitsCount) {
          const front9 = frontNineTotal(round);
          if (front9 != null) consider("Lowest 9-hole score", 9, front9, holder);
        }
      }
    }
  }

  // Team record — duals only, full counting lineup required (§3.5).
  for (const [matchId, rounds] of Object.entries(roundsByMatch)) {
    const match = matchesById[matchId];
    if (!match) continue;
    if (match.status !== "completed" && !match.finalizedManually) continue;
    if (match.type !== "dual") continue;

    const { total } = computeTeamScore(rounds, settings);
    if (total == null) continue;
    consider("Lowest team dual score", match.format, total, {
      playerId: "team",
      playerName: "Team",
      seasonSet: match.season,
      matchId: match.matchId,
      roundId: "",
    });
  }

  // A category with no eligible rounds in this dataset keeps its prior value.
  for (const r of existingRecords) {
    const key = recordKey(r.category, r.format);
    if (!computed.has(key)) computed.set(key, r);
  }

  return [...computed.values()];
}

export interface CloseSeasonInput {
  matches: Match[];
  roundsByMatch: RoundsByMatch;
  existingRecords: ProgramRecord[];
  settings: TeamSettings;
  seasonYear: string;
  teamId: string;
  /** Caller-supplied timestamp so the function stays pure/deterministic for tests. */
  closedAt: string;
}

export type CloseSeasonResult =
  | { ok: true; seasonSummary: SeasonSummary; records: ProgramRecord[] }
  | { ok: false; blockingIssues: BlockingIssue[] };

/**
 * Orchestrates §4: refuses to run if anything's unresolved, otherwise
 * recomputes the season summary and every standing record from source data.
 * Idempotent by construction — see recordBook.test.ts.
 */
export function closeSeason(input: CloseSeasonInput): CloseSeasonResult {
  const { matches, roundsByMatch, existingRecords, settings, seasonYear, teamId, closedAt } = input;

  const blockingIssues = getBlockingIssues(matches, roundsByMatch, seasonYear, settings);
  if (blockingIssues.length > 0) return { ok: false, blockingIssues };

  const seasonSummary: SeasonSummary = {
    ...computeSeasonSummary(matches, roundsByMatch, settings, seasonYear, teamId),
    closedAt,
  };

  const matchesById = Object.fromEntries(matches.map((m) => [m.matchId, m]));
  const records = checkRecords(roundsByMatch, matchesById, existingRecords, settings, teamId);

  return { ok: true, seasonSummary, records };
}
