import type {
  GameSnapshot,
  Player,
  RoundLog,
  TableConfig,
} from '@/types/game';

/**
 * Auto-calculates realistic Teen Patti table rules when any single rule field changes:
 * - bootAmount = 1% of startingBalance (startingBalance = 100 * bootAmount)
 * - chaalLimit = min(128 * bootAmount, max(8 * bootAmount, 50% of startingBalance))
 * - potLimit = min(1024 * bootAmount, max(16 * bootAmount, 75% of total table chips))
 */
export function calculateStandardTableConfig(
  changedField: 'startingBalance' | 'bootAmount' | 'chaalLimit' | 'potLimit',
  rawValue: number,
  current: TableConfig,
  playerCount = 3
): TableConfig {
  const val = Math.max(1, Math.round(rawValue));
  const seats = Math.max(2, playerCount);
  let bootAmount = current.bootAmount;
  let startingBalance = current.startingBalance;
  let chaalLimit = current.chaalLimit;
  let potLimit = current.potLimit;

  if (changedField === 'startingBalance') {
    startingBalance = Math.max(10, val);
    bootAmount = Math.max(1, Math.round(startingBalance * 0.01));
    chaalLimit = Math.min(
      bootAmount * 128,
      Math.max(bootAmount * 8, Math.round(startingBalance * 0.5))
    );
    potLimit = Math.min(
      bootAmount * 1024,
      Math.max(bootAmount * 16, Math.round(startingBalance * seats * 0.75))
    );
  } else if (changedField === 'bootAmount') {
    bootAmount = val;
    startingBalance = bootAmount * 100;
    chaalLimit = Math.min(
      bootAmount * 128,
      Math.max(bootAmount * 8, Math.round(startingBalance * 0.5))
    );
    potLimit = Math.min(
      bootAmount * 1024,
      Math.max(bootAmount * 16, Math.round(startingBalance * seats * 0.75))
    );
  } else if (changedField === 'chaalLimit') {
    chaalLimit = Math.max(8, val);
    startingBalance = Math.max(10, chaalLimit * 2);
    bootAmount = Math.max(1, Math.round(startingBalance * 0.01));
    potLimit = Math.min(
      bootAmount * 1024,
      Math.max(bootAmount * 16, Math.round(startingBalance * seats * 0.75))
    );
  } else if (changedField === 'potLimit') {
    potLimit = Math.max(16, val);
    startingBalance = Math.max(10, Math.round(potLimit / (seats * 0.75)));
    bootAmount = Math.max(1, Math.round(startingBalance * 0.01));
    chaalLimit = Math.min(
      bootAmount * 128,
      Math.max(bootAmount * 8, Math.round(startingBalance * 0.5))
    );
  }

  return {
    ...current,
    startingBalance,
    bootAmount,
    chaalLimit,
    potLimit,
  };
}

/**
 * Returns indices of all players who have not packed in the current round.
 */
export function getActivePlayerIndices(players: Player[]): number[] {
  return players.reduce<number[]>((acc, p, idx) => {
    if (p.status !== 'PACKED') acc.push(idx);
    return acc;
  }, []);
}

/**
 * Returns indices of all non-packed players who still have chips (balance > 0).
 */
export function getBettablePlayerIndices(players: Player[]): number[] {
  return players.reduce<number[]>((acc, p, idx) => {
    if (p.status !== 'PACKED' && p.balance > 0) acc.push(idx);
    return acc;
  }, []);
}

/**
 * Finds the next non-packed player with balance > 0 clockwise from `fromIndex`.
 */
export function getNextActivePlayerIndex(
  players: Player[],
  fromIndex: number
): number {
  const total = players.length;
  if (total === 0) return 0;

  for (let offset = 1; offset <= total; offset++) {
    const idx = (fromIndex + offset) % total;
    if (players[idx].status !== 'PACKED' && players[idx].balance > 0) {
      return idx;
    }
  }
  return fromIndex;
}

/**
 * Finds the immediately preceding non-packed player (counter-clockwise from `fromIndex`).
 */
export function getPreviousActivePlayerIndex(
  players: Player[],
  fromIndex: number
): number {
  const total = players.length;
  if (total === 0) return 0;

  for (let offset = 1; offset <= total; offset++) {
    const idx = (fromIndex - offset + total) % total;
    if (players[idx].status !== 'PACKED') {
      return idx;
    }
  }
  return fromIndex;
}

