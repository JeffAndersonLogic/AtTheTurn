# AtTheTurn — Data Schema (Phase 2 Foundation)

**Purpose:** Firestore data model covering all five Phase 2 features — Roster Management, Live Scoring, Branding, Scheduling/Snack Signup, and Record Book — designed so components can be built against mock data now and wired to live Firestore later without restructuring.

---

## Design Principles

1. **Team-scoped multi-tenancy.** Every collection lives under `/teams/{teamId}` so one Firestore project can serve many programs (your future pilot coaches) without data leaking between them.
2. **Real-time by design.** Live scoring uses a subcollection structure that supports Firestore's `onSnapshot` listeners directly — no polling.
3. **Season-based archiving.** Record Book isn't a separate feature bolted on — it's the natural output of closing out a season's `matches` and `rounds` into summary documents.
4. **Denormalize for leaderboard speed.** A few fields (like `totalScore`) are duplicated onto the round document itself so the leaderboard can sort/query without recalculating on every read.

---

## Collection Map

```
teams/{teamId}
  ├─ coaches/{coachId}
  ├─ players/{playerId}
  ├─ parents/{parentId}
  ├─ matches/{matchId}
  │    ├─ rounds/{roundId}        ← live scoring (1 per player per match)
  │    └─ snackSlots/{slotId}
  ├─ photos/{photoId}
  ├─ seasons/{seasonYear}         ← Record Book: season summary
  ├─ records/{recordId}           ← Record Book: standing records
  └─ awards/{awardId}             ← Record Book: season awards
```

---

## Feature → Collection Map

| Feature | Reads/Writes |
|---|---|
| Roster Management | `players`, `parents`, `coaches` |
| Live Scoring | `matches`, `rounds` |
| Branding | `teams/{teamId}` (fields directly on team doc) |
| Scheduling & Snacks | `matches`, `snackSlots` |
| Record Book | `seasons`, `records`, `awards` (built from historical `matches`/`rounds`) |

This is why roster came first in your build order — `players` is a foreign key almost everything else points back to.

---

## TypeScript Interfaces

### Team (root doc — holds branding)

```typescript
interface Team {
  teamId: string;
  schoolName: string;          // "Lincoln High School"
  teamName: string;            // "Lincoln Girls Golf"
  mascot?: string;
  currentSeason: string;       // "2027"
  branding: {
    primaryColor: string;      // hex, school color
    secondaryColor: string;
    logoUrl?: string;          // Storage path
  };
  createdAt: Timestamp;
}
```

### Coach

```typescript
interface Coach {
  coachId: string;             // matches Firebase Auth uid
  teamId: string;
  name: string;
  email: string;
  role: "head" | "assistant";
}
```

### Player (Roster)

```typescript
interface Player {
  playerId: string;
  teamId: string;
  firstName: string;
  lastName: string;
  grade: 9 | 10 | 11 | 12;
  graduationYear: number;
  parentIds: string[];         // links to Parent docs
  active: boolean;
  photoUrl?: string;
  joinedDate: Timestamp;
}
```

### Parent

```typescript
interface Parent {
  parentId: string;            // matches Firebase Auth uid
  teamId: string;
  name: string;
  email: string;
  phone?: string;
  linkedPlayerIds: string[];   // usually one, supports siblings
}
```

### Match (Schedule)

```typescript
interface Match {
  matchId: string;
  teamId: string;
  season: string;              // "2027" — used for Record Book rollup
  date: Timestamp;
  opponent: string[];          // array supports invitationals/multi-team
  course: {
    name: string;
    address?: string;
    teeTime?: string;
  };
  type: "dual" | "invitational" | "tournament";
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
  rosterPlayerIds: string[];   // who's competing in this match
}
```

### Round (Live Scoring — the real-time piece)

One document per player per match. Parents write hole scores here; coach's leaderboard listens here.

