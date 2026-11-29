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
      <div className="px-3 pb-3 pt-2.5 bg-[#090A0D]/95 border-t border-white/[0.07] shrink-0">
        {lastRoundWinner && (
          <div className="mb-2.5 rounded-xl felt-surface px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4 text-[#E8C75A]" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[#8A8F9E] font-semibold">
                  Round {roundNumber} Winner
                </p>
                <p className="text-sm font-bold text-[#F4F4F5] truncate">
                  {lastRoundWinner.winnerNames.join(' & ')}
                </p>
              </div>
            </div>
            <span className="font-mono tabular-nums font-extrabold text-base text-[#E8C75A] shrink-0">
              +{formatINR(lastRoundWinner.potWon)}
            </span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={onEndSession}
            className="col-span-1 py-3.5 px-3 rounded-xl btn-slate text-xs sm:text-sm font-semibold text-[#8A8F9E] hover:text-[#F4F4F5] transition"
          >
            End Game
          </button>
          <button
            type="button"
            onClick={onDealNextRound}
            className="col-span-2 py-3.5 px-4 rounded-xl btn-gold font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition"
          >
            Deal Round {roundNumber + 1}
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
    <div className="px-3 pb-3 pt-2.5 bg-[#0C0E13]/95 border-t border-white/[0.07] shrink-0 space-y-2">
      {/* Turn Indicator */}
      <div className="flex items-center justify-between text-xs px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-white/25"
            style={{ backgroundColor: activePlayer.avatarColor }}
          />
          <span className="font-bold text-[#F4F4F5] truncate">
            {activePlayer.name}&apos;s Turn
          </span>
          <span className="text-[#8A8F9E]">
            • {isBlind ? 'Blind (1×)' : 'Seen (2×)'}
          </span>
        </div>

        {lowBalance && config.allowRebuys && (
          <button
            type="button"
            onClick={onOpenRebuy}
            className="inline-flex items-center gap-1 text-[#E8C75A] font-semibold hover:underline"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Rebuy ₹
          </button>
        )}
      </div>

      {/* Tactile Action Buttons */}
      <div className="grid grid-cols-2 gap-2">
        {isBlind && (
          <button
            type="button"
            onClick={onSeeCards}
            className="col-span-2 py-2.5 px-3 rounded-xl btn-slate text-[#7DD3FC] font-bold text-sm flex items-center justify-center gap-2 transition"
          >
            <Eye className="w-4 h-4" />
            See Cards
          </button>
        )}

        <button
          type="button"
          onClick={onChaal}
          className="py-3 px-3 rounded-xl btn-emerald font-extrabold text-sm sm:text-base flex flex-col items-center justify-center leading-tight transition"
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
          className="py-3 px-3 rounded-xl btn-slate text-[#F4F4F5] font-bold text-sm sm:text-base flex flex-col items-center justify-center leading-tight transition disabled:opacity-35 disabled:pointer-events-none"
        >
          <span>{isDoubleAllIn ? '2× All-In' : '2× Bet'}</span>
          <span className="font-mono tabular-nums text-xs text-[#8A8F9E]">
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
            className="py-2.5 px-3 rounded-xl btn-slate text-[#7DD3FC] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition"
          >
            <Handshake className="w-4 h-4 shrink-0" />
            <span>Side Show ({formatINR(Math.min(activePlayer.balance, sideShowCost))})</span>
          </button>
        )}

        {showEligible && (
          <button
            type="button"
            onClick={onShow}
            className="py-2.5 px-3 rounded-xl btn-gold font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition"
          >
            <Trophy className="w-4 h-4 shrink-0" />
            <span>Show ({formatINR(Math.min(activePlayer.balance, showCost))})</span>
          </button>
        )}

        <button
          type="button"
          onClick={onPack}
          className={`py-2.5 px-3 rounded-xl btn-crimson font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition ${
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
