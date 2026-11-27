# PattiBank — Teen Patti Virtual Chip & Betting Ledger (Next.js Blueprint)

## 1. Product Vision & Overview
**PattiBank** is a zero-install, mobile-first Next.js web application designed for friends playing **Teen Patti with a physical deck of cards** using **hypothetical virtual money (chips)**. Instead of scribbling balances on paper or doing mental math for *Blind vs. Seen* stakes, the app acts as an automated **Digital Banker & Rule Referee**.

### Core Design Goals
* **Zero Setup Friction:** Open the URL, enter player names, pick a starting balance, and deal physical cards within 15 seconds.
* **Bulletproof Teen Patti Math:** Automatically calculates exact stake multipliers (`$1\times$` vs. `$2\times$`), enforces Chaal and Pot limits, and manages Side Shows.
* **Single-Screen Ergonomics:** Designed to sit in the middle of a circle (Single-Device Table Mode) with large, thumb-friendly action buttons and instant undo support.

---

## 2. Complete Teen Patti Rules & Betting State Machine

### 2.1 Pre-Game Table Configuration
Before starting Round 1, the host configures the table rules (with 1-tap presets):
* **Starting Balance:** Default `1,000` (Presets: `500`, `1,000`, `5,000`, or Custom).
* **Boot Amount (Ante):** Default `10` (`$1\%$` of starting balance). Automatically deducted from every active player at the start of each round to form the initial pot.
* **Chaal Limit (Max Bet):** Default `1,280` (`$128 \times \text{Boot}$`). Caps how high a single turn's bet can escalate.
* **Pot Limit (Auto-Show):** Default `10,240` (`$1,024 \times \text{Boot}$`). When the pot reaches or exceeds this threshold, betting stops and an automatic Showdown is triggered.
* **House Rule Toggles:**
  * *Allow Side Show (Back Show):* `ON` by default.
  * *Allow Rebuys / Top-ups:* `ON` by default.

### 2.2 Player States Within a Round
Every player in an active round holds one of three statuses:
1. **`BLIND` (🙈):** Player has not looked at their physical cards yet.
2. **`SEEN` (👀):** Player has looked at their physical cards (one-way transition: `BLIND` $\rightarrow$ `SEEN`).
3. **`PACKED` (🏳️):** Player folded their hand and exits the turn rotation until the next round.

### 2.3 Exact Stake Calculation Engine
The engine tracks a single round variable called `currentBlindStake`, initialized to `bootAmount` at the start of every round.

| Active Player Status | Action Chosen | Amount Deducted from Player | New `currentBlindStake` Value |
| :--- | :--- | :--- | :--- |
| **`BLIND`** | **Blind Chaal (`$1\times$`)** | `currentBlindStake` | Unchanged (`currentBlindStake`) |
| **`BLIND`** | **Blind Double (`$2\times$`)** | `$2 \times \text{currentBlindStake}$` | `$2 \times \text{currentBlindStake}$` *(capped at `chaalLimit / 2`)* |
| **`SEEN`** | **Seen Chaal (`$1\times$`)** | `$2 \times \text{currentBlindStake}$` | Unchanged (`currentBlindStake`) |
| **`SEEN`** | **Seen Double (`$2\times$`)** | `$4 \times \text{currentBlindStake}$` | `$2 \times \text{currentBlindStake}$` *(capped at `chaalLimit / 2`)* |

#### Walkthrough Example (`Boot = 10`)
1. **Round Starts:** `currentBlindStake = 10`.
2. **Player A (`BLIND`)** plays standard Chaal $\rightarrow$ Pays **`10`**. (`currentBlindStake` remains `10`).
3. **Player B (`SEEN`)** sees cards and plays standard Chaal $\rightarrow$ Pays **`20`** (`$2 \times 10$`). (`currentBlindStake` remains `10`).
4. **Player C (`BLIND`)** stays Blind and doubles $\rightarrow$ Pays **`20`** (`$2 \times 10$). (`currentBlindStake` updates to **`20`**).
5. **Player A (`SEEN`)** now looks at cards and plays standard Chaal $\rightarrow$ Pays **`40`** (`$2 \times 20$).

