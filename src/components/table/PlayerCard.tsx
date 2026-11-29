'use client';

import { motion } from 'framer-motion';
import { cn, formatINR } from '@/lib/utils';
import type { Player } from '@/types/game';

export type CardDensity = 'normal' | 'compact' | 'ultra';

interface PlayerCardProps {
  player: Player;
  isActive: boolean;
  isDealer: boolean;
  density?: CardDensity;
}

export function PlayerCard({
  player,
  isActive,
  isDealer,
  density = 'normal',
}: PlayerCardProps) {
  const isPacked = player.status === 'PACKED';
  const isBlind = player.status === 'BLIND';
  const isSeen = player.status === 'SEEN';
  const isAllIn = !isPacked && player.balance === 0;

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
      {/* Top Row: Avatar, Name, Dealer/Turn Badges */}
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
          {isBlind && '🙈 BLIND'}
          {isSeen && '👀 SEEN'}
          {isPacked && (isUltra ? '🏳️ OUT' : '🏳️ PACKED')}
        </span>
      </div>

      {/* Bottom Row: Pot Contribution & All-In Indicator (No buttons on player boxes) */}
      <div className="flex items-center justify-between gap-1">
        <span
          className={cn(
            'font-mono tabular-nums text-[#94A3B8] truncate',
            isUltra ? 'text-[9px]' : 'text-[11px]'
          )}
        >
          In pot: {formatINR(player.roundContribution)}
        </span>

        {isAllIn && (
          <span
            className={cn(
              'rounded-md bg-[#FBBF24]/15 border border-[#FBBF24]/40 text-[#FBBF24] font-extrabold uppercase tracking-wider shrink-0',
              isUltra ? 'px-1 py-0.5 text-[8px]' : 'px-1.5 py-0.5 text-[9px]'
            )}
          >
            All-In
          </span>
        )}
      </div>
    </motion.div>
  );
}