```typescript
interface Round {
  roundId: string;             // convention: playerId
  matchId: string;
  playerId: string;
  playerName: string;          // denormalized for leaderboard display
  holeScores: {
    [holeNumber: number]: {
      par: number;
      strokes: number | null;  // null = not yet entered
    };
  };
  totalScore: number;          // denormalized, recomputed on each write
  toPar: number;                // denormalized, drives color-coding
  status: "not_started" | "in_progress" | "completed";
  enteredBy: string;            // parentId
  lastUpdated: Timestamp;
}
```

### Snack Slot

```typescript
interface SnackSlot {
  slotId: string;
  matchId: string;
  label: string;               // "Post-match snacks", "Water/Gatorade"
  claimedByParentId?: string;
  claimedByName?: string;      // denormalized for display without a join
}
```

### Photo

```typescript
interface Photo {
  photoId: string;
  teamId: string;
  matchId?: string;            // optional tag to an event
  uploadedByParentId: string;
  storageUrl: string;
  caption?: string;
  approved: boolean;           // coach approval gate before public display
  uploadedAt: Timestamp;
}
```

### Season Summary (Record Book)

```typescript
interface SeasonSummary {
  seasonYear: string;          // "2027"
  teamId: string;
  wins: number;
  losses: number;
  matchIds: string[];          // all completed matches that season
  rosterSnapshot: string[];    // playerIds active that season
  closedAt: Timestamp;         // when coach "closed" the season
}
```

### Record (Record Book)

```typescript
interface ProgramRecord {
  recordId: string;
  teamId: string;
  category: string;            // "Lowest 18-hole score", "Lowest 9-hole score"
  holderPlayerId: string;
  holderName: string;          // denormalized, survives roster turnover
  value: number;                // the score itself
  seasonSet: string;            // "2025" — when it was set
  matchId?: string;             // link back to the match it happened in
}
```

### Award (Record Book)

```typescript
interface Award {
  awardId: string;
  teamId: string;
  seasonYear: string;
  title: string;                // "MVP", "Coach's Award", "Most Improved"
  playerId: string;
  playerName: string;
}
```

---

## How Live Scoring Actually Works

1. Coach creates a `Match`, sets `rosterPlayerIds`.
2. On match day, a `Round` doc is created per roster player (`status: "not_started"`).
3. Parent opens their player's round, taps in strokes hole-by-hole. Each write updates `holeScores`, recomputes `totalScore`/`toPar` client-side (or via a small Cloud Function later).
4. Coach's leaderboard screen holds a live listener on `matches/{matchId}/rounds` ordered by `totalScore` — no refresh needed, cards re-sort as scores come in.
5. Match ends → coach flips `Match.status` to `"completed"`. This is the trigger point for eventual Record Book rollup.

## How Record Book Auto-Archive Works

1. At season end, coach hits a "Close Season" action (dashboard button, not automatic — keeps it coach-controlled).
2. That action reads all `matches` where `season == currentSeason` and `status == "completed"`, aggregates W/L, and writes a `SeasonSummary` doc.
3. It scans `rounds` across those matches for new low scores and checks against existing `records`. Any broken record gets a new `ProgramRecord` doc (old one can be kept for history or overwritten — your call once you see it in use).
4. Awards are coach-assigned manually via a simple form that writes to `awards`.

This means Record Book requires **zero new data collection during the season** — it's a read/aggregate pass over data the other four features already generated. That's what makes it buildable last without redesigning anything.

---

## Notes for Component Build (Fable 5 phase)

- Build all five features against **mock arrays matching these interfaces** — no Firebase calls yet.
- Keep data-fetching isolated in a thin service layer (e.g., `services/players.ts`, `services/rounds.ts`) with functions like `getPlayers(teamId)` that return mock data now. Swapping the internals to real Firestore calls later touches one file per entity, not every component.
- The `Round` interface is the one place worth double-checking against real Firestore constraints early — nested maps like `holeScores` are fine, but you'll want to confirm update patterns (e.g., using dot-notation field paths like `holeScores.7.strokes`) when you do wire it up, since that affects how granular your live-scoring writes can be.
