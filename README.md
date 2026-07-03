# AtTheTurn

Team management platform for high school golf programs — live scoring, roster management, scheduling, team photos, snack signups, custom branding, and an auto-archiving Record Book.

Built by [Jeff Anderson](https://www.andersonlogicai.com) — 18-year high school girls golf coach, state champion — as both a real product for a 2027 pilot season and a case study for **ANDERSONLOGICai**, an AI-native product consulting practice.

> Run your program. Not your inbox.

## Status

Phase 2 design work (schema + mock-data app + Record Book business logic) is now a real, typed codebase — the five features (Roster, Match Day, Schedule + Snacks, Record Book, Branding) run against mock data with the same visuals and interactions as the design-phase prototype (`AtTheTurn-App-v4.jsx`, kept in the repo root for reference), split into modules and wired through a service layer that mirrors the eventual Firestore shape.

**Not yet done:** no Firebase project is connected — `src/firebase.ts` is wired but needs real project values in `.env.local`, and every `src/services/*.ts` file still returns mock data (each has a `TODO(firebase)` comment marking exactly where the real Firestore call goes).

**Live sites:**
- Marketing landing page: [attheturn.netlify.app](https://attheturn.netlify.app)
- Working prototype: `attheturnproto.netlify.app` *(not yet publicly linked — withheld until the Record Book gap below is closed)*

## Stack

- **Frontend:** React + Vite + TypeScript
- **Backend (planned):** Firebase — Auth, Firestore, Storage
- **Hosting:** Netlify
- **Email capture:** Kit (ConvertKit)
- **Tests:** Vitest (`src/lib/recordBook.test.ts` proves Close Season is idempotent per spec §4.1)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase project's values
npm run dev
```

```bash
npm run build   # tsc -b && vite build
npm test        # vitest run
```

`.env.local` is gitignored — never commit real Firebase keys.

## Brand system

Locked palette and type — see `src/lib/theme.ts` (design tokens) and `src/styles/tokens.css` (CSS custom properties) for the source of truth. Don't introduce new colors outside those files.

| Name | Hex | Role |
|---|---|---|
| Blackened Steel | `#1A1C1D` | Primary background |
| Antique Gold | `#C9A46A` | Primary accent, CTAs, key data |
| Clean Paper | `#FFFDF7` | Primary text on dark, card backgrounds |
| Fairway Green | `#1B3A2D` | Section divider, secondary surface |
| Aged Iron | `#5A5F5C` | Secondary text, muted labels |
| Electric Blue | `#3F6DF6` | Functional accent only — links, active states |

**Fonts:** Manrope (headlines), Inter (body), IBM Plex Mono (optional, data/scores).

## Project structure

```
src/
  types/schema.ts     Firestore interfaces (copied from AtTheTurn-Data-Schema.md + Record Book deltas)
  lib/
    theme.ts           brand tokens + algorithmic theming (one team color in, full WCAG-checked theme out)
    scoring.ts          round/hole scoring helpers
    recordBook.ts        pure functions implementing AtTheTurn-RecordBook-Logic.md — no Firestore calls
  services/            one file per collection; mock data today, flagged for the Firestore swap
  components/
    ui/                 shared primitives (Card, Chip, Btn, Input, icons, FLIP-animated leaderboard hook, ...)
    RosterView.tsx, MatchDayView.tsx, ScheduleView.tsx, RecordBookView.tsx, BrandingView.tsx
  App.tsx               tab shell + team header + coach/parent role switcher
  firebase.ts            Firebase config, reads from env vars
  styles/tokens.css      brand system as CSS custom properties
```

Reference docs from the design phase (`AtTheTurn-Data-Schema.md`, `AtTheTurn-App-v4.jsx`, `AtTheTurn-RecordBook-Logic.md`) are kept in the repo root as the source of truth these modules were built from.

## Coach vs. parent roles

Two roles share the app today, gated by a `role` value (`"coach" | "parent"`) plus the signed-in parent's `linkedPlayerIds`:

- **Coach:** all 5 tabs, can open score entry on any leaderboard row, sees the Close Season card.
- **Parent:** 3 tabs (Match Day, Schedule, Records), can only open score entry on rows where `playerId` is in their `linkedPlayerIds` (marked with a "Yours" badge), Records is read-only.

The role switcher in the header and the `DEMO_PARENT_ID` constant (`src/services/mockData.ts`) are temporary stand-ins for Firebase Auth. **These UI gates are convenience, not security** — once Firestore is wired, `firestore.rules` is what actually enforces per-player write access.

## Record Book

`src/lib/recordBook.ts` implements `computeSeasonSummary`, `checkRecords`, and `closeSeason` as pure functions — same inputs always produce the same outputs, which is what makes closing a season twice (or reopening and correcting a score) safe. Default team settings: top 4 of 5 counting scores, 5th-score dual tiebreaker, nine-hole splits excluded from 9-hole records — all confirmed per-team settings, not hardcoded constants.

## Known gaps

- No Firebase project connected yet — `src/firebase.ts` is wired but needs real project values in `.env.local`
- No auth flow yet — role/parent identity is a demo switcher, not real sign-in
- `src/services/*.ts` return mock data; each function has a `TODO(firebase)` comment marking the real Firestore call
- No `firestore.rules` yet — security rules land alongside the Firestore wiring
