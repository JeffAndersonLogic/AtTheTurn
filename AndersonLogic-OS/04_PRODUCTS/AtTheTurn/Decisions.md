# Decisions — AtTheTurn

Append-only product decision log. Newest first. Format per
`06_TEMPLATES/Decision-Log-Template.md`.

---

## 2026-07-14 — Strategy docs live in AndersonLogic-OS

- **Decision:** Product strategy, market notes, and pricing thinking live in this
  folder; the AtTheTurn app repo holds only code and technical docs.
- **Why:** One place to load business context into AI sessions; keeps the app repo
  focused.
- **Decided by / with:** Jeff
- **Affects:** Where product thinking gets filed.

## (Backfill) Phase 2 — Build against typed mocks, Firebase later

- **Decision:** All five features built against mock arrays matching the Firestore
  schema, with a thin service layer isolating future Firestore calls.
- **Why:** Ship UI/UX fast without backend risk; swapping to Firestore touches one file
  per entity.
- **Affects:** Phase 3 is a wiring job, not a rebuild.

## (Backfill) Record Book is an aggregate, not a feature

- **Decision:** Record Book computes from historical matches/rounds when the coach
  closes a season — no in-season data entry of its own.
- **Why:** Zero added burden during the season; coach-controlled Close Season moment.
- **Affects:** Data model (seasons/records/awards collections), retention story.
