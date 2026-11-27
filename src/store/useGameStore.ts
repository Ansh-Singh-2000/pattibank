'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  packPlayerState,
  placeBetState,
  requestShowState,
  requestSideShowState,
  resolveShowdownState,
  resolveSideShowLoserState,
  respondSideShowState,
  seeCardsForPlayerState,
  seeCardsState,
  startRoundState,
} from '@/lib/teenPattiEngine';
import { AVATAR_COLORS } from '@/lib/utils';
import { soundEngine } from '@/lib/soundEffects';
import type {
  AppSettings,
  GameSnapshot,
  GameState,
  MatchRecord,
  Player,
  SavedGame,
  TableConfig,
} from '@/types/game';

const MAX_UNDO_HISTORY = 30;

function extractSnapshot(state: GameState): GameSnapshot {
  return {
    config: state.config,
    players: state.players,
    roundNumber: state.roundNumber,
    dealerIndex: state.dealerIndex,
    activePlayerIndex: state.activePlayerIndex,
    currentBlindStake: state.currentBlindStake,
    pot: state.pot,
    roundLogs: state.roundLogs,
    phase: state.phase,
    pendingSideShow: state.pendingSideShow,
    pendingShowdown: state.pendingShowdown,
    lastRoundWinner: state.lastRoundWinner,
  };
}

function pushSnapshot(state: GameState, next: GameSnapshot): Partial<GameState> {
  const prevSnap = extractSnapshot(state);
  const historyStack = [...state.historyStack, prevSnap].slice(-MAX_UNDO_HISTORY);
  return {
    ...next,
    historyStack,
  };
}

interface GameActions {
  muted: boolean;
  toggleMute: () => void;

  // Settings, Saved Games & Match History
  settings: AppSettings;
  savedGames: SavedGame[];
  matchHistory: MatchRecord[];
  currentMatchRecorded: boolean;
  updateSettings: (partial: Partial<AppSettings>) => void;
  updateLiveConfig: (partial: Partial<TableConfig>) => void;
  saveCurrentGame: (customName?: string, exitToLobby?: boolean) => void;
  resumeSavedGame: (id: string) => boolean;
  deleteSavedGame: (id: string) => void;
  deleteMatchRecord: (id: string) => void;
  clearMatchHistory: () => void;

  // Setup & Session Lifecycle
  startGame: (playerNames: string[], config: TableConfig) => void;
  dealNextRound: () => void;
  endSession: () => void;
  resetAll: () => void;

  // In-Round Actions
  seeCards: () => void;
  seeCardsForPlayer: (playerId: string) => void;
  placeBet: (mode: 'CHAAL' | 'DOUBLE') => void;
  packPlayer: () => void;
  requestSideShow: () => void;
  respondSideShow: (decision: 'ACCEPT' | 'REFUSE') => void;
  resolveSideShowLoser: (loserIndex: number) => void;
  requestShow: () => void;
  resolveShowdown: (winnerIndices: number[]) => void;

  // Table Management
  rebuyPlayer: (playerId: string, amount: number) => void;
  addPlayerMidGame: (name: string) => void;
  removePlayerMidGame: (playerId: string) => void;

  // Undo
  undoLastAction: () => void;
}

