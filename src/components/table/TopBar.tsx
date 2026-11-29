'use client';

import {
  HelpCircle,
  MoreVertical,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';

interface TopBarProps {
  roundNumber: number;
  currentBlindStake: number;
  canUndo: boolean;
  muted: boolean;
  onUndo: () => void;
  onToggleMute: () => void;
  onOpenHandRanks: () => void;
  onOpenMenu: () => void;
}

export function TopBar({
  roundNumber,
  currentBlindStake,
  canUndo,
  muted,
  onUndo,
  onToggleMute,
  onOpenHandRanks,
  onOpenMenu,
}: TopBarProps) {
  return (
    <header className="flex items-center justify-between px-3 py-2 border-b border-white/[0.06] bg-[#090A0D]/90 backdrop-blur-md shrink-0 gap-2">
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#161922] border border-white/[0.08] text-[11px] sm:text-xs font-bold text-[#F4F4F5] shrink-0">
          Round {roundNumber}
        </span>
        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#161922] border border-[#D4AF37]/30 text-[11px] sm:text-xs font-mono tabular-nums font-semibold text-[#E8C75A] truncate">
          Unit {formatINR(currentBlindStake)}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo last action"
          aria-label="Undo last action"
          className="p-2 rounded-xl btn-slate text-[#F4F4F5] disabled:opacity-30 disabled:pointer-events-none transition"
        >
          <Undo2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'Unmute sounds' : 'Mute sounds'}
          aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
          className="p-2 rounded-xl btn-slate text-[#8A8F9E] hover:text-[#F4F4F5] transition"
        >
          {muted ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenHandRanks}
          title="Rules & Hand Rankings Guide"
          aria-label="Rules & Hand Rankings Guide"
          className="px-2.5 py-2 rounded-xl btn-slate text-[#7DD3FC] text-xs font-semibold inline-flex items-center gap-1 transition"
        >
          <HelpCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Rules</span>
        </button>

        <button
          type="button"
          onClick={onOpenMenu}
          title="Table Menu"
          aria-label="Table Menu"
          className="p-2 rounded-xl btn-slate text-[#F4F4F5] transition"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
