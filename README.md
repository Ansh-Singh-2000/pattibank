# PattiBank — Teen Patti Virtual INR Ledger & Digital Banker

**PattiBank** is a zero-install, mobile-first Next.js Progressive Web App (PWA) designed for friends playing **Teen Patti with a physical deck of cards** using virtual **INR (`₹`)**. It acts as an automated Digital Banker and Rule Referee so players never need paper, pens, or mental math.

---

## Key Features

- **Zero-Friction Lobby (`/`):** Start with an empty roster, add 2–10 players in clockwise physical seating order, and enter any custom **Starting Balance (`₹`)** and **Boot Amount (`₹`)** (with optional quick-fill shortcuts).
- **Bulletproof Teen Patti Engine:**
  - Exact `BLIND` (`1×` / `2×`) vs. `SEEN` (`2×` / `4×`) stake calculations.
  - Realistic auto-calculated **Chaal Limit** (`50%` of starting balance, max `128× Boot`) and **Pot Limit** (`75%` of total table chips, max `1024× Boot`).
  - Full **Side Show (Back Show)** eligibility & Accept/Refuse/Compare flow.
  - 2-player **Show**, **Split Pot**, and automatic **All-In** turn skipping & Auto-Show when players run out of chips.
- **Zero-Scroll Single-Viewport Table (`/table`):** Automatically scales the seating grid (`normal`, `compact`, `ultra`) to fit `100dvh` on any phone screen with zero scrolling for 2–10 players, using an **Obsidian & Brushed Gold** tactile card-room UI with all actions cleanly placed in the bottom control dock.
- **Interactive Seats:** Any `BLIND` player can tap **Open Cards** directly on their own seat card at any time; the active player can bid from either their seat card or the bottom thumb dock.
- **1-Tap Undo & Mid-Game Rebuys:** 30-step undo history stack, mid-game chip rebuys, and add/remove player management.
- **In-App Rules & Guide:** Tabbed drawer covering Teen Patti hand rankings, betting rules, and app usage instructions.
- **PNG Settlement Image & Match History (`/summary`, `/history`):** Generates a downloadable/shareable PNG settlement card via HTML5 Canvas and automatically records completed matches in `localStorage`.
- **Settings (`/settings`):** Customize sound effects, inline seat buttons, pack confirmation, and default/live table rules.
- **Installable PWA:** Includes Web App Manifest (`/manifest.webmanifest`), PNG icons, and an offline-capable Service Worker (`/sw.js`).

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 (`src/app/globals.css`) + Framer Motion + Lucide Icons
- **State & Persistence:** Zustand (`persist` middleware -> `localStorage`)
- **Audio:** Zero-dependency Web Audio API synthesizer (`src/lib/soundEffects.ts`)
- **Testing:** Vitest (`src/lib/__tests__/teenPattiEngine.test.ts`)

---

## Getting Started

```bash
# Install dependencies
npm install

# Run unit tests
npm test

# Run linter
npm run lint

# Start development server
npm run dev

# Build for production
npm run build
npm start
```

Open `http://localhost:3000` in your browser (or install it to your phone's home screen via the browser's **Install App** prompt).

---

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — Developer & AI Agent codebase navigator, state machine reference, and quick-tweak guide.
- [teen_patti_virtual_bank_next_js_app_blueprint.md](./teen_patti_virtual_bank_next_js_app_blueprint.md) — Original product & rule specification.
