# PattiBank — Codebase Navigator & Architecture Guide

> **Purpose:** This document is a fast-lookup map for human developers and AI agents. Use it to locate exact files, understand state transitions, and make safe, minimal-effort tweaks without scanning the entire repository.

---

## 1. Directory & File Map

```text
PattiBank/
├── public/
│   ├── icons/
│   │   ├── icon-192.png              # PWA 192x192 icon
│   │   └── icon-512.png              # PWA 512x512 icon (also maskable)
│   └── sw.js                         # Offline-capable Service Worker (network-first)
├── src/
│   ├── app/
│   │   ├── favicon.ico               # 32x32 PattiBank favicon
│   │   ├── globals.css               # Obsidian & Brushed Gold design system (.surface-card, .felt-surface, .btn-gold, .btn-emerald, .btn-slate, .btn-crimson)
│   │   ├── layout.tsx                # Fonts (Plus Jakarta Sans, JetBrains Mono), PWA metadata, <PwaRegister />
│   │   ├── manifest.ts               # Next.js PWA manifest (/manifest.webmanifest)
│   │   ├── page.tsx                  # Screen 1: Lobby / Table Setup (empty roster, custom INR inputs)
│   │   ├── table/page.tsx            # Screen 2: Live Table (zero-scroll 100dvh auto-scaled grid)
│   │   ├── summary/page.tsx          # Screen 4: End-of-Session Settlement + PNG Image Share
│   │   ├── settings/page.tsx         # App Settings (audio, ergonomics, auto-calc, default/live rules)
│   │   ├── saved/page.tsx            # Saved Mid-Games page (pause & resume tables)
│   │   └── history/page.tsx          # Recorded Match History + per-match PNG export
│   ├── components/
│   │   ├── pwa/
│   │   │   └── PwaRegister.tsx       # Registers /sw.js and renders "Install PattiBank App" prompt
│   │   ├── table/
│   │   │   ├── TopBar.tsx            # Round badge, Unit stake, Undo, Mute, Rules trigger, Menu
│   │   │   ├── PotArena.tsx          # Center INR Pot display + Pot Limit progress bar
│   │   │   ├── PlayerCard.tsx        # Clean seat tile (normal/compact/ultra density, All-In badge, no inline buttons)
│   │   │   └── ActionDock.tsx        # Bottom tactile betting controls (See Cards, Chaal/Call & Show, 2x, Side Show, Show, Pack)
│   │   └── modals/
│   │       ├── HandRanksDrawer.tsx   # Tabbed drawer: "Rules & Hands" + "How to Use App"
│   │       ├── ShowdownModal.tsx     # Winner picker for 2-player Show / Auto-Show + Split Pot
│   │       ├── SideShowModal.tsx     # Side Show Accept/Refuse & card comparison loser picker
│   │       └── RebuyModal.tsx        # Mid-game Rebuy, Add/Remove Player, Settings link, End Session
│   ├── lib/
│   │   ├── teenPattiEngine.ts        # PURE game rules & state transitions (zero React/Zustand deps)
│   │   ├── __tests__/
│   │   │   └── teenPattiEngine.test.ts # Vitest unit tests for all betting/showdown rules
│   │   ├── shareSummaryImage.ts      # HTML5 Canvas PNG settlement card generator
│   │   ├── soundEffects.ts           # Web Audio API tactile sound synthesizer
│   │   └── utils.ts                  # formatINR(), formatChips(), cn(), AVATAR_COLORS
│   ├── store/
│   │   └── useGameStore.ts           # Zustand store + localStorage persist + 30-step Undo stack
│   └── types/
│       └── game.ts                   # All TypeScript interfaces (Player, TableConfig, MatchRecord, etc.)
├── vitest.config.ts                  # Vitest config with @/* path alias
├── next.config.ts                    # Next.js 16 config (Turbopack + Cache Components)
└── package.json                      # Scripts: dev, build, start, lint, test
```

---

## 2. State Machine & Data Flow

