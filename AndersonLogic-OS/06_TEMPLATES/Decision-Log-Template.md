# Decision Log Entry — Format

Every `Decisions.md` in this repo (clients, products, master) uses this entry format.
Logs are **append-only, newest first** — never rewrite or delete a past entry; a
reversed decision gets a *new* entry that references the old one.

```markdown
## YYYY-MM-DD — [Decision title, verb-first: "Adopt…", "Drop…", "Price…"]

- **Decision:** What was decided, in one or two sentences, unambiguous enough that a
  stranger could act on it.
- **Why:** The reasoning and the alternatives rejected.
- **Decided by / with:** Who made it, who was consulted.
- **Affects:** What changes because of this (files, workflows, pricing, scope).
```

**Where entries go:**
- Client decision → that client's `Decisions.md`.
- Product decision → that product's `Decisions.md`.
- Business-wide decision (pricing philosophy, services, brand, structure) →
  `08_DECISIONS/Master-Decision-Log.md`.
- If a client/product decision has business-wide implications, log it in both and say
  so under **Affects**.
