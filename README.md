# INBOX: Choose Your Chaos

A commercial-style HTML5 branching chat simulation game built for Playgama and mobile/desktop web browsers. Players jump straight into **57 original scenarios** across **12 story categories**, where every reply shifts relationships, triggers cross-episode memory, and unlocks one of **196 distinct endings**.

## Life journey — primary campaign
Choose Mia, Leo, Asha or Arjun and grow up in a fictional village with a culturally distinctive setting across four connected chapters. Eight illustrated recurring characters remember life decisions. The six village outcomes determine the next direction of your education. Town, career and family seasons are future work; the older standalone library remains available.

## Highlights

- **57 Unique Playable Scenarios** (**655 authored dialogue nodes**, **354 player choices**, **196 endings**):
  - **20 deep core episodes** (`src/data/episodes/`) with cross-episode memory flags (**43 unique flags**)
  - **33 structured JSON scenarios and 2 original case files** (`src/data/scenarios/*.json`) easily extendable without touching UI code
- **All 12 Story Categories** (4–5 unique scenarios each): Workplace Comedy, Relationship Drama, Stranger Texts, Funny Misunderstandings, School & College, Friendship & Betrayal, Family Conversations, Mystery Investigations, Awkward Social, Celebrity Encounters, Group Chat Chaos, and Unexpected Secrets.
- **11 Illustrated Recurring Fictional Adult Characters**: Maya, Alex, Ryan, Nina, Victor, Zoe, Adrian, Elena, Juno, Dev, and Cam — plus secondary contacts (Helen/Mom, Uncle Dan, Tessa, Prof. Chen, Unknown, RELAY-09).
- **Rich Messaging Mechanics**: typing indicators, delivery checkmarks, emoji reactions, illustrated photo attachments, playable voice notes with transcripts, reaction stickers (`5`), fictional incoming calls (`11`), evidence/contradiction cards (`14`), DM ↔ group channel switches (`12`), checkpoint rewinds, and instant-message mode.
- **Progression & Replayability**: 4 Story Collections, 17 achievements, Ending Collection gallery, daily challenges, smart "Recommended for you" picks, and 5 themes (light & dark).
- **Original Procedural Web Audio & Haptics**: separate toggles for SFX, ambient music, and mobile vibration (`navigator.vibrate`), zero copyrighted audio files.
- **Playgama Bridge Ready**: natural-break interstitials strictly between completed scenarios, optional rewarded hints/themes, platform share support, and honest unavailable-ad fallback.
- **Zero Backend Required**: automatic `localStorage` persistence with JSON corruption recovery and legacy save migration.

## Scripts

- `npm run dev` — start Vite development server.
- `npm run build` — build production bundle into `dist/` (with `index.html` at root).
- `npx tsx scripts/validate-stories.ts` — validate all 57 scenarios across all 12 categories.
- `npx tsx scripts/test-engine.ts` — run automated engine, storage, recommendation, and reachability tests.

## Adding New JSON Scenarios

Append a scenario object to any JSON file under `src/data/scenarios/` (or add a new JSON import in `src/data/episodes/index.ts`), then run `npx tsx scripts/validate-stories.ts` and `npx tsx scripts/test-engine.ts` to verify zero errors.

## Playgama Packaging

Use the newest successful GitHub Actions web-build artifact. Rebuild with `npm run build` and zip the contents of `dist/` so `index.html` is at the archive root. Do not upload historical ZIP exports.

## Investigation update

- Two original playable case files: The Midnight Gallery and Cake Council. Gather attachments, compare actual evidence and unlock alternate dialogue based on your deduction.
- The case-file notebook shows only received clues from the current conversation; rewinding clears later clues.
- Surprise Me, unread/in-progress/played filters, and an immediate featured case make discovery easier.
- GitHub Actions validates the graphs, runs engine tests and creates a fresh build artifact. The older ZIPs in the repository are historical exports, not this updated build.

## Quality update
The Midnight Relay adds two optional timeline-ordering investigations and a connected story arc. Save backups are available in Settings; valid platform storage can supplement local storage. CI validates the graph and engine, builds a production bundle and exercises browser gameplay. Publishing approval and real-player retention require separate measurement.

See [international release strategy](docs/GLOBAL_AUDIENCE.md) for market priorities and localization gates.
