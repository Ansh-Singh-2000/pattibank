'use client';

import { motion } from 'framer-motion';
import { Eye, PlusCircle } from 'lucide-react';
import { cn, formatINR } from '@/lib/utils';
import { getStakeOptions } from '@/lib/teenPattiEngine';
import type { GamePhase, Player } from '@/types/game';

export type CardDensity = 'normal' | 'compact' | 'ultra';

interface PlayerCardProps {
  player: Player;
  isActive: boolean;
  isDealer: boolean;
  phase: GamePhase;
  currentBlindStake: number;
  chaalLimit: number;
  allowRebuys: boolean;
  showInlineActions: boolean;
  density?: CardDensity;
  onSeeCards: (playerId: string) => void;
  onChaal: () => void;
  onDouble: () => void;
  onPack: () => void;
  onQuickRebuy: (playerId: string) => void;
}

export function PlayerCard({
  player,
  isActive,
  isDealer,
  phase,
  currentBlindStake,
  chaalLimit,
  allowRebuys,
  showInlineActions,
  density = 'normal',
  onSeeCards,
  onChaal,
  onDouble,
  onPack,
  onQuickRebuy,
}: PlayerCardProps) {
  const isPacked = player.status === 'PACKED';
  const isBlind = player.status === 'BLIND';
  const isSeen = player.status === 'SEEN';
  const isPlaying = phase === 'PLAYING';

  const { chaalCost, doubleCost, canDouble } = getStakeOptions(
    player.status,
    currentBlindStake,
    chaalLimit
  );

  const isUltra = density === 'ultra';
  const isCompact = density === 'compact';

  return (
    <motion.div
      layout
      className={cn(
        'relative rounded-2xl border transition-all flex flex-col justify-between backdrop-blur-md h-full min-h-0 overflow-hidden',
        isUltra ? 'p-1.5 gap-1' : isCompact ? 'p-2 gap-1.5' : 'p-2.5 sm:p-3 gap-2',
        isActive
          ? 'felt-surface border-[#10B981] active-turn-ring'
          : 'bg-[#131B26]/90 border-white/10 shadow-lg',
        isPacked && 'opacity-45 grayscale-[35%]'
      )}
    >
      {/* Top Row: Avatar, Name, Dealer Badge */}
      <div className="flex items-center justify-between gap-1 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <div
            className={cn(
              'rounded-full flex items-center justify-center font-extrabold text-[#070B12] shrink-0 shadow-inner',
              isUltra ? 'w-5 h-5 text-[9px]' : isCompact ? 'w-6 h-6 text-[10px]' : 'w-7 h-7 text-xs'
            )}
            style={{ backgroundColor: player.avatarColor }}
          >
            {player.name.slice(0, 2).toUpperCase()}
          </div>
          <span
            className={cn(
              'font-bold text-[#F8FAFC] truncate',
              isUltra ? 'text-xs' : 'text-sm'
            )}
          >
            {player.name}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isActive && !isUltra && (
            <span className="px-1.5 py-0.5 rounded-md bg-[#10B981]/20 text-[#10B981] text-[9px] font-extrabold uppercase tracking-wider">
              Turn
            </span>
          )}
          {isDealer && (
            <span
              title="Dealer"
              className={cn(
                'rounded-full bg-gradient-to-br from-[#FBBF24] to-[#D97706] text-[#070B12] font-extrabold flex items-center justify-center shadow',
                isUltra ? 'w-4 h-4 text-[9px]' : 'w-5 h-5 text-[10px]'
              )}
            >
              D
            </span>
          )}
        </div>
      </div>

      {/* Middle Row: Balance & Status */}
      <div className="flex items-center justify-between gap-1">
        <span
          className={cn(
            'font-bold font-mono tabular-nums text-[#F8FAFC] leading-none',
            isUltra ? 'text-sm' : isCompact ? 'text-base' : 'text-lg sm:text-xl'
          )}
        >
          {formatINR(player.balance)}
        </span>

        <span
          className={cn(
            'inline-flex items-center gap-0.5 rounded-full font-bold tracking-wide uppercase shrink-0',
            isUltra ? 'px-1.5 py-0.5 text-[8px]' : 'px-2 py-0.5 text-[10px]',
            isBlind && 'bg-[#FBBF24]/15 text-[#FBBF24] border border-[#FBBF24]/35',
            isSeen && 'bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/35',
            isPacked && 'bg-white/5 text-[#94A3B8] border border-white/10'
          )}
        >
          {isBlind && (isUltra ? '🙈 BLIND' : '🙈 BLIND')}
          {isSeen && (isUltra ? '👀 SEEN' : '👀 SEEN')}
          {isPacked && (isUltra ? '🏳️ OUT' : '🏳️ PACKED')}
        </span>
      </div>

      {/* Interactive Seat Controls */}
      <div className="flex items-center justify-between gap-1">
        <span
          className={cn(
            'font-mono tabular-nums text-[#94A3B8] truncate',
            isUltra ? 'text-[9px]' : 'text-[11px]'
          )}
        >
          Pot: {formatINR(player.roundContribution)}
        </span>

        <div className="flex items-center gap-1 shrink-0">
          {isPlaying && isBlind && (
            <button
              type="button"
              onClick={() => onSeeCards(player.id)}
              className={cn(
                'inline-flex items-center gap-1 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[#38BDF8] font-bold hover:bg-[#38BDF8]/25 active:scale-95 transition',
                isUltra ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px]'
              )}
            >
              <Eye className={isUltra ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
              {isUltra ? 'See' : 'Open Cards'}
            </button>
          )}

          {player.balance === 0 && allowRebuys && (
            <button
              type="button"
              onClick={() => onQuickRebuy(player.id)}
              className={cn(
                'inline-flex items-center gap-1 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] font-bold hover:bg-[#10B981]/30 active:scale-95 transition',
                isUltra ? 'px-1.5 py-0.5 text-[9px]' : 'px-2 py-1 text-[10px]'
              )}
            >
              <PlusCircle className={isUltra ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
              Rebuy
            </button>
          )}
        </div>
      </div>

      {/* Quick Inline Bid Strip for Active Player (hidden in ultra-dense 9-10p mode so bottom ActionDock handles it cleanly) */}
      {isPlaying && isActive && showInlineActions && !isUltra && (
        <div className="grid grid-cols-3 gap-1 pt-1 border-t border-white/10">
          <button
            type="button"
            onClick={onChaal}
            className="py-1 px-1 rounded-lg bg-[#10B981] text-[#070B12] text-[10px] font-extrabold font-mono tabular-nums hover:brightness-110 active:scale-95 transition truncate"
          >
            Chaal {formatINR(Math.min(player.balance, chaalCost))}
          </button>
          <button
            type="button"
            onClick={onDouble}
            disabled={!canDouble || player.balance <= chaalCost}
            className="py-1 px-1 rounded-lg bg-[#10B981]/20 border border-[#10B981]/45 text-[#10B981] text-[10px] font-extrabold font-mono tabular-nums hover:bg-[#10B981]/30 active:scale-95 transition disabled:opacity-30 truncate"
          >
            2× {formatINR(Math.min(player.balance, doubleCost))}
          </button>
          <button
            type="button"
            onClick={onPack}
            className="py-1 px-1 rounded-lg bg-[#F43F5E]/20 border border-[#F43F5E]/40 text-[#F43F5E] text-[10px] font-extrabold hover:bg-[#F43F5E]/30 active:scale-95 transition"
          >
            Pack
          </button>
        </div>
      )}
    </motion.div>
  );
}
