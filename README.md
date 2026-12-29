# INBOX: Choose Your Chaos

A commercial-style HTML5 branching chat simulation game built for Playgama and mobile/desktop web browsers. Players jump straight into **53 original scenarios** across **12 story categories**, where every reply shifts relationships, triggers cross-episode memory, and unlocks one of **179 distinct endings**.

## Highlights

- **53 Unique Playable Scenarios** (**537 authored dialogue nodes**, **302 player choices**, **179 endings**):
  - **20 deep core episodes** (`src/data/episodes/`) with cross-episode memory flags (**41 unique flags**)
  - **33 structured JSON scenarios** (`src/data/scenarios/*.json`) easily extendable without touching UI code
- **All 12 Story Categories** (4–5 unique scenarios each): Workplace Comedy, Relationship Drama, Stranger Texts, Funny Misunderstandings, School & College, Friendship & Betrayal, Family Conversations, Mystery Investigations, Awkward Social, Celebrity Encounters, Group Chat Chaos, and Unexpected Secrets.
- **11 Illustrated Recurring Fictional Adult Characters**: Maya, Alex, Ryan, Nina, Victor, Zoe, Adrian, Elena, Juno, Dev, and Cam — plus secondary contacts (Helen/Mom, Uncle Dan, Tessa, Prof. Chen, Unknown, RELAY-09).
- **Rich Messaging Mechanics**: typing indicators, delivery checkmarks, emoji reactions, illustrated photo attachments, playable voice notes with transcripts, reaction stickers (`5`), fictional incoming calls (`11`), evidence/contradiction cards (`14`), DM ↔ group channel switches (`12`), checkpoint rewinds, and instant-message mode.
- **Progression & Replayability**: 4 unlockable Story Collections, 17 achievements, Ending Collection gallery, daily challenges, smart "Recommended for you" picks, and 5 themes (light & dark).
- **Original Procedural Web Audio & Haptics**: separate toggles for SFX, ambient music, and mobile vibration (`navigator.vibrate`), zero copyrighted audio files.
- **Playgama Bridge Ready**: natural-break interstitials strictly between completed scenarios, optional rewarded hints/themes, platform share support, and honest unavailable-ad fallback.
- **Zero Backend Required**: automatic `localStorage` persistence with JSON corruption recovery and legacy save migration.

## Scripts

- `npm run dev` — start Vite development server.
- `npm run build` — build production bundle into `dist/` (with `index.html` at root).
- `npx tsx scripts/validate-stories.ts` — validate all 53 scenarios across all 12 categories.
- `npx tsx scripts/test-engine.ts` — run 16 automated engine, storage, recommendation, and reachability tests.

## Adding New JSON Scenarios

Append a scenario object to any JSON file under `src/data/scenarios/` (or add a new JSON import in `src/data/episodes/index.ts`), then run `npx tsx scripts/validate-stories.ts` and `npx tsx scripts/test-engine.ts` to verify zero errors.

## Playgama Packaging

An upload-ready archive is packaged at `inbox-choose-your-chaos-playgama.zip` (`index.html` at the archive root). Rebuild with `npm run build` and zip the contents of `dist/`.
