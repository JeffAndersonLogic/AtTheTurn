# Master Decision Log

Business-wide decisions, append-only, newest first. Format:
`06_TEMPLATES/Decision-Log-Template.md`.

---

## 2026-07-14 — Adopt AndersonLogic-OS as the business operating system

- **Decision:** All business knowledge — positioning, brand, clients, products,
  prompts, templates, SOPs, decisions — lives in this repository under the fixed 00–10
  folder structure. Chats and inboxes are inputs, not storage.
- **Why:** Context was scattered across AI chat threads, email, and memory; an
  AI-native practice needs a single loadable source of truth, and a fixed structure
  keeps every assistant (Claude, ChatGPT, Gemini) filing things the same way.
- **Decided by / with:** Jeff.
- **Affects:** All future filing; `07_SOPS/Repository-Maintenance.md` governs upkeep;
  new top-level folders require an entry in this log.
