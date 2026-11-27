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
  blindWins: number;
  packsCount: number;
  isAllIn?: boolean;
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

export interface PendingSideShow {
  requesterIndex: number;
  targetIndex: number;
  cost: number;
  phase: 'CONFIRM' | 'COMPARE';
}

export interface PendingShowdown {
  type: 'SHOWDOWN' | 'AUTO_SHOW';
  finalistIndices: number[];
  requesterIndex?: number;
}

export type GamePhase =
  | 'LOBBY'
  | 'PLAYING'
  | 'SIDE_SHOW'
  | 'SHOWDOWN'
  | 'ROUND_OVER'
  | 'ENDED';

export interface GameSnapshot {
  config: TableConfig;
  players: Player[];
  roundNumber: number;
  dealerIndex: number;
  activePlayerIndex: number;
  currentBlindStake: number;
  pot: number;
  roundLogs: RoundLog[];
  phase: GamePhase;
  pendingSideShow: PendingSideShow | null;
  pendingShowdown: PendingShowdown | null;
  lastRoundWinner: {
    winnerNames: string[];
    potWon: number;
    winType: 'LAST_STANDING' | 'SHOWDOWN' | 'AUTO_SHOW';
  } | null;
}

export interface AppSettings {
  soundEnabled: boolean;
  showInlineSeatActions: boolean;
  confirmBeforePack: boolean;
  autoCalculateRules: boolean;
  defaultConfig: TableConfig;
}

export interface SavedGame {
  id: string;
  name: string;
  savedAt: number;
  snapshot: GameSnapshot;
  historyStack: GameSnapshot[];
}

export interface MatchPlayerResult {
  name: string;
  avatarColor: string;
  initialBuyIn: number;
  totalRebuys: number;
  finalBalance: number;
  netPnL: number;
  handsWon: number;
  blindWins: number;
  packsCount: number;
}

export interface MatchRecord {
  id: string;
  endedAt: number;
  roundsPlayed: number;
  bootAmount: number;
  startingBalance: number;
  biggestPot: number;
  biggestPotWinner: string;
  players: MatchPlayerResult[];
}

export interface GameState extends GameSnapshot {
  historyStack: GameSnapshot[];
}
