# AtTheTurn — Product Brief

## What it is

A team management platform for high school golf programs: roster management, match-day
live scoring, scheduling with snack signups, team photos (planned), custom school
branding, and a Record Book that archives itself when the coach closes the season.

## Who it's for

- **Primary buyer/user:** the head coach — usually a teacher running the program off
  email chains, paper scorecards, and group texts.
- **Secondary users:** parents (enter their own player's hole-by-hole scores, claim
  snack slots, follow live leaderboards) and, indirectly, players and athletic directors.

## Why it wins

1. **Built by the buyer.** 18 years of coaching pain informs every screen — snack
   signups are a feature because coaches actually lose hours to them.
2. **Live scoring parents can run.** Parents enter scores; the coach's leaderboard
   re-sorts in real time. No polling, no paper.
3. **The Record Book is free data.** Season archiving is a read/aggregate pass over data
   the other features already produced — zero extra data entry, maximum retention hook.
4. **Case-study honesty.** The product doubles as ANDERSONLOGICai's proof of AI-native
   building.

## Product principles

- Team-scoped multi-tenancy from day one (every collection under `/teams/{teamId}`).
- Coach-controlled moments stay manual (e.g., Close Season is a button, not a cron job).
- Locked brand system; school colors derive algorithmically with AA contrast enforced.

## Current milestone

Phase 3: wire Firebase Auth + Firestore behind the existing service layer, replace the
demo role switcher with real accounts, ready for the 2027 pilot season.
