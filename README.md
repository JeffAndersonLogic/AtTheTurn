# AtTheTurn

Team management platform for high school golf programs — live scoring, roster management, scheduling, team photos, snack signups, custom branding, and an auto-archiving Record Book.

Built by [Jeff Anderson](https://www.andersonlogicai.com) — 18-year high school girls golf coach, state champion — as both a real product for a 2027 pilot season and a case study for **ANDERSONLOGICai**, an AI-native product consulting practice.

> Run your program. Not your inbox.

## Status

This is an early scaffold, not a finished app. It exists to hand off a clean, structured starting point (to Claude Code or a human developer) rather than to start feature work from a blank Vite template.

**Live sites:**
- Marketing landing page: [attheturn.netlify.app](https://attheturn.netlify.app)
- Working prototype: `attheturnproto.netlify.app` *(not yet publicly linked — withheld until the Record Book gap below is closed)*

**Build order** (see `src/pages/` — each stub page notes its priority and dependencies):
1. Roster Management — the foundation every other feature depends on
2. Live Scoring — the signature feature
3. Coach-facing branding customization
4. Match schedule + snack signup
5. Record Book — the key differentiator; currently the critical path gating prototype sharing with early access signups

## Stack

- **Frontend:** React + Vite
- **Backend (planned):** Firebase — Auth, Firestore, Storage
- **Hosting:** Netlify
- **Email capture:** Kit (ConvertKit)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase project's values
npm run dev
```

`.env.local` is gitignored — never commit real Firebase keys.

## Brand system

Locked palette and type — see `src/styles/tokens.css` for the source of truth. Don't introduce new colors outside that file.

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
  components/     Nav, shared StubPage shell
  pages/          One file per feature area, in build-priority order
  firebase/       config.js reads from env vars — no hardcoded keys
  styles/         tokens.css — brand system as CSS custom properties
```

## Known gaps

- No Firebase project connected yet — `src/firebase/config.js` is wired but needs real project values in `.env.local`
- No auth flow yet
- Pages are stubs with TODO comments describing intended Firestore shape — no data layer implemented
