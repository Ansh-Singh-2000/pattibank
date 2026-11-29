'use client';

import { ArrowRight, Eye, Flag, Handshake, PlusCircle, Trophy } from 'lucide-react';
import { getBettablePlayerIndices, getStakeOptions, canRequestSideShow, canRequestShow } from '@/lib/teenPattiEngine';
import { formatINR } from '@/lib/utils';
import type { GamePhase, Player, TableConfig } from '@/types/game';

interface ActionDockProps {
  phase: GamePhase;
  players: Player[];
  activePlayerIndex: number;
  currentBlindStake: number;
  config: TableConfig;
  roundNumber: number;
  lastRoundWinner: {
    winnerNames: string[];
    potWon: number;
    winType: 'LAST_STANDING' | 'SHOWDOWN' | 'AUTO_SHOW';
  } | null;
  onSeeCards: () => void;
  onChaal: () => void;
  onDouble: () => void;
  onPack: () => void;
  onSideShow: () => void;
  onShow: () => void;
  onDealNextRound: () => void;
  onEndSession: () => void;
  onOpenRebuy: () => void;
}

export function ActionDock({
  phase,
  players,
  activePlayerIndex,
  currentBlindStake,
  config,
  roundNumber,
  lastRoundWinner,
  onSeeCards,
  onChaal,
  onDouble,
  onPack,
  onSideShow,
  onShow,
  onDealNextRound,
  onEndSession,
  onOpenRebuy,
}: ActionDockProps) {
  if (phase === 'ROUND_OVER') {
    return (
      <div className="px-3 pb-3 pt-2.5 bg-[#070B12]/95 border-t border-white/10 shrink-0">
        {lastRoundWinner && (
          <div className="mb-2.5 rounded-xl felt-surface border border-[#FBBF24]/45 px-3 py-2 flex items-center justify-between gap-2 shadow-lg">
            <div className="flex items-center gap-2 min-w-0">
              <Trophy className="w-5 h-5 text-[#FBBF24] shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-[#94A3B8]">
                  Round #{roundNumber} Winner
                </p>
                <p className="text-sm font-extrabold text-[#F8FAFC] truncate">
                  {lastRoundWinner.winnerNames.join(' & ')}
                </p>
              </div>
            </div>
            <span className="font-mono tabular-nums font-extrabold text-base text-[#FBBF24] shrink-0">
              +{formatINR(lastRoundWinner.potWon)}
            </span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onEndSession}
            className="col-span-1 py-3.5 px-3 rounded-xl bg-[#131B26] border border-white/10 text-xs sm:text-sm font-semibold text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 active:scale-[0.98] transition"
          >
            End Game
          </button>
          <button
            type="button"
            onClick={onDealNextRound}
            className="col-span-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] text-[#070B12] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(16,185,129,0.4)] hover:brightness-110 active:scale-[0.98] transition"
          >
            Deal Round #{roundNumber + 1}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const activePlayer = players[activePlayerIndex];
  if (!activePlayer) return null;

  const isBlind = activePlayer.status === 'BLIND';
  const { chaalCost, doubleCost, canDouble, showCost, sideShowCost } =
    getStakeOptions(activePlayer.status, currentBlindStake, config.chaalLimit);

  const sideShowCheck = canRequestSideShow(players, activePlayerIndex, config);
  const showEligible = canRequestShow(players);
  const bettableCount = getBettablePlayerIndices(players).length;
  const soleBettable = bettableCount <= 1;

  const isChaalAllIn = activePlayer.balance < chaalCost;
  const isDoubleAllIn = activePlayer.balance < doubleCost;
  const lowBalance = activePlayer.balance === 0;

  return (
    <div className="px-3 pb-3 pt-2 bg-[#070B12]/95 border-t border-white/10 shrink-0 space-y-2">
      {/* Turn Indicator */}
      <div className="flex items-center justify-between text-xs px-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: activePlayer.avatarColor }}
          />
          <span className="font-bold text-[#F8FAFC] truncate">
            {activePlayer.name}&apos;s Turn
          </span>
          <span className="text-[#94A3B8]">
            ({isBlind ? 'Blind 1×' : 'Seen 2×'})
          </span>
        </div>

        {lowBalance && config.allowRebuys && (
          <button
            type="button"
            onClick={onOpenRebuy}
            className="inline-flex items-center gap-1 text-[#10B981] font-semibold hover:underline"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Rebuy ₹
          </button>
        )}
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-2">
        {isBlind && (
          <button
            type="button"
            onClick={onSeeCards}
            className="col-span-2 py-2.5 px-3 rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/45 text-[#38BDF8] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#38BDF8]/25 active:scale-[0.98] transition"
          >
            <Eye className="w-4 h-4" />
            See Cards
          </button>
        )}

        <button
          type="button"
          onClick={onChaal}
          className="py-3.5 px-3 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] text-[#070B12] font-extrabold text-sm sm:text-base flex flex-col items-center justify-center leading-tight shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:brightness-110 active:scale-[0.98] transition"
        >
          <span>{soleBettable ? 'Call & Show' : isChaalAllIn ? 'All-In' : 'Chaal'}</span>
          <span className="font-mono tabular-nums text-xs opacity-90">
            {formatINR(Math.min(activePlayer.balance, chaalCost))}
          </span>
        </button>

        <button
          type="button"
          onClick={onDouble}
          disabled={!canDouble || soleBettable || activePlayer.balance <= chaalCost}
          className="py-3.5 px-3 rounded-xl bg-[#102A20] border border-[#10B981]/50 text-[#10B981] font-extrabold text-sm sm:text-base flex flex-col items-center justify-center leading-tight hover:bg-[#10B981]/20 active:scale-[0.98] transition disabled:opacity-35 disabled:pointer-events-none"
        >
          <span>{isDoubleAllIn ? '2× All-In' : '2× Bet'}</span>
          <span className="font-mono tabular-nums text-xs opacity-90">
            {soleBettable
              ? 'All-In'
              : canDouble
              ? formatINR(Math.min(activePlayer.balance, doubleCost))
              : 'Maxed'}
          </span>
        </button>

        {sideShowCheck.eligible && (
          <button
            type="button"
            onClick={onSideShow}
            className="py-3 px-3 rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/45 text-[#38BDF8] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-[#38BDF8]/25 active:scale-[0.98] transition"
          >
            <Handshake className="w-4 h-4 shrink-0" />
            <span>Side Show ({formatINR(Math.min(activePlayer.balance, sideShowCost))})</span>
          </button>
        )}

        {showEligible && (
          <button
            type="button"
            onClick={onShow}
            className="py-3 px-3 rounded-xl bg-gradient-to-r from-[#FBBF24] to-[#D97706] text-[#070B12] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:brightness-110 active:scale-[0.98] transition"
          >
            <Trophy className="w-4 h-4 shrink-0" />
            <span>Show ({formatINR(Math.min(activePlayer.balance, showCost))})</span>
          </button>
        )}

        <button
          type="button"
          onClick={onPack}
          className={`py-3 px-3 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/40 text-[#F43F5E] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-[#F43F5E]/25 active:scale-[0.98] transition ${
            !sideShowCheck.eligible && !showEligible ? 'col-span-2' : ''
          }`}
        >
          <Flag className="w-4 h-4 shrink-0" />
          <span>Pack</span>
        </button>
      </div>
    </div>
  );
}
