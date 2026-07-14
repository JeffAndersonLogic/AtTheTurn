# CLAUDE.md — AndersonLogic-OS Rules

Rules for Claude when working inside `AndersonLogic-OS/`.

## Before doing anything

1. Read `00_START_HERE/Operating-Principles.md` and `00_START_HERE/Current-Priorities.md`.
2. Find the folder that owns the topic via `00_START_HERE/Repository-Map.md`. Never create
   new top-level folders — the 00–10 structure is fixed.

## Working rules

- **Client work** goes in `03_CLIENTS/<Client-Name>/`. New clients: copy
  `03_CLIENTS/Client-Template/` and follow `07_SOPS/Client-Onboarding.md`.
- **Product work** (AtTheTurn) goes in `04_PRODUCTS/AtTheTurn/`. Code lives in the
  AtTheTurn app repo — this folder holds strategy, market notes, and decisions only.
- **Decisions are append-only.** Add dated entries to the nearest `Decisions.md`; never
  rewrite or delete past entries. Business-wide decisions also go in
  `08_DECISIONS/Master-Decision-Log.md`.
- **Voice:** all client-facing or public copy must follow `02_BRAND/Voice-and-Tone.md`.
- **Prompts you'd reuse** get saved to the matching file in `05_PROMPTS/`.
- **Deliverables** produced for a client are saved under that client's `Deliverables/`
  folder, not left in chat.
- **Archive, never delete.** Move superseded files to `09_ARCHIVE/` with a one-line note
  in that folder's README about why.

## File conventions

- Markdown for everything textual; filenames in `Title-Case-With-Hyphens.md`.
- Date entries as `YYYY-MM-DD`.
- Meeting notes: `Meeting-Notes/YYYY-MM-DD-short-topic.md` using
  `06_TEMPLATES/Meeting-Recap-Template.md`.
