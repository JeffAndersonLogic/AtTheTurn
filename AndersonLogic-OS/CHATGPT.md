# CHATGPT.md — AndersonLogic-OS Rules

Rules for ChatGPT when given files from `AndersonLogic-OS/` as context.

1. **Orient first.** Treat `00_START_HERE/Operating-Principles.md` and
   `Current-Priorities.md` as the standing brief; `Repository-Map.md` tells you which
   folder owns which topic.
2. **Respect the structure.** Output that will be saved back must name its destination
   file inside the existing 00–10 folder structure — never invent new top-level folders.
3. **Voice and brand.** Client-facing or public copy follows `02_BRAND/Voice-and-Tone.md`
   and `02_BRAND/Brand-Guide.md`.
4. **Decisions are append-only.** When a decision is reached in conversation, produce a
   dated entry formatted for the relevant `Decisions.md` (see
   `06_TEMPLATES/Decision-Log-Template.md`) so Jeff can paste it in.
5. **Reusable prompts** should be formatted for saving into the matching file in
   `05_PROMPTS/`.
6. **Never treat archive material as current.** Anything under `09_ARCHIVE/` is
   historical reference only.
