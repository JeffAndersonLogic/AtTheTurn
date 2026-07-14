# Meeting Analysis Prompts

Prompts for turning transcripts and raw notes into recaps, actions, and intelligence.

### Transcript → recap
**Use when:** processing a meeting transcript (Granola or otherwise).
**Works best in:** any.
**Prompt:**
> Here is a meeting transcript with [CLIENT/PERSON] on [DATE]: [PASTE].
> Produce a recap in exactly this structure (it matches my Meeting-Recap-Template):
> Attendees / Purpose (1 line) / What was decided (bullets — decisions only) /
> Action items (owner + due date; flag any with no owner) / Open questions /
> Notable quotes or signals (verbatim lines that reveal priorities, budget, mood).
> Do not pad; if a section is empty, write "None."
**Notes:** Output lands in the client's `Meeting-Notes/YYYY-MM-DD-topic.md`. Decisions
found here still need manual entry into `Decisions.md`.

### Pre-meeting brief
**Use when:** prepping for a client meeting (pairs with `07_SOPS/Meeting-Prep.md`).
**Works best in:** any.
**Prompt:**
> Attached: the last [N] meeting recaps and the Decisions.md for [CLIENT]. Build a
> pre-meeting brief: (1) open action items and their status per the notes, (2) decisions
> pending since last meeting, (3) three things to raise proactively, (4) any signal in
> recent notes suggesting a risk to the relationship, (5) a proposed 30-minute agenda.
**Notes:** Ten minutes before every client call. Attach real files.