### 2.4 Special Actions & Edge Cases
* **See Cards (`BLIND` $\rightarrow$ `SEEN`):**
  * A player can tap **See Cards** before betting on their turn. Their status immediately updates to `SEEN`, and the bottom action buttons dynamically recalculate to `$2\times$` and `$4\times$` of `currentBlindStake`.
* **Pack (Fold):**
  * Marks player as `PACKED` and advances turn clockwise to the next non-packed player.
  * **Instant Win Check:** If only **1 active player** remains, the round ends immediately and the entire Pot is awarded to that last player standing.
* **Side Show (Back Show):**
  * **Eligibility Rules:** Available **only** when:
    1. Active player is `SEEN`.
    2. Immediately preceding active (non-packed) player is also `SEEN`.
    3. At least **3 active players** remain in the round.
    4. Side Show is enabled in table settings.
  * **Execution:** Active player pays `$2 \times \text{currentBlindStake}$` into the pot. A prompt modal opens asking the previous player to **Accept** or **Refuse**:
    * *If Accepted:* Both players compare physical cards privately and tap who lost. The loser is automatically marked `PACKED`.
    * *If Refused:* No cards are compared; turn advances clockwise as normal.
* **Show (Final Showdown):**
  * **Eligibility Rules:** Available **only** when **exactly 2 active players** remain in the round.
  * **Cost:**
    * If the active player requesting the Show is `BLIND`, they pay `currentBlindStake` (even if the opponent is `SEEN`).
    * If the active player requesting the Show is `SEEN`, they pay `$2 \times \text{currentBlindStake}$`.
  * **Resolution:** Opens the **Winner Selection Modal** featuring the 2 finalists (plus a *Split Pot* option for exact ties). Selecting the winner transfers the Pot to their balance, logs the hand, and rotates the Dealer (`D`) badge clockwise.
* **Low Balance / All-In Rule:**
  * If a player's remaining balance is less than their required Chaal, they can either trigger an instant **Mid-Round Rebuy** (if enabled) or go **All-In** (contributing whatever remains in their stack to compete for a proportional Side Pot).

---

## 3. Design Scheme, Color Palette & Typography

### 3.1 Visual Aesthetic: "Modern Velvet Felt"
A high-contrast dark theme inspired by contemporary card rooms—designed to eliminate glare, make chip counts legible from across a table, and clearly differentiate `BLIND` vs. `SEEN` players at a glance.

### 3.2 Color Tokens (Tailwind CSS / Hex)

| Role | Token Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **App Background** | `bg-obsidian` | `#0B0F14` | Main viewport background |
| **Table Felt Surface** | `bg-felt` | `#11221B` | Center pot arena & active player cards |
| **Elevated Card / Modal** | `bg-slate-card` | `#161E29` | Inactive player seats, drawers, modals |
| **Primary Brand / Chaal** | `accent-emerald` | `#10B981` | Active turn ring, Chaal CTA button, positive P&L |
| **Pot & Blind Accent** | `accent-gold` | `#F59E0B` | Pot chip counter, `BLIND` badge, Winner crown |
| **Seen Status Accent** | `accent-cyan` | `#38BDF8` | `SEEN` status badge, Side Show button |
| **Pack / Danger** | `accent-crimson` | `#EF4444` | Pack button, negative P&L, reset actions |
| **Primary Text** | `text-snow` | `#F8FAFC` | Player names, chip balances |
| **Muted Text** | `text-ash` | `#94A3B8` | Round metadata, packed player labels |

### 3.3 Typography
* **UI & Headings:** `Plus Jakarta Sans` (clean, geometric, friendly).
* **Chip Balances & Stakes:** `JetBrains Mono` with `font-variant-numeric: tabular-nums` so numbers stay aligned and never jitter during rapid betting.

---

## 4. Screen-by-Screen UX Flow

