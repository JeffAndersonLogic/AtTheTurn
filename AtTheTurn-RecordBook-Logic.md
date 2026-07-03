# AtTheTurn — Record Book Aggregation Logic Spec

**Purpose:** Deterministic rules for how "Close Season" turns raw match/round data into W/L records, standing records, and season archives. Written so Claude Code can implement without judgment calls — every ambiguity resolved here, with coach-configurable settings flagged.

---

## 1. Win/Loss Accounting

### 1.1 Dual matches (2 teams)
- Team score = sum of the N lowest counting scores (see §2).
- Lower team score wins. Result stored on the match: `result: "W" | "L" | "T"`.
- **Ties:** Many states break dual ties with the 5th player's score. Others record a tie.
  - Setting: `team.settings.dualTiebreaker: "fifth_score" | "record_tie"` — **CONFIRMED: `"fifth_score"`** (Jeff's conference rule; keep configurable for other states)
  - Season summary gains a `ties` field either way.

### 1.2 Tri-meets and quad-meets
- Treated as multiple simultaneous duals: a tri-meet where you beat one opponent and lose to another records **1–1**, not one combined result.
- Implementation: `Match.opponent` is already an array; compute one W/L/T per opponent, store as `results: { [opponentName]: "W" | "L" | "T" }`.

### 1.3 Invitationals / tournaments
- Do **not** count toward dual W/L record (standard HS convention).
- Recorded as placement instead: `Match.placement: { finish: number, fieldSize: number }` → displays "3rd of 12".
- Season summary shows both: `9–3 duals · 2 invitational top-5s`.

### 1.4 Matches that don't count
- `status: "cancelled"` → excluded from everything.
- **Suspended matches** (darkness, weather, incomplete rounds): system cannot infer the result. Coach sets `result` manually via a "Finalize match" prompt; until finalized, the match is excluded from aggregation and the Close Season flow lists it as blocking.

---

## 2. Team Score Calculation

- **Counting scores is a setting, not a constant:** `team.settings.countingScores: number` and `team.settings.lineupSize: number` — **CONFIRMED for Jeff's state: top 4 of 5** (`countingScores: 4`, `lineupSize: 5`). Keep configurable since state associations differ. *(The current mock app hardcodes top-4 with a 5-player lineup — matches, no change needed.)*
- **Non-counting round statuses:** extend `Round.status` with `"WD"` (withdrew), `"DQ"`, `"NC"` (no card). These rounds are excluded from team score and from all record checks.
- **Fewer than `countingScores` finishers:** team score is incomplete → match cannot auto-resolve; falls to the manual "Finalize match" path (most states record this as a forfeit/loss, but the coach decides).

---

## 3. Standing Records

### 3.1 Format separation
- 9-hole and 18-hole records are separate categories, never compared. Record docs gain `format: 9 | 18`.
- A record can only be set by a round whose match format matches: `Match.format: 9 | 18` (new field).

### 3.2 Nine-hole splits of 18-hole rounds
- Does a front-nine 34 inside an 18-hole tournament count as a 9-hole record?
- Setting: `team.settings.nineHoleSplitsCount: boolean` — **CONFIRMED: `false`** (9-hole records come from 9-hole competition; keep configurable for programs that disagree).

### 3.3 Ties
- A tying score creates a **co-holder**, it does not displace the original.
- Schema change: `ProgramRecord.holders: Array<{ playerName, playerId, seasonSet, matchId }>` replaces the single-holder fields. Display: "34 — Avery Collins (2026), Maya Torres (2027)".

### 3.4 Eligibility for record checks
- Only rounds with `status: "completed"` from matches with `status: "completed"` (or manually finalized). WD/DQ/NC and partial rounds can never set a record.
- All match types count toward individual records (duals and invitationals alike) — a 34 is a 34. If a coach disagrees, that's a future setting, not a default.

### 3.5 Team records
- "Lowest team dual score" = sum of counting scores, duals only, full counting lineup required.
- Invitational team scores tracked as a separate category if desired (future).

### 3.6 Provenance
- Every record entry stores `matchId` + `roundId`. Records are auditable — tap a record, see the actual scorecard. This is a Record Book credibility feature, not just plumbing.

---

## 4. Season Close Mechanics

### 4.1 Idempotent by design
- Close Season **recomputes from source data every time** rather than incrementally appending. Running it twice produces identical output; no duplicate seasons, no double-counted records.
- Implementation: `SeasonSummary` doc ID = the season year (natural key). Records recompute across *all* seasons' rounds, then diff against stored records.

### 4.2 Reopen and correct
- Coach can reopen a closed season (score entry error discovered in November). Fixing a score and re-closing recomputes everything — because of 4.1, this "just works."
- A record that was only valid because of a data-entry error disappears on recompute. Provenance (§3.6) makes this transparent rather than mysterious.

### 4.3 Blocking conditions
Close Season refuses to run and lists what's unresolved if any 2027 match is:
- `in_progress` (someone forgot to end a match)
- suspended/incomplete without a manual result
This prevents silently wrong W/L totals — the most damaging failure mode for a coach's trust.

### 4.4 Roster snapshot
- `rosterSnapshot` = every player with **at least one round that season**, regardless of current `active` status. A senior who transferred in May still played in April; her rounds and any records stand. Archiving a player never deletes history.

---

## 5. Schema Deltas (from v1 schema doc)

| Doc | Change |
|---|---|
| `Team` | + `settings: { countingScores, lineupSize, dualTiebreaker, nineHoleSplitsCount }` |
| `Match` | + `format: 9 \| 18`, + `results: map` (per-opponent), + `placement` (invitationals), + `finalizedManually: boolean` |
| `Round` | `status` gains `"WD" \| "DQ" \| "NC"` |
| `ProgramRecord` | single holder → `holders[]` array; + `format`; + `roundId` provenance |
| `SeasonSummary` | + `ties`, + `invitationalResults[]`; doc ID = season year |

---

## 6. Coach Decisions — CONFIRMED (July 1, 2026)

1. **Counting scores:** Top 4 of 5 ✓
2. **Dual ties:** 5th player's score breaks the tie ✓
3. **Nine-hole splits:** Do NOT count toward 9-hole records — 9-hole matches only ✓
4. **Record ties:** Co-holders, both listed (default accepted)

All four remain per-team settings in the schema so other pilot programs can configure differently. These values become the seed defaults.

**Product note:** Top 4 of 5 + 5th-score tiebreaker means every score in the lineup can decide a match — there is no throwaway round. The live leaderboard should therefore never visually de-emphasize the 5th player; her card matters. Worth mentioning in coach-facing marketing: AtTheTurn scores matches exactly the way your state does.
