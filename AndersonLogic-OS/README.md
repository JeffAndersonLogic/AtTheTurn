# AndersonLogic-OS

The operating system for **ANDERSONLOGICai** — Jeff Anderson's AI-native product and
marketing consulting practice. This repository is the single source of truth for how the
business runs: positioning, brand, clients, products, prompts, templates, SOPs, and the
decision log.

> **Note:** This directory currently lives inside the AtTheTurn repo. It is designed to be
> extracted into its own standalone `AndersonLogic-OS` repository — nothing in here depends
> on the surrounding codebase.

## How to use this repo

1. **Start at `00_START_HERE/`** — operating principles, the repository map, and current
   priorities. Every working session (human or AI) begins there.
2. **Work in the numbered folder that owns the topic.** The numbering is fixed; don't add
   new top-level folders without logging the decision in `08_DECISIONS/`.
3. **Log decisions, don't rely on memory.** Anything decided gets appended to the relevant
   `Decisions.md` (client- or product-level) and mirrored to
   `08_DECISIONS/Master-Decision-Log.md` if it affects the whole business.
4. **Archive, never delete.** Superseded material moves to `09_ARCHIVE/`.

## Map

| Folder | Owns |
|---|---|
| `00_START_HERE/` | Orientation: principles, map, current priorities |
| `01_BUSINESS/` | Mission, services, pricing philosophy, BD, roadmap |
| `02_BRAND/` | ANDERSONLOGICai brand guide, voice, visual standards |
| `03_CLIENTS/` | One folder per client, cloned from `Client-Template/` |
| `04_PRODUCTS/` | Owned products (currently AtTheTurn) |
| `05_PROMPTS/` | Reusable AI prompts by use case |
| `06_TEMPLATES/` | Blank document templates |
| `07_SOPS/` | Step-by-step operating procedures |
| `08_DECISIONS/` | Master decision log |
| `09_ARCHIVE/` | Raw chats, old drafts, deprecated ideas |
| `10_ASSETS/` | Logos, screenshots, PDFs, Canva exports |

## AI assistant entry points

- Claude → `CLAUDE.md`
- ChatGPT → `CHATGPT.md`
- Gemini → `GEMINI.md`
