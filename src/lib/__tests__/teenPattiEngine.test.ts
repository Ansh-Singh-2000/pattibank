import { describe, expect, it } from 'vitest';
import {
  calculateStandardTableConfig,
  canRequestShow,
  canRequestSideShow,
  getStakeOptions,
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
import type { GameSnapshot, Player, TableConfig } from '@/types/game';

const defaultConfig: TableConfig = {
  startingBalance: 1000,
  bootAmount: 10,
  chaalLimit: 1280,
  potLimit: 10240,
  allowSideShow: true,
  allowRebuys: true,
};

function makePlayers(count = 3): Player[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `p-${i + 1}`,
    name: `Player ${i + 1}`,
    avatarColor: '#10B981',
    balance: 1000,
    initialBuyIn: 1000,
    totalRebuys: 0,
    status: 'BLIND',
    roundContribution: 0,
    handsWon: 0,
    blindWins: 0,
    packsCount: 0,
  }));
}

function makeInitialSnapshot(count = 3, config = defaultConfig): GameSnapshot {
  const base: GameSnapshot = {
    config,
    players: makePlayers(count),
    roundNumber: 0,
    dealerIndex: 0,
    activePlayerIndex: 0,
    currentBlindStake: config.bootAmount,
    pot: 0,
    roundLogs: [],
    phase: 'LOBBY',
    pendingSideShow: null,
    pendingShowdown: null,
    lastRoundWinner: null,
  };
  return startRoundState(base, true);
}