/**
 * Computes the exact Chaal (1x), Double (2x), and Show costs for a player
 * given their status, the currentBlindStake, and table chaalLimit.
 */
export function getStakeOptions(
  playerStatus: Player['status'],
  currentBlindStake: number,
  chaalLimit: number
) {
  const maxBlindUnit = Math.max(1, Math.floor(chaalLimit / 2));
  const isSeen = playerStatus === 'SEEN';

  const chaalCost = isSeen
    ? Math.min(2 * currentBlindStake, chaalLimit)
    : Math.min(currentBlindStake, maxBlindUnit);

  const canDouble = currentBlindStake < maxBlindUnit;
  const nextBlindStakeOnDouble = Math.min(currentBlindStake * 2, maxBlindUnit);

  const doubleCost = isSeen
    ? Math.min(4 * currentBlindStake, chaalLimit)
    : Math.min(2 * currentBlindStake, chaalLimit);

  const showCost = chaalCost;
  const sideShowCost = Math.min(2 * currentBlindStake, chaalLimit);

  return {
    chaalCost,
    doubleCost,
    canDouble,
    nextBlindStakeOnDouble,
    showCost,
    sideShowCost,
    maxBlindUnit,
  };
}

/**
 * Checks whether the active player is eligible to request a Side Show.
 * Rules:
 * 1. Side Show must be enabled in config
 * 2. Active player must be SEEN
 * 3. At least 3 active (non-packed) players remain
 * 4. Immediately preceding active player must also be SEEN
 */
export function canRequestSideShow(
  players: Player[],
  activePlayerIndex: number,
  config: TableConfig
): { eligible: boolean; targetIndex: number | null } {
  if (!config.allowSideShow) return { eligible: false, targetIndex: null };

  const activeIndices = getActivePlayerIndices(players);
  if (activeIndices.length < 3) return { eligible: false, targetIndex: null };

  const activePlayer = players[activePlayerIndex];
  if (!activePlayer || activePlayer.status !== 'SEEN') {
    return { eligible: false, targetIndex: null };
  }

  const prevIndex = getPreviousActivePlayerIndex(players, activePlayerIndex);
  if (prevIndex === activePlayerIndex) {
    return { eligible: false, targetIndex: null };
  }

  const prevPlayer = players[prevIndex];
  if (!prevPlayer || prevPlayer.status !== 'SEEN') {
    return { eligible: false, targetIndex: null };
  }

  return { eligible: true, targetIndex: prevIndex };
}

/**
 * Checks whether the active player is eligible to request a Show (Final Showdown).
 * Available only when exactly 2 active players remain.
 */
export function canRequestShow(players: Player[]): boolean {
  return getActivePlayerIndices(players).length === 2;
}

/**
 * Starts a new round: resets player statuses, deducts bootAmount from each
 * player with balance > 0 (or marks 0-balance players PACKED), sets initial pot
 * and currentBlindStake, and sets activePlayerIndex clockwise from dealer.
 */
export function startRoundState(
  prevState: GameSnapshot,
  isFirstRound = false
): GameSnapshot {
  const { config, players, roundLogs } = prevState;
  const dealerIndex = isFirstRound
    ? 0
    : (prevState.dealerIndex + 1) % players.length;

  let initialPot = 0;
  const updatedPlayers: Player[] = players.map((p) => {
    if (p.balance <= 0) {
      return {
        ...p,
        status: 'PACKED',
        roundContribution: 0,
        isAllIn: false,
      };
    }

    const ante = Math.min(p.balance, config.bootAmount);
    initialPot += ante;
    const newBalance = p.balance - ante;

    return {
      ...p,
      balance: newBalance,
      status: 'BLIND',
      roundContribution: ante,
      isAllIn: newBalance === 0,
    };
  });

  const activeIndices = getActivePlayerIndices(updatedPlayers);
  const firstActive = getNextActivePlayerIndex(updatedPlayers, dealerIndex);

  // Edge case: if fewer than 2 players have chips, end or handle gracefully
  if (activeIndices.length === 1) {
    const winnerIdx = activeIndices[0];
    const winner = updatedPlayers[winnerIdx];
    updatedPlayers[winnerIdx] = {
      ...winner,
      balance: winner.balance + initialPot,
      handsWon: winner.handsWon + 1,
      blindWins: winner.blindWins + 1,
    };

    const log: RoundLog = {
      id: `round-${prevState.roundNumber + 1}-${Date.now()}`,
      roundNumber: isFirstRound ? 1 : prevState.roundNumber + 1,
      winnerNames: [winner.name],
      potWon: initialPot,
      winType: 'LAST_STANDING',
      timestamp: Date.now(),
    };

    return {
      ...prevState,
      players: updatedPlayers,
      roundNumber: log.roundNumber,
      dealerIndex,
      activePlayerIndex: firstActive,
      currentBlindStake: config.bootAmount,
      pot: 0,
      roundLogs: [...roundLogs, log],
      phase: 'ROUND_OVER',
      pendingSideShow: null,
      pendingShowdown: null,
      lastRoundWinner: {
        winnerNames: [winner.name],
        potWon: initialPot,
        winType: 'LAST_STANDING',
      },
    };
  }

  return {
    ...prevState,
    players: updatedPlayers,
    roundNumber: isFirstRound ? 1 : prevState.roundNumber + 1,
    dealerIndex,
    activePlayerIndex: firstActive,
    currentBlindStake: config.bootAmount,
    pot: initialPot,
    phase: initialPot >= config.potLimit ? 'SHOWDOWN' : 'PLAYING',
    pendingSideShow: null,
    pendingShowdown:
      initialPot >= config.potLimit
        ? { type: 'AUTO_SHOW', finalistIndices: activeIndices }
        : null,
    lastRoundWinner: null,
  };
}

