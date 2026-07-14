# SOP — Repository Maintenance

**Trigger:** weekly (light pass) and quarterly (deep pass). The OS only works if it's
current — stale beats absent for misleading an AI session.

## Weekly (~15 min)

1. **`00_START_HERE/Current-Priorities.md`** — still true? Update the date even if
   nothing changed, so staleness is detectable.
2. **Decisions sweep.** Any decision made this week in meetings/chats that never hit a
   `Decisions.md`? Log it now while the "why" is fresh.
3. **BD pipeline table** (`01_BUSINESS/Business-Development.md`) — move rows, add rows.
4. **Loose files.** Anything saved to the wrong place this week gets moved to its
   owning folder.

## Quarterly (~1 hr)

1. **Roadmap review.** Run the "Quarterly roadmap review" prompt
   (`05_PROMPTS/Strategy-Prompts.md`) against the roadmap, priorities, and master log.
   Update `Strategic-Roadmap.md`; log material changes.
2. **Archive pass.** Superseded drafts → `09_ARCHIVE/Old-Drafts/`; abandoned directions
   → `Deprecated-Ideas/` with a one-line epitaph each.
3. **Template/SOP debt.** Anything improvised twice this quarter becomes a template or
   SOP update.
4. **TODO(Jeff) hunt.** `grep -r "TODO(Jeff)"` across the repo; resolve or consciously
   re-park each hit.
