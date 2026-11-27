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
    <header className="flex items-center justify-between px-2.5 sm:px-3 py-2 border-b border-white/10 bg-[#070B12]/90 backdrop-blur-md shrink-0 gap-2">
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#102A20] border border-[#10B981]/35 text-[11px] sm:text-xs font-bold text-[#10B981] shrink-0">
          R#{roundNumber}
        </span>
        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#131B26] border border-[#FBBF24]/25 text-[11px] sm:text-xs font-mono tabular-nums font-bold text-[#FBBF24] truncate">
          Unit: {formatINR(currentBlindStake)}
        </span>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo last action"
          aria-label="Undo last action"
          className="p-2 rounded-xl bg-[#131B26] border border-white/10 text-[#F8FAFC] hover:bg-white/10 active:scale-95 transition disabled:opacity-35 disabled:pointer-events-none"
        >
          <Undo2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'Unmute sounds' : 'Mute sounds'}
          aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
          className="p-2 rounded-xl bg-[#131B26] border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 active:scale-95 transition"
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
          className="px-2.5 py-2 rounded-xl bg-[#131B26] border border-[#38BDF8]/35 text-[#38BDF8] text-xs font-bold inline-flex items-center gap-1 hover:bg-[#38BDF8]/15 active:scale-95 transition"
        >
          <HelpCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Rules</span>
        </button>

        <button
          type="button"
          onClick={onOpenMenu}
          title="Table Menu"
          aria-label="Table Menu"
          className="p-2 rounded-xl bg-[#131B26] border border-white/10 text-[#F8FAFC] hover:bg-white/10 active:scale-95 transition"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