const initialSnapshot: GameSnapshot = {
  config: {
    startingBalance: 1000,
    bootAmount: 10,
    chaalLimit: 1280,
    potLimit: 10240,
    allowSideShow: true,
    allowRebuys: true,
  },
  players: [],
  roundNumber: 0,
  dealerIndex: 0,
  activePlayerIndex: 0,
  currentBlindStake: 10,
  pot: 0,
  roundLogs: [],
  phase: 'LOBBY',
  pendingSideShow: null,
  pendingShowdown: null,
  lastRoundWinner: null,
};

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialSnapshot,
      historyStack: [],
      muted: false,
      currentMatchRecorded: false,
      savedGames: [],
      matchHistory: [],
      settings: {
        soundEnabled: true,
        showInlineSeatActions: true,
        confirmBeforePack: false,
        autoCalculateRules: true,
        defaultConfig: { ...initialSnapshot.config },
      },

      updateSettings: (partial) => {
        const prev = get().settings;
        const nextSettings: AppSettings = {
          ...prev,
          ...partial,
          defaultConfig: {
            ...prev.defaultConfig,
            ...(partial.defaultConfig ?? {}),
          },
        };
        if (partial.soundEnabled !== undefined) {
          soundEngine.setMuted(!partial.soundEnabled);
          set({ settings: nextSettings, muted: !partial.soundEnabled });
        } else {
          set({ settings: nextSettings });
        }
      },

      updateLiveConfig: (partial) => {
        const state = get();
        set({
          config: {
            ...state.config,
            ...partial,
          },
        });
      },

      saveCurrentGame: (customName, exitToLobby = false) => {
        const state = get();
        if (state.players.length < 2 || state.phase === 'LOBBY') return;

        const defaultName = `Round #${state.roundNumber} • ${state.players
          .slice(0, 3)
          .map((p) => p.name)
          .join(', ')}${state.players.length > 3 ? ` +${state.players.length - 3}` : ''}`;

        const saved: SavedGame = {
          id: `save-${Date.now()}`,
          name: customName?.trim() || defaultName,
          savedAt: Date.now(),
          snapshot: extractSnapshot(state),
          historyStack: state.historyStack,
        };

        if (exitToLobby) {
          set({
            ...initialSnapshot,
            historyStack: [],
            currentMatchRecorded: false,
            savedGames: [saved, ...state.savedGames].slice(0, 25),
          });
        } else {
          set({
            savedGames: [saved, ...state.savedGames].slice(0, 25),
          });
        }
      },

      resumeSavedGame: (id) => {
        const state = get();
        const found = state.savedGames.find((g) => g.id === id);
        if (!found) return false;
        set({
          ...found.snapshot,
          historyStack: found.historyStack,
          currentMatchRecorded: false,
        });
        return true;
      },

      deleteSavedGame: (id) => {
        set((s) => ({
          savedGames: s.savedGames.filter((g) => g.id !== id),
        }));
      },

      deleteMatchRecord: (id) => {
        set((s) => ({
          matchHistory: s.matchHistory.filter((m) => m.id !== id),
        }));
      },

      clearMatchHistory: () => {
        set({ matchHistory: [] });
      },

      toggleMute: () => {
        const nextMuted = !get().muted;
        soundEngine.setMuted(nextMuted);
        set((s) => ({
          muted: nextMuted,
          settings: { ...s.settings, soundEnabled: !nextMuted },
        }));
      },

      startGame: (playerNames, config) => {
        const players: Player[] = playerNames.map((name, idx) => ({
          id: `player-${idx}-${Date.now()}`,
          name: name.trim(),
          avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length],
          balance: config.startingBalance,
          initialBuyIn: config.startingBalance,
          totalRebuys: 0,
          status: 'BLIND',
          roundContribution: 0,
          handsWon: 0,
          blindWins: 0,
          packsCount: 0,
        }));

        const baseState: GameSnapshot = {
          ...initialSnapshot,
          config,
          players,
          roundLogs: [],
        };

        const started = startRoundState(baseState, true);
        soundEngine.playChipClink();
        set({
          ...started,
          historyStack: [],
          currentMatchRecorded: false,
        });
      },

      dealNextRound: () => {
        const state = get();
        const next = startRoundState(extractSnapshot(state), false);
        soundEngine.playChipClink();
        set(pushSnapshot(state, next));
      },

      endSession: () => {
        const state = get();
        if (!state.currentMatchRecorded && state.players.length >= 2) {
          const biggestPotLog = state.roundLogs.reduce(
            (best, log) => (log.potWon > (best?.potWon ?? 0) ? log : best),
            state.roundLogs[0]
          );

          const record: MatchRecord = {
            id: `match-${Date.now()}`,
            endedAt: Date.now(),
            roundsPlayed: state.roundLogs.length,
            bootAmount: state.config.bootAmount,
            startingBalance: state.config.startingBalance,
            biggestPot: biggestPotLog?.potWon ?? 0,
            biggestPotWinner: biggestPotLog?.winnerNames.join(' & ') ?? '—',
            players: state.players.map((p) => {
              const invested = p.initialBuyIn + p.totalRebuys;
              return {
                name: p.name,
                avatarColor: p.avatarColor,
                initialBuyIn: p.initialBuyIn,
                totalRebuys: p.totalRebuys,
                finalBalance: p.balance,
                netPnL: p.balance - invested,
                handsWon: p.handsWon,
                blindWins: p.blindWins,
                packsCount: p.packsCount,
              };
            }),
          };

          set({
            phase: 'ENDED',
            currentMatchRecorded: true,
            matchHistory: [record, ...state.matchHistory].slice(0, 50),
          });
          return;
        }
        set({ phase: 'ENDED' });
      },

      resetAll: () => {
        set({
          ...initialSnapshot,
          historyStack: [],
        });
      },

      seeCards: () => {
        const state = get();
        const next = seeCardsState(extractSnapshot(state));
        if (next === state) return;
        soundEngine.playCardFlip();
        set(pushSnapshot(state, next));
      },

      seeCardsForPlayer: (playerId) => {
        const state = get();
        const idx = state.players.findIndex((p) => p.id === playerId);
        if (idx === -1) return;
        const next = seeCardsForPlayerState(extractSnapshot(state), idx);
        if (next === state) return;
        soundEngine.playCardFlip();
        set(pushSnapshot(state, next));
      },

      placeBet: (mode) => {
        const state = get();
        const next = placeBetState(extractSnapshot(state), mode);
        soundEngine.playChipClink();
        set(pushSnapshot(state, next));
      },

      packPlayer: () => {
        const state = get();
        const next = packPlayerState(extractSnapshot(state));
        if (next.phase === 'ROUND_OVER') {
          soundEngine.playWinChime();
        } else {
          soundEngine.playPack();
        }
        set(pushSnapshot(state, next));
      },

      requestSideShow: () => {
        const state = get();
        const next = requestSideShowState(extractSnapshot(state));
        soundEngine.playChipClink();
        set(pushSnapshot(state, next));
      },

      respondSideShow: (decision) => {
        const state = get();
        const next = respondSideShowState(extractSnapshot(state), decision);
        soundEngine.playCardFlip();
        set(pushSnapshot(state, next));
      },

      resolveSideShowLoser: (loserIndex) => {
        const state = get();
        const next = resolveSideShowLoserState(extractSnapshot(state), loserIndex);
        soundEngine.playPack();
        set(pushSnapshot(state, next));
      },

      requestShow: () => {
        const state = get();
        const next = requestShowState(extractSnapshot(state));
        soundEngine.playChipClink();
        set(pushSnapshot(state, next));
      },

      resolveShowdown: (winnerIndices) => {
        const state = get();
        const next = resolveShowdownState(extractSnapshot(state), winnerIndices);
        soundEngine.playWinChime();
        set(pushSnapshot(state, next));
      },

      rebuyPlayer: (playerId, amount) => {
        const state = get();
        if (amount <= 0) return;
        const updatedPlayers = state.players.map((p) =>
          p.id === playerId
            ? {
                ...p,
                balance: p.balance + amount,
                totalRebuys: p.totalRebuys + amount,
                isAllIn: false,
              }
            : p
        );
        soundEngine.playChipClink();
        set(
          pushSnapshot(state, {
            ...extractSnapshot(state),
            players: updatedPlayers,
          })
        );
      },

      addPlayerMidGame: (name) => {
        const state = get();
        const trimmed = name.trim();
        if (!trimmed || state.players.length >= 10) return;

        const newPlayer: Player = {
          id: `player-${state.players.length}-${Date.now()}`,
          name: trimmed,
          avatarColor: AVATAR_COLORS[state.players.length % AVATAR_COLORS.length],
          balance: state.config.startingBalance,
          initialBuyIn: state.config.startingBalance,
          totalRebuys: 0,
          status: state.phase === 'PLAYING' ? 'PACKED' : 'BLIND',
          roundContribution: 0,
          handsWon: 0,
          blindWins: 0,
          packsCount: 0,
        };

        set(
          pushSnapshot(state, {
            ...extractSnapshot(state),
            players: [...state.players, newPlayer],
          })
        );
      },

      removePlayerMidGame: (playerId) => {
        const state = get();
        if (state.players.length <= 2) return;
        const filtered = state.players.filter((p) => p.id !== playerId);
        const safeDealer = state.dealerIndex % filtered.length;
        const safeActive = state.activePlayerIndex % filtered.length;

        set(
          pushSnapshot(state, {
            ...extractSnapshot(state),
            players: filtered,
            dealerIndex: safeDealer,
            activePlayerIndex: safeActive,
          })
        );
      },

      undoLastAction: () => {
        const state = get();
        if (state.historyStack.length === 0) return;
        const previous = state.historyStack[state.historyStack.length - 1];
        const remainingHistory = state.historyStack.slice(0, -1);
        soundEngine.playCardFlip();
        set({
          ...previous,
          historyStack: remainingHistory,
        });
      },
    }),
    {
      name: 'pattibank-game-storage',
      onRehydrateStorage: () => (state) => {
        if (state) {
          soundEngine.setMuted(state.muted);
        }
      },
    }
  )
);