### Screen 1: Quick Table Setup (Lobby)
* **Header:** App logo (*PattiBank*) + saved session restore banner (if an unfinished game exists in `localStorage`).
* **Player Roster Builder:** Quick input to add 2 to 10 friends with auto-assigned colored avatar badges and drag/arrow reordering to match physical seating order clockwise.
* **Stakes & Rules Card:** Segmented buttons for Starting Balance (`500` / `1,000` / `5,000`), Boot Amount (`5` / `10` / `50`), and collapsible *Advanced Rules* (Chaal Limit, Pot Limit, Side Show toggle).
* **Primary CTA:** Full-width emerald button: **"Deal Round 1 $\rightarrow$"**.

### Screen 2: The Live Table (Main Game View)
Designed to fit **100% within a single mobile viewport (`100dvh`)** with zero scrolling needed during gameplay:
1. **Top Utility Bar:**
   * Round Badge (`Round #4`) & Current Blind Unit (`Unit: 20`).
   * **Undo Button (`↶`):** Reverts the last accidental tap (multi-step undo stack).
   * **Hand Rankings Guide (`?`):** Opens a quick reference sheet for beginners.
   * **Table Menu (`⋮`):** Add/Remove player between rounds, Rebuy chips, or End Session.
2. **Center Pot Arena:**
   * Large glowing gold chip counter displaying **Total Pot**.
   * Subtle progress bar along the bottom showing proximity to the **Pot Limit (Auto-Show)**.
3. **Player Seating Grid / Ring:**
   * Displays each player's Seat Card:
     * Avatar + Name + Dealer button (`D`).
     * Current Chip Balance (large monospace font).
     * Status Pill: `🙈 BLIND` (Amber), `👀 SEEN` (Cyan), or `PACKED` (Dimmed).
     * Total chips committed in the current round (e.g., `In pot: 60`).
   * The active player's card has an animated emerald border pulse.
4. **Bottom Thumb-Friendly Action Dock:**
   * Contextual buttons strictly for the **current active player**:
     * `[ 👀 See Cards ]` *(visible only while player is `BLIND`)*
     * `[ Chaal: 20 ]` *(standard `$1\times$` bet)*
     * `[ 2x Bet: 40 ]` *(raises the stake)*
     * `[ 🤝 Side Show ]` or `[ 🏆 Show ]` *(appears dynamically when eligible)*
     * `[ 🏳️ Pack ]` *(folds hand)*

### Screen 3: Beginner's Hand Rankings Drawer (Slide-Over)
Since new players often forget Teen Patti hand hierarchy mid-game, tapping `?` opens a crisp visual cheat sheet from highest to lowest:
1. **Trail / Set** (Three of a kind — e.g., `A♠ A♥ A♦`)
2. **Pure Sequence** (Straight flush — e.g., `A♠ K♠ Q♠`)
3. **Sequence** (Straight / Run — e.g., `7♥ 6♣ 5♦`)
4. **Color** (Flush — e.g., `K♦ 9♦ 4♦`)
5. **Pair** (Two cards of same rank — e.g., `J♠ J♣ 4♥`)
6. **High Card** (Highest single card — e.g., `A♣ 10♦ 6♠`)

### Screen 4: End-of-Session Leaderboard & Settlement
Triggered when the group finishes playing:
* **Podium & Net P&L Table:** Shows every player's `Starting Stack`, `Total Rebuys`, `Final Balance`, and `Net Profit/Loss` (`+640` in emerald, `-320` in crimson).
* **Fun Session Awards:** Automatically calculates badges like *Biggest Pot Won*, *Bluff Master* (most Blind wins), and *Safe Player* (most Packs).
* **1-Tap Share:** Copies a formatted text summary to clipboard for easy sharing in your friends' WhatsApp group.

---

## 5. Technical Architecture & Next.js Project Structure

### 5.1 Recommended Tech Stack
* **Framework:** Next.js 15+ (App Router, Static/Client-hybrid for instant offline-capable speed)
* **Language:** TypeScript (strict typing for game state transitions)
* **Styling:** Tailwind CSS + `clsx` / `tailwind-merge`
* **State Management:** Zustand with `persist` middleware (`localStorage` auto-save) + state history array for multi-step **Undo**
* **Animations & Icons:** Framer Motion (smooth pot increments & turn transitions) + `lucide-react`
* **Sound Effects:** Zero-dependency Web Audio API synthesizer (subtle chip clink, card flip, and win chime with mute toggle)

