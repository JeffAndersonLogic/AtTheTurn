# Persona Council Prompts

Multi-perspective review panels — the "council" technique: have the model argue a
decision from several fixed personas before recommending.

### The standing council
**Use when:** any significant business or product decision.
**Works best in:** Claude.
**Prompt:**
> Convene a council to review this decision: [DECISION + CONTEXT].
> Council seats:
> 1. **The Coach** — 18 years running a program; allergic to anything that adds work
>    for volunteers and busy people.
> 2. **The Club GM** — owns a P&L; cares about revenue per member and staff time.
> 3. **The Skeptical Buyer** — has been burned by tools and agencies before; asks
>    "what happens when this breaks in-season?"
> 4. **The CFO** — cash flow, downside risk, and what this displaces.
> 5. **The Brand Editor** — enforces voice; kills anything that sounds like a vendor.
> Each seat: their honest reaction in ≤120 words, in character. Then: where the council
> disagrees and why, and a final recommendation that names which seat is being
> overruled and the cost of overruling them.
**Notes:** The "who gets overruled" line is the deliverable — it names the accepted risk.

### Client-campaign council
**Use when:** reviewing a campaign before it ships to a client.
**Works best in:** any.
**Prompt:**
> Review the attached campaign for [CLIENT] as a council of three: the client's owner
> (protective of the brand, watches every dollar), their best customer (would this
> actually make me act?), and a rival marketer (where is this weak or generic?). Each
> gives a verdict and one required change. Then list the changes worth making.
**Notes:** Run before anything hits the client's inbox.
