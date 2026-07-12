# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

AtTheTurn is a team management platform for high school golf programs (live scoring, roster, scheduling, snack signups, branding, and an auto-archiving Record Book) — a React + TypeScript + Vite app, built by Jeff Anderson as both a real product (2027 pilot season) and a case study for ANDERSONLOGICai.

**Status:** Phase 2 complete — all five features (Roster, Match Day/live scoring, Schedule + Snacks, Record Book, Branding) are built against a typed mock data layer with coach/parent role-based views. Firebase is not wired yet: `src/firebase.ts` reads from `.env.local`, which is empty, and every `src/services/*.ts` file has a `TODO(Firebase)` comment marking exactly where the real Firestore call goes.

## Commands

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase project's values (not needed for mock-data development)
npm run dev                  # Vite dev server, port 5173
npm test                     # vitest run — currently covers Record Book aggregation logic (src/lib/recordBook.test.ts)
npm run build                # tsc -b (typecheck) + vite build
npm run preview              # preview the production build
```

To run a single test file: `npx vitest run src/lib/recordBook.test.ts`. To watch: `npx vitest`.

`.env.local` is gitignored — never commit real Firebase keys.

## Architecture

### Data flow: services layer is the Firestore seam

`src/types/schema.ts` defines every Firestore collection as a TypeScript interface (`Team`, `Coach`, `Player`, `Parent`, `Match`, `Round`, `SnackSlot`, `Photo`, `SeasonSummary`, `ProgramRecord`, `Award`) under a `teams/{teamId}` multi-tenant root — see `AtTheTurn-Data-Schema.md` for the full collection map and design rationale (real-time rounds via `onSnapshot`, denormalized fields like `totalScore` for leaderboard speed, Record Book as a read/aggregate pass rather than a bolt-on feature).

Each `src/services/*.ts` file is a one-file-per-collection data-access layer (`getPlayers(teamId)`, `updateTeam`, etc.) that currently returns/mutates an in-memory mock array. Components only ever call the service functions, never touch mock data directly — wiring Firestore later means editing the internals of one service file per entity, not the components. The mock data in these files was ported from `AtTheTurn-App-v4.jsx` (the original single-file prototype, kept at repo root as reference/history — not part of the build).

### Key modules

- `src/lib/theme.ts` — the `T` token object is the single source of truth for the locked brand palette (Blackened Steel `#17191A`, Antique Gold `#C9A46A`, Clean Paper `#FFFDF7`, Fairway Green `#1B3A2D`, Aged Iron `#5A5F5C`, Electric Blue `#3F6DF6` — functional accent only). Don't introduce new colors outside this file. `deriveTheme(schoolColor)` algorithmically derives a full team theme (tint/base/shade/onColor) from one picked school color, with a built-in WCAG AA contrast check — this is what per-team branding runs on, not hardcoded team palettes.
- `src/lib/scoring.ts` — round/hole scoring helpers for the 9-hole match format.
- `src/lib/recordBook.ts` — pure functions (`closeSeason`, `getBlockingIssues`, `DEFAULT_TEAM_SETTINGS`, etc.) implementing the aggregation rules in `AtTheTurn-RecordBook-Logic.md`. This spec resolves every W/L, tiebreaker, and record-eligibility judgment call in advance (e.g. dual ties broken by 5th score, top-4-of-5 counting scores, 9/18-hole records never compared, matches with fewer finishers than `countingScores` fall to a manual "Finalize match" path) — read it before changing season-close or record logic; it's the spec these functions must match, and settings it marks "coach-configurable" must stay configurable, not hardcoded.
- `src/App.tsx` — tab shell (`match`/`roster`/`schedule`/`records`/`branding`), team header, and the coach/parent role switcher. `TEAM_ID = "t1"` is hardcoded for the single-team pilot; this becomes the signed-in coach/parent's team once Auth lands.
- `src/components/ui/` — shared primitives (`Card`, `Chip`, `Btn`, `Input`, `Icons`).

### Roles

Coach and parent see different views, enforced in `App.tsx` and per-view (e.g. `MatchDayView.tsx`):
- **Coach:** all 5 tabs, can score any player, sees Close Season.
- **Parent:** Match Day / Schedule / Records only; can only enter scores for their own linked players (marked "Yours"); Records is read-only.

The role switcher in the header is a temporary stand-in for Firebase Auth (kept behind a dev-only toggle rather than deleted, per the handoff brief) — do not delete it when wiring Auth; gate it instead.

### Known gaps (don't "fix" without a Firebase project to test against)

- No Firebase project connected — every service's `TODO(Firebase)` comment marks its future Firestore call.
- No auth flow — role comes from the demo switcher in `App.tsx`, not a signed-in account.
- `src/services/photos.ts` has a schema but no UI yet.
