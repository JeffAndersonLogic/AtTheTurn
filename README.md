# AtTheTurn

Team management platform for high school golf programs — live scoring, roster management, scheduling, team photos, snack signups, custom branding, and an auto-archiving Record Book.

Built by [Jeff Anderson](https://www.andersonlogicai.com) — 18-year high school girls golf coach, state champion — as both a real product for a 2027 pilot season and a case study for **ANDERSONLOGICai**, an AI-native product consulting practice.

> Run your program. Not your inbox.

## Status

Phase 2 complete: all five features (Roster, Match Day/live scoring, Schedule + Snacks, Record Book, Branding) are built out against a typed mock data layer, with coach/parent role-based views. Firebase is not wired yet — every `src/services/*.ts` file is annotated with exactly where the real Firestore call goes.

**Live sites:**
- Marketing landing page: [attheturn.netlify.app](https://attheturn.netlify.app)
- Working prototype: `attheturnproto.netlify.app` *(not yet publicly linked)*

## Stack

- **Frontend:** React + TypeScript + Vite
- **Backend (planned):** Firebase — Auth, Firestore, Storage
- **Hosting:** Netlify
- **Email capture:** Kit (ConvertKit)
- **Tests:** Vitest (currently covers Record Book aggregation logic)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase project's values
npm run dev
npm test                     # run the Record Book unit tests
npm run build                # typecheck + production build
```

`.env.local` is gitignored — never commit real Firebase keys.

## Brand system

Locked palette and type — see `src/lib/theme.ts` (`T` token object) for the source of truth. Don't introduce new colors outside that file. Team branding colors are algorithmically derived (`deriveTheme`) from one picked school color, with a built-in WCAG AA contrast check.

| Name | Hex | Role |
|---|---|---|
| Blackened Steel | `#17191A` | Primary background |
| Antique Gold | `#C9A46A` | Primary accent, CTAs, key data |
| Clean Paper | `#FFFDF7` | Primary text on dark, card backgrounds |
| Fairway Green | `#1B3A2D` | Section divider, secondary surface |
| Aged Iron | `#5A5F5C` | Secondary text, muted labels |
| Electric Blue | `#3F6DF6` | Functional accent only — links, active states |

**Fonts:** Manrope (headlines), Inter (body).

## Project structure

```
src/
  types/schema.ts     Firestore data model — every collection's TypeScript interface
  lib/
    theme.ts            Brand tokens + algorithmic team theming
    scoring.ts           Round/hole scoring helpers (9-hole match format)
    recordBook.ts         Pure functions: computeSeasonSummary, checkRecords, closeSeason
  services/            One file per Firestore collection; mock data now, Firestore later
  components/
    ui/                  Shared primitives (Card, Chip, Btn, Input, Icons, ...)
    RosterView.tsx, MatchDayView.tsx, ScheduleView.tsx,
    RecordBookView.tsx, BrandingView.tsx
  App.tsx              Tab shell, team header, coach/parent role switcher
  firebase.ts          Firebase config + initialized app (reads from env vars)
```

## Roles

Coach and parent see different views (see `App.tsx` / `MatchDayView.tsx`):
- **Coach:** all 5 tabs, can score any player, sees Close Season.
- **Parent:** Match Day / Schedule / Records only; can only enter scores for their own linked players (marked "Yours"); Records is read-only.

The demo role switcher in the header is a temporary stand-in for Firebase Auth — kept behind a dev-only toggle rather than deleted, per the handoff brief.

## Known gaps

- No Firebase project connected yet — `src/firebase.ts` reads from `.env.local`, which is currently empty. Every service file has a `TODO(Firebase)` comment marking its future Firestore call.
- No auth flow yet — role comes from the demo switcher, not a signed-in account.
- `photos.ts` has no UI yet (schema exists, Phase 2 didn't build the feature).