### Core Architecture Rule
All Teen Patti math and turn logic live in **pure functions** inside `src/lib/teenPattiEngine.ts`. `src/store/useGameStore.ts` wraps those pure functions with:
1. **Undo Snapshots (`historyStack`):** Every mutating in-game action pushes the previous `GameSnapshot` onto `historyStack` (capped at `MAX_UNDO_HISTORY = 30`).
2. **Sound Cues (`soundEffects.ts`):** Plays chip clinks, card flips, packs, or win chimes unless `muted` is true.
3. **Persistence (`localStorage` key `pattibank-game-storage`):** Persists active game state, `settings` (`AppSettings`), and `matchHistory` (`MatchRecord[]`, capped at 50).

### Game Phases (`GamePhase` in `src/types/game.ts`)
```text
LOBBY ──(startGame)──▶ PLAYING
                         │
       ┌─────────────────┼─────────────────┬──────────────────┐
       ▼                 ▼                 ▼                  ▼
  (requestSideShow) (requestShow /     (last 1 active    (endSession)
       │             pot >= potLimit)   after pack)           │
       ▼                 ▼                 ▼                  ▼
   SIDE_SHOW         SHOWDOWN         ROUND_OVER           ENDED
       │                 │                 │                  │
  (resolve/refuse)  (resolveShowdown) (dealNextRound)   (/summary)
       │                 │                 │
       └────────┬────────┘                 ▼
                ▼                       PLAYING
             PLAYING / ROUND_OVER
```

---

## 3. Quick-Tweak Navigator (Where to Edit What)

| What you want to change | Exact File & Symbol | Notes |
| :--- | :--- | :--- |
| **Blind/Seen stake multipliers or caps** | `src/lib/teenPattiEngine.ts` → `getStakeOptions`, `placeBetState` | Also update tests in `teenPattiEngine.test.ts`. |
| **Side Show / Show eligibility rules** | `src/lib/teenPattiEngine.ts` → `canRequestSideShow`, `canRequestShow` | Pure functions used by both engine and `ActionDock.tsx`. |
| **Currency formatting (`₹` / INR)** | `src/lib/utils.ts` → `formatINR` | `formatChips` aliases `formatINR`. |
| **Seat grid scaling / no-scroll layout** | `src/app/table/page.tsx` + `src/components/table/PlayerCard.tsx` | Density switches at `>= 5` (`compact`) and `>= 7` (`ultra`). |
| **Theme colors, surfaces & tactile buttons** | `src/app/globals.css` | Edit `@theme inline`, `.surface-card`, `.felt-surface`, `.btn-gold`, `.btn-emerald`, `.btn-slate`, `.btn-crimson`. |
| **All-In skipping & Auto-Show** | `src/lib/teenPattiEngine.ts` → `getBettablePlayerIndices`, `placeBetState` | Skips `₹0` players; triggers `AUTO_SHOW` when no opponents have chips left. |
| **Realistic Chaal & Pot Limit ratios** | `src/lib/teenPattiEngine.ts` → `calculateStandardTableConfig` | `Boot = 1% Balance`, `Chaal = min(128× Boot, 50% Balance)`, `Pot = min(1024× Boot, 75% Table Chips)`. |
| **Add a new App Setting** | `src/types/game.ts` (`AppSettings`) → `src/store/useGameStore.ts` (`updateSettings`) → `src/app/settings/page.tsx` | Automatically persisted in `localStorage`. |
| **Customize exported PNG result card** | `src/lib/shareSummaryImage.ts` → `generateSummaryImage` | Uses native HTML5 `<canvas>` (`1080px` wide). |
| **Match History storage or UI** | `src/store/useGameStore.ts` (`endSession`, `matchHistory`) → `src/app/history/page.tsx` | `currentMatchRecorded` prevents duplicate entries. |
| **Rules & "How to Use" guide content** | `src/components/modals/HandRanksDrawer.tsx` | Edit `HAND_RANKS` or `APP_STEPS` arrays. |
| **PWA manifest, icons, or offline cache** | `src/app/manifest.ts`, `public/sw.js`, `src/components/pwa/PwaRegister.tsx` | Bump `CACHE_NAME` in `public/sw.js` if changing precache behavior. |

---

## 4. Verification & Build Notes

Always run these three checks after edits:
```bash
npm test      # Vitest unit tests (src/lib/__tests__/teenPattiEngine.test.ts)
npm run lint  # ESLint (React 19 hooks & Next.js rules)
npm run build # Next.js production build
```

> **Windows Turbopack Note:** If `next build` encounters a cached CSS worker panic in `.next`, delete `.next` and run `npm run build` cleanly.
