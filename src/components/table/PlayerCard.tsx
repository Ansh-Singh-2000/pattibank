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
        'relative rounded-2xl transition-all flex flex-col justify-between h-full min-h-0 overflow-hidden',
        isUltra ? 'p-2 gap-1' : isCompact ? 'p-2.5 gap-1.5' : 'p-3 gap-2',
        isActive
          ? 'felt-surface active-turn-ring'
          : 'surface-card',
        isPacked && 'opacity-40 grayscale-[50%]'
      )}
    >
      {/* Subtle Top Highlight Bar for Active Player */}
      {isActive && (
        <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
      )}

      {/* Top Row: Avatar, Name, Dealer/Turn Badges */}
      <div className="flex items-center justify-between gap-1 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={cn(
              'rounded-full flex items-center justify-center font-extrabold text-[#090A0D] shrink-0 ring-1 ring-white/20',
              isUltra ? 'w-5 h-5 text-[9px]' : isCompact ? 'w-6 h-6 text-[10px]' : 'w-7 h-7 text-xs'
            )}
            style={{ backgroundColor: player.avatarColor }}
          >
            {player.name.slice(0, 2).toUpperCase()}
          </div>
          <span
            className={cn(
              'font-semibold text-[#F4F4F5] truncate tracking-tight',
              isUltra ? 'text-xs' : 'text-sm'
            )}
          >
            {player.name}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isActive && !isUltra && (
            <span className="px-1.5 py-0.5 rounded bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#E8C75A] text-[9px] font-bold uppercase tracking-wider">
              Turn
            </span>
          )}
          {isDealer && (
            <span
              title="Dealer"
              className={cn(
                'rounded-full bg-gradient-to-b from-[#E8C75A] to-[#B68E22] text-[#090A0D] font-black flex items-center justify-center shadow-sm ring-1 ring-black/30',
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
            'font-bold font-mono tabular-nums text-[#F4F4F5] leading-none tracking-tight',
            isUltra ? 'text-sm' : isCompact ? 'text-base' : 'text-lg sm:text-xl'
          )}
        >
          {formatINR(player.balance)}
        </span>

        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-md font-semibold tracking-wide uppercase shrink-0',
            isUltra ? 'px-1.5 py-0.5 text-[8px]' : 'px-2 py-0.5 text-[10px]',
            isBlind && 'bg-[#D4AF37]/12 text-[#E8C75A] border border-[#D4AF37]/25',
            isSeen && 'bg-[#7DD3FC]/12 text-[#7DD3FC] border border-[#7DD3FC]/25',
            isPacked && 'bg-white/[0.04] text-[#8A8F9E] border border-white/[0.06]'
          )}
        >
          {isBlind && 'Blind'}
          {isSeen && 'Seen'}
          {isPacked && (isUltra ? 'Out' : 'Packed')}
        </span>
      </div>

      {/* Bottom Row: Pot Contribution & All-In Indicator */}
      <div className="flex items-center justify-between gap-1 pt-0.5 border-t border-white/[0.04]">
        <span
          className={cn(
            'font-mono tabular-nums text-[#8A8F9E] truncate',
            isUltra ? 'text-[9px]' : 'text-[11px]'
          )}
        >
          In pot: {formatINR(player.roundContribution)}
        </span>

        {isAllIn && (
          <span
            className={cn(
              'rounded bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#E8C75A] font-bold uppercase tracking-wider shrink-0',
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