describe('teenPattiEngine', () => {
  it('deducts bootAmount from all players at round start and sets clockwise active player', () => {
    const state = makeInitialSnapshot(3);
    expect(state.roundNumber).toBe(1);
    expect(state.dealerIndex).toBe(0);
    expect(state.activePlayerIndex).toBe(1);
    expect(state.pot).toBe(30);
    expect(state.currentBlindStake).toBe(10);
    state.players.forEach((p) => {
      expect(p.balance).toBe(990);
      expect(p.roundContribution).toBe(10);
      expect(p.status).toBe('BLIND');
    });
  });

  it('follows the exact blueprint walkthrough for Blind vs Seen Chaal & Double', () => {
    // 3 players: P0 (dealer), P1 (A), P2 (B), P3 (C) -> use 3 players: P1, P2, P0
    let state = makeInitialSnapshot(3);
    // Active is P1 (index 1, BLIND). P1 plays Blind Chaal -> pays 10
    state = placeBetState(state, 'CHAAL');
    expect(state.players[1].balance).toBe(980);
    expect(state.currentBlindStake).toBe(10);
    expect(state.pot).toBe(40);
    expect(state.activePlayerIndex).toBe(2);

    // P2 (index 2) sees cards and plays Seen Chaal -> pays 20
    state = seeCardsState(state);
    expect(state.players[2].status).toBe('SEEN');
    state = placeBetState(state, 'CHAAL');
    expect(state.players[2].balance).toBe(970);
    expect(state.currentBlindStake).toBe(10);
    expect(state.pot).toBe(60);
    expect(state.activePlayerIndex).toBe(0);

    // P0 (index 0) stays BLIND and doubles -> pays 20, currentBlindStake -> 20
    state = placeBetState(state, 'DOUBLE');
    expect(state.players[0].balance).toBe(970);
    expect(state.currentBlindStake).toBe(20);
    expect(state.pot).toBe(80);
    expect(state.activePlayerIndex).toBe(1);

    // P1 (index 1) sees cards and plays Seen Chaal -> pays 40 (2 * 20)
    state = seeCardsState(state);
    state = placeBetState(state, 'CHAAL');
    expect(state.players[1].balance).toBe(940);
    expect(state.pot).toBe(120);
  });

  it('caps currentBlindStake at chaalLimit / 2', () => {
    const opts = getStakeOptions('SEEN', 640, 1280);
    expect(opts.canDouble).toBe(false);
    expect(opts.chaalCost).toBe(1280);
    expect(opts.nextBlindStakeOnDouble).toBe(640);
  });

  it('skips PACKED players clockwise and awards pot to last player standing', () => {
    let state = makeInitialSnapshot(3);
    // P1 packs
    state = packPlayerState(state);
    expect(state.players[1].status).toBe('PACKED');
    expect(state.activePlayerIndex).toBe(2);

    // P2 bets, should skip P1 and go to P0
    state = placeBetState(state, 'CHAAL');
    expect(state.activePlayerIndex).toBe(0);

    // P0 packs -> P2 is last standing and wins pot (30 + 10 = 40)
    state = packPlayerState(state);
    expect(state.phase).toBe('ROUND_OVER');
    expect(state.pot).toBe(0);
    expect(state.players[2].balance).toBe(1020);
    expect(state.lastRoundWinner?.winType).toBe('LAST_STANDING');
    expect(state.lastRoundWinner?.winnerNames).toEqual(['Player 3']);
  });

  it('enforces Side Show eligibility and handles Accept / Refuse', () => {
    let state = makeInitialSnapshot(3);
    // P1 sees cards, P2 is still BLIND -> P1 cannot side show because P0 is BLIND
    state = seeCardsState(state);
    expect(canRequestSideShow(state.players, state.activePlayerIndex, state.config).eligible).toBe(false);

    // P1 bets, P2 sees cards -> P2's previous active player is P1 (SEEN) and 3 active players remain!
    state = placeBetState(state, 'CHAAL');
    state = seeCardsState(state);
    const check = canRequestSideShow(state.players, state.activePlayerIndex, state.config);
    expect(check.eligible).toBe(true);
    expect(check.targetIndex).toBe(1);

    // Request Side Show -> P2 pays 20, enters SIDE_SHOW
    state = requestSideShowState(state);
    expect(state.phase).toBe('SIDE_SHOW');
    expect(state.players[2].balance).toBe(970);
    expect(state.pendingSideShow?.phase).toBe('CONFIRM');

    // Accept -> COMPARE -> P1 loses -> P1 packed, turn advances from P2 to P0
    state = respondSideShowState(state, 'ACCEPT');
    expect(state.pendingSideShow?.phase).toBe('COMPARE');
    state = resolveSideShowLoserState(state, 1);
    expect(state.phase).toBe('PLAYING');
    expect(state.players[1].status).toBe('PACKED');
    expect(state.activePlayerIndex).toBe(0);
  });

  it('handles 2-player Showdown and Split Pot', () => {
    let state = makeInitialSnapshot(2);
    expect(canRequestShow(state.players)).toBe(true);
    // P1 (BLIND) requests Show -> pays 10
    state = requestShowState(state);
    expect(state.phase).toBe('SHOWDOWN');
    expect(state.pot).toBe(30);
    expect(state.players[1].balance).toBe(980);

    // Split pot between P0 and P1
    state = resolveShowdownState(state, [0, 1]);
    expect(state.phase).toBe('ROUND_OVER');
    expect(state.pot).toBe(0);
    expect(state.players[0].balance).toBe(1005);
    expect(state.players[1].balance).toBe(995);
    expect(state.lastRoundWinner?.winnerNames).toEqual(['Player 1', 'Player 2']);
  });

  it('triggers AUTO_SHOW when pot reaches potLimit', () => {
    const smallLimitConfig: TableConfig = {
      ...defaultConfig,
      potLimit: 40,
    };
    let state = makeInitialSnapshot(3, smallLimitConfig);
    expect(state.pot).toBe(30);
    // P1 plays Blind Chaal (10) -> pot hits 40 -> AUTO_SHOW
    state = placeBetState(state, 'CHAAL');
    expect(state.phase).toBe('SHOWDOWN');
    expect(state.pendingShowdown?.type).toBe('AUTO_SHOW');
    expect(state.pendingShowdown?.finalistIndices).toEqual([0, 1, 2]);
  });

  it('allows any non-active BLIND player to see their cards at any time', () => {
    let state = makeInitialSnapshot(3);
    // Active is index 1, but index 2 decides to look at their cards
    state = seeCardsForPlayerState(state, 2);
    expect(state.players[2].status).toBe('SEEN');
    expect(state.players[1].status).toBe('BLIND');
  });

  it('auto-calculates realistic table ratios from any single rule field', () => {
    const fromBalance = calculateStandardTableConfig('startingBalance', 5000, defaultConfig, 3);
    expect(fromBalance.bootAmount).toBe(50);
    expect(fromBalance.chaalLimit).toBe(2500);
    expect(fromBalance.potLimit).toBe(11250);

    const fromBoot = calculateStandardTableConfig('bootAmount', 20, defaultConfig, 3);
    expect(fromBoot.startingBalance).toBe(2000);
    expect(fromBoot.chaalLimit).toBe(1000);
    expect(fromBoot.potLimit).toBe(4500);

    const fromChaal = calculateStandardTableConfig('chaalLimit', 500, defaultConfig, 3);
    expect(fromChaal.startingBalance).toBe(1000);
    expect(fromChaal.bootAmount).toBe(10);
    expect(fromChaal.potLimit).toBe(2250);

    const fromPot = calculateStandardTableConfig('potLimit', 2250, defaultConfig, 3);
    expect(fromPot.startingBalance).toBe(1000);
    expect(fromPot.bootAmount).toBe(10);
    expect(fromPot.chaalLimit).toBe(500);
  });

  it('skips 0-balance All-In players and triggers AUTO_SHOW when no opponents have chips left', () => {
    let state = makeInitialSnapshot(3);
    // P1 and P2 go to 0 balance (All-In), P0 still has 830
    state = {
      ...state,
      currentBlindStake: 160,
      players: [
        { ...state.players[0], balance: 830, status: 'SEEN' },
        { ...state.players[1], balance: 0, status: 'SEEN', isAllIn: true },
        { ...state.players[2], balance: 0, status: 'SEEN', isAllIn: true },
      ],
      activePlayerIndex: 0,
    };

    // P0 calls Chaal -> since P1 and P2 have 0 balance, AUTO_SHOW triggers immediately!
    state = placeBetState(state, 'CHAAL');
    expect(state.phase).toBe('SHOWDOWN');
    expect(state.pendingShowdown?.type).toBe('AUTO_SHOW');
    expect(state.pendingShowdown?.finalistIndices).toEqual([0, 1, 2]);
  });

  it('blocks a 0-balance player from betting directly', () => {
    let state = makeInitialSnapshot(3);
    state = {
      ...state,
      players: [
        state.players[0],
        { ...state.players[1], balance: 0, isAllIn: true },
        state.players[2],
      ],
      activePlayerIndex: 1,
    };
    const next = placeBetState(state, 'CHAAL');
    expect(next).toBe(state);
  });
});