/**
 * Transitions any BLIND (non-packed) player from BLIND -> SEEN.
 */
export function seeCardsForPlayerState(
  state: GameSnapshot,
  playerIndex: number
): GameSnapshot {
  if (state.phase !== 'PLAYING') return state;
  const player = state.players[playerIndex];
  if (!player || player.status !== 'BLIND') return state;

  const updatedPlayers = state.players.map((p, idx) =>
    idx === playerIndex ? { ...p, status: 'SEEN' as const } : p
  );

  return {
    ...state,
    players: updatedPlayers,
  };
}

/**
 * Transitions the active player from BLIND -> SEEN.
 */
export function seeCardsState(state: GameSnapshot): GameSnapshot {
  return seeCardsForPlayerState(state, state.activePlayerIndex);
}

/**
 * Places a Chaal (1x) or Double (2x) bet for the active player.
 * Supports All-In if player's balance is less than the required stake.
 * Checks Pot Limit for Auto-Show.
 */
export function placeBetState(
  state: GameSnapshot,
  mode: 'CHAAL' | 'DOUBLE'
): GameSnapshot {
  if (state.phase !== 'PLAYING') return state;

  const idx = state.activePlayerIndex;
  const player = state.players[idx];
  if (!player || player.status === 'PACKED' || player.balance <= 0) return state;

  const { chaalCost, doubleCost, canDouble, nextBlindStakeOnDouble } =
    getStakeOptions(player.status, state.currentBlindStake, state.config.chaalLimit);

  const bettableBefore = getBettablePlayerIndices(state.players);
  const useDouble = mode === 'DOUBLE' && canDouble && bettableBefore.length > 1;
  const requiredAmount = useDouble ? doubleCost : chaalCost;
  const actualPaid = Math.min(player.balance, requiredAmount);
  const isAllIn = player.balance <= requiredAmount;

  const newBlindStake = useDouble
    ? nextBlindStakeOnDouble
    : state.currentBlindStake;
  const newPot = state.pot + actualPaid;

  const updatedPlayers = state.players.map((p, i) =>
    i === idx
      ? {
          ...p,
          balance: p.balance - actualPaid,
          roundContribution: p.roundContribution + actualPaid,
          isAllIn: p.isAllIn || isAllIn,
        }
      : p
  );

  const bettableAfter = getBettablePlayerIndices(updatedPlayers);
  const noMoreOpponentsWithChips =
    bettableAfter.length === 0 ||
    (bettableAfter.length === 1 && bettableAfter[0] === idx);

  if (newPot >= state.config.potLimit || noMoreOpponentsWithChips) {
    const finalists = getActivePlayerIndices(updatedPlayers);
    return {
      ...state,
      players: updatedPlayers,
      currentBlindStake: newBlindStake,
      pot: newPot,
      phase: 'SHOWDOWN',
      pendingShowdown: {
        type: 'AUTO_SHOW',
        finalistIndices: finalists,
      },
    };
  }

  const nextIdx = getNextActivePlayerIndex(updatedPlayers, idx);

  return {
    ...state,
    players: updatedPlayers,
    currentBlindStake: newBlindStake,
    pot: newPot,
    activePlayerIndex: nextIdx,
  };
}

