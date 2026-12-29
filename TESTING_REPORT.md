# Testing Report — INBOX: Choose Your Chaos

## Automated Dialogue Graph Validation
Command executed: `npx tsx scripts/validate-stories.ts`

Result: **PASS (Exit Code 0)**
- Scenarios validated: **53** (20 core TypeScript episodes + 33 structured JSON scenarios)
- Total dialogue nodes: **537**
- Total player choice options: **302**
- Total endings verified reachable: **179**
- Unique global memory flags: **41**
- Interactive attachments: **5 stickers**, **11 incoming calls**, **14 evidence cards**, **12 DM ↔ group channel switches**
- Errors: **0** | Warnings: **0**
- Duplicate IDs / broken links / dead ends / cycles / unreachable endings: **0**

### Category Distribution (All 12 Required Categories Covered)
- Workplace Comedy: **5**
- Relationship Drama: **5**
- Stranger Texts: **5**
- Funny Misunderstandings: **4**
- School & College: **4**
- Friendship & Betrayal: **5**
- Family Conversations: **4**
- Mystery Investigations: **4**
- Awkward Social: **4**
- Celebrity Encounters: **4**
- Group Chat Chaos: **4**
- Unexpected Secrets: **5**

## Automated Engine Test Suite
Command executed: `npx tsx scripts/test-engine.ts`

Result: **PASS (16/16 suites)**
- Strict graph validation across all 53 scenarios (0 errors, 0 warnings)
- All 12 story categories contain ≥4 distinct scenarios
- Every scenario has ≥2 distinct reachable endings (179 total)
- All 11 main cast characters have unique IDs and image portraits
- 41 unique cross-episode global memory flags verified
- Conditional branching (`flag`, `notFlag`, `globalFlag`, `minRel`, `maxRel`)
- Immutable relationship clamping (`0–100`)
- Cross-episode memory redirect (*Salary Negotiation*)
- Checkpoint creation and rewind state restoration
- Conditional choice filtering
- Personalized recommendations engine (`getRecommendedEpisodes`)
- `localStorage` corrupt JSON recovery, legacy `chat_chaos_save_v1` migration, and round-trip persistence
- Haptics helper safe no-op without Vibration API
- Unique flag deduplication
- Deterministic daily challenge selection across all 53 scenarios
- BFS ending reachability verification across all 53 scenarios

## Build, Type Checking & Playgama ZIP
- `compile_applet`: **PASS** (Vite production build into `dist/`)
- `lint_applet` (`tsc --noEmit`): **PASS** (0 errors)
- `inbox-choose-your-chaos-playgama.zip`: **VERIFIED** (`index.html` at archive root)

## Unverified Behavior & Known Limitations
- **Live Playgama QA container**: `window.bridge` ad callbacks (interstitials between episodes, optional rewarded hints/themes) and platform share require Playgama's live host environment. Outside Playgama, ads are reported unavailable rather than mocked, and hints unlock directly.
- **Automated headless browser screenshots**: Not executed during this pass; UI layout was validated statically and compiled cleanly with TypeScript and Vite.
- **JSON scenario length**: The 33 new JSON scenarios are crisp, snappy 2–3 minute bite-sized stories (5–10 nodes, 3 distinct endings each), complementing the deeper 12–41 node core episodes.