### 5.2 Directory Structure
```text
pattibank/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Fonts, dark theme wrapper, PWA metadata
│   │   ├── page.tsx            # Lobby / Setup screen
│   │   ├── table/
│   │   │   └── page.tsx        # Main active game table
│   │   └── summary/
│   │       └── page.tsx        # Session results & WhatsApp export
│   ├── components/
│   │   ├── table/
│   │   │   ├── PotArena.tsx        # Center pot display & pot limit bar
│   │   │   ├── PlayerCard.tsx      # Individual player balance & status card
│   │   │   ├── ActionDock.tsx      # Bottom betting controls (Chaal, 2x, Pack, Show)
│   │   │   └── TopBar.tsx          # Round info, Undo, Hand Rankings trigger
│   │   └── modals/
│   │       ├── ShowdownModal.tsx   # Winner picker for 2-player Show / Auto-Show
│   │       ├── SideShowModal.tsx   # Accept/Refuse & card comparison flow
│   │       ├── HandRanksDrawer.tsx # Teen Patti rules & hand hierarchy guide
│   │       └── RebuyModal.tsx      # Mid-game chip top-up & player manager
│   ├── lib/
│   │   ├── teenPattiEngine.ts  # Pure functions for stakes, turns, & win checks
│   │   └── soundEffects.ts     # Web Audio API tactile sound cues
│   ├── store/
│   │   └── useGameStore.ts     # Zustand store + Undo snapshot stack
│   └── types/
│       └── game.ts             # TypeScript interfaces
```

### 5.3 Core TypeScript Data Models (`src/types/game.ts`)
```typescript
export type PlayerRoundStatus = 'BLIND' | 'SEEN' | 'PACKED';

export interface Player {
  id: string;
  name: string;
  avatarColor: string;
  balance: number;
  initialBuyIn: number;
  totalRebuys: number;
  // Per-round transient state
  status: PlayerRoundStatus;
  roundContribution: number;
  handsWon: number;
}

export interface TableConfig {
  startingBalance: number;
  bootAmount: number;
  chaalLimit: number;
  potLimit: number;
  allowSideShow: boolean;
  allowRebuys: boolean;
}

export interface RoundLog {
  id: string;
  roundNumber: number;
  winnerNames: string[];
  potWon: number;
  winType: 'LAST_STANDING' | 'SHOWDOWN' | 'AUTO_SHOW';
  timestamp: number;
}

export interface GameState {
  config: TableConfig;
  players: Player[];
  roundNumber: number;
  dealerIndex: number;
  activePlayerIndex: number;
  currentBlindStake: number;
  pot: number;
  roundLogs: RoundLog[];
  historyStack: Omit<GameState, 'historyStack'>[]; // Enables 1-tap Undo
}
```

---

## 6. Phased Implementation Roadmap

1. **Phase 1 — Core Betting Engine & State Store:**
   * Implement `teenPattiEngine.ts` with unit-tested stake multipliers, clockwise turn skipping for `PACKED` players, and snapshot-based `undoLastAction()`.
2. **Phase 2 — Lobby & Live Table UI:**
   * Build the Setup screen and the single-viewport Table screen with `PotArena`, `PlayerCard` grid, and dynamic `ActionDock`.
3. **Phase 3 — Side Show, Showdown & Hand Guide:**
   * Wire up the `SideShowModal`, `ShowdownModal`, `RebuyModal`, and the beginner-friendly `HandRanksDrawer`.
4. **Phase 4 — Polish, Audio & Session Export:**
   * Add Web Audio tactile chip sounds, Framer Motion transitions, and the final Settlement Leaderboard with 1-tap WhatsApp summary sharing.
5. **Phase 5 — Optional Multi-Device Sync (Future Enhancement):**
   * Add a 4-digit Room Code powered by PartyKit or Supabase Realtime so each friend can tap *See Cards*, *Chaal*, or *Pack* from their own phone screen while keeping the shared pot synced live.