/**
 * Packs (folds) the active player. If only 1 active player remains,
 * awards the pot immediately and marks phase as ROUND_OVER.
 */
export function packPlayerState(state: GameSnapshot): GameSnapshot {
  if (state.phase !== 'PLAYING') return state;

  const idx = state.activePlayerIndex;
  const player = state.players[idx];
  if (!player || player.status === 'PACKED') return state;

  const updatedPlayers = state.players.map((p, i) =>
    i === idx
      ? {
          ...p,
          status: 'PACKED' as const,
          packsCount: p.packsCount + 1,
        }
      : p
  );

  const remainingIndices = getActivePlayerIndices(updatedPlayers);

  if (remainingIndices.length === 1) {
    const winnerIdx = remainingIndices[0];
    const winner = updatedPlayers[winnerIdx];
    const isBlindWin = winner.status === 'BLIND';

    updatedPlayers[winnerIdx] = {
      ...winner,
      balance: winner.balance + state.pot,
      handsWon: winner.handsWon + 1,
      blindWins: winner.blindWins + (isBlindWin ? 1 : 0),
    };

    const log: RoundLog = {
      id: `round-${state.roundNumber}-${Date.now()}`,
      roundNumber: state.roundNumber,
      winnerNames: [winner.name],
      potWon: state.pot,
      winType: 'LAST_STANDING',
      timestamp: Date.now(),
    };

    return {
      ...state,
      players: updatedPlayers,
      pot: 0,
      roundLogs: [...state.roundLogs, log],
      phase: 'ROUND_OVER',
      pendingSideShow: null,
      pendingShowdown: null,
      lastRoundWinner: {
        winnerNames: [winner.name],
        potWon: state.pot,
        winType: 'LAST_STANDING',
      },
    };
  }

  const bettableAfter = getBettablePlayerIndices(updatedPlayers);
  if (bettableAfter.length === 0) {
    return {
      ...state,
      players: updatedPlayers,
      phase: 'SHOWDOWN',
      pendingShowdown: {
        type: 'AUTO_SHOW',
        finalistIndices: remainingIndices,
      },
    };
  }

  const nextIdx = getNextActivePlayerIndex(updatedPlayers, idx);

  return {
    ...state,
    players: updatedPlayers,
    activePlayerIndex: nextIdx,
  };
}

/**
 * Initiates a Side Show request: deducts 2 * currentBlindStake from active player
 * and enters SIDE_SHOW phase.
 */
export function requestSideShowState(state: GameSnapshot): GameSnapshot {
  if (state.phase !== 'PLAYING') return state;

  const { eligible, targetIndex } = canRequestSideShow(
    state.players,
    state.activePlayerIndex,
    state.config
  );
  if (!eligible || targetIndex === null) return state;

  const idx = state.activePlayerIndex;
  const player = state.players[idx];
  const { sideShowCost } = getStakeOptions(
    player.status,
    state.currentBlindStake,
    state.config.chaalLimit
  );

  const actualPaid = Math.min(player.balance, sideShowCost);
  const newPot = state.pot + actualPaid;

  const updatedPlayers = state.players.map((p, i) =>
    i === idx
      ? {
          ...p,
          balance: p.balance - actualPaid,
          roundContribution: p.roundContribution + actualPaid,
          isAllIn: p.isAllIn || player.balance <= sideShowCost,
        }
      : p
  );

  if (newPot >= state.config.potLimit) {
    const finalists = getActivePlayerIndices(updatedPlayers);
    return {
      ...state,
      players: updatedPlayers,
      pot: newPot,
      phase: 'SHOWDOWN',
      pendingShowdown: {
        type: 'AUTO_SHOW',
        finalistIndices: finalists,
      },
    };
  }

  return {
    ...state,
    players: updatedPlayers,
    pot: newPot,
    phase: 'SIDE_SHOW',
    pendingSideShow: {
      requesterIndex: idx,
      targetIndex,
      cost: actualPaid,
      phase: 'CONFIRM',
    },
  };
}

/**
 * Resolves a Side Show request:
 * - 'REFUSE': No cards compared, turn advances clockwise from requester.
 * - 'ACCEPT': Moves to COMPARE phase so players pick the loser.
 */
export function respondSideShowState(
  state: GameSnapshot,
  decision: 'ACCEPT' | 'REFUSE'
): GameSnapshot {
  if (state.phase !== 'SIDE_SHOW' || !state.pendingSideShow) return state;

  if (decision === 'REFUSE') {
    const nextIdx = getNextActivePlayerIndex(
      state.players,
      state.pendingSideShow.requesterIndex
    );
    return {
      ...state,
      phase: 'PLAYING',
      pendingSideShow: null,
      activePlayerIndex: nextIdx,
    };
  }

  return {
    ...state,
    pendingSideShow: {
      ...state.pendingSideShow,
      phase: 'COMPARE',
    },
  };
}

/**
 * Completes a Side Show comparison by packing the losing player and
 * advancing turn clockwise from the original requester.
 */
export function resolveSideShowLoserState(
  state: GameSnapshot,
  loserIndex: number
): GameSnapshot {
  if (state.phase !== 'SIDE_SHOW' || !state.pendingSideShow) return state;

  const updatedPlayers = state.players.map((p, i) =>
    i === loserIndex ? { ...p, status: 'PACKED' as const } : p
  );

  const nextIdx = getNextActivePlayerIndex(
    updatedPlayers,
    state.pendingSideShow.requesterIndex
  );

  return {
    ...state,
    players: updatedPlayers,
    phase: 'PLAYING',
    pendingSideShow: null,
    activePlayerIndex: nextIdx,
  };
}

/**
 * Requests a Final Showdown (Show) when 2 active players remain.
 * Deducts Show cost (1x if BLIND, 2x if SEEN) and opens SHOWDOWN modal.
 */
export function requestShowState(state: GameSnapshot): GameSnapshot {
  if (state.phase !== 'PLAYING' || !canRequestShow(state.players)) return state;

  const idx = state.activePlayerIndex;
  const player = state.players[idx];
  const { showCost } = getStakeOptions(
    player.status,
    state.currentBlindStake,
    state.config.chaalLimit
  );

  const actualPaid = Math.min(player.balance, showCost);
  const newPot = state.pot + actualPaid;

  const updatedPlayers = state.players.map((p, i) =>
    i === idx
      ? {
          ...p,
          balance: p.balance - actualPaid,
          roundContribution: p.roundContribution + actualPaid,
          isAllIn: p.isAllIn || player.balance <= showCost,
        }
      : p
  );

  const finalists = getActivePlayerIndices(updatedPlayers);

  return {
    ...state,
    players: updatedPlayers,
    pot: newPot,
    phase: 'SHOWDOWN',
    pendingShowdown: {
      type: newPot >= state.config.potLimit ? 'AUTO_SHOW' : 'SHOWDOWN',
      finalistIndices: finalists,
      requesterIndex: idx,
    },
  };
}

/**
 * Resolves a Showdown (or Auto-Show) by awarding the pot to one or more
 * winners (supporting Split Pot for exact ties).
 */
export function resolveShowdownState(
  state: GameSnapshot,
  winnerIndices: number[]
): GameSnapshot {
  if (
    state.phase !== 'SHOWDOWN' ||
    !state.pendingShowdown ||
    winnerIndices.length === 0
  ) {
    return state;
  }

  const share = Math.floor(state.pot / winnerIndices.length);
  const remainder = state.pot - share * winnerIndices.length;

  const updatedPlayers = state.players.map((p, i) => {
    const winRank = winnerIndices.indexOf(i);
    if (winRank === -1) return p;

    const bonus = winRank === 0 ? remainder : 0;
    const isBlindWin = p.status === 'BLIND';

    return {
      ...p,
      balance: p.balance + share + bonus,
      handsWon: p.handsWon + 1,
      blindWins: p.blindWins + (isBlindWin ? 1 : 0),
    };
  });

  const winnerNames = winnerIndices.map((i) => state.players[i].name);
  const log: RoundLog = {
    id: `round-${state.roundNumber}-${Date.now()}`,
    roundNumber: state.roundNumber,
    winnerNames,
    potWon: state.pot,
    winType: state.pendingShowdown.type,
    timestamp: Date.now(),
  };

  return {
    ...state,
    players: updatedPlayers,
    pot: 0,
    roundLogs: [...state.roundLogs, log],
    phase: 'ROUND_OVER',
    pendingShowdown: null,
    lastRoundWinner: {
      winnerNames,
      potWon: state.pot,
      winType: state.pendingShowdown.type,
    },
  };
}
