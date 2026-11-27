'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Scale } from 'lucide-react';
import { formatChips } from '@/lib/utils';
import type { PendingShowdown, Player } from '@/types/game';

interface ShowdownModalProps {
  pendingShowdown: PendingShowdown | null;
  players: Player[];
  pot: number;
  onSelectWinner: (winnerIndices: number[]) => void;
}

export function ShowdownModal({
  pendingShowdown,
  players,
  pot,
  onSelectWinner,
}: ShowdownModalProps) {
  if (!pendingShowdown) return null;

  const isAutoShow = pendingShowdown.type === 'AUTO_SHOW';
  const finalists = pendingShowdown.finalistIndices.map((idx) => ({
    index: idx,
    player: players[idx],
  }));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.94, opacity: 0 }}
          className="w-full max-w-md rounded-2xl bg-[#161E29] border border-[#F59E0B]/40 p-5 shadow-2xl space-y-4"
        >
          <div className="text-center space-y-1">
            <div className="mx-auto w-11 h-11 rounded-full bg-[#F59E0B]/15 border border-[#F59E0B]/40 flex items-center justify-center">
              <Crown className="w-6 h-6 text-[#F59E0B]" />
            </div>
            <h2 className="text-lg font-bold text-[#F8FAFC]">
              {isAutoShow ? 'Pot Limit Reached — Auto Show!' : 'Final Showdown'}
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Compare physical cards and tap the winner of{' '}
              <span className="font-mono font-bold text-[#FBBF24]">
                {formatChips(pot)}
              </span>
            </p>
          </div>

          <div className="space-y-2">
            {finalists.map(({ index, player }) => (
              <button
                key={player.id}
                type="button"
                onClick={() => onSelectWinner([index])}
                className="w-full p-3.5 rounded-xl bg-[#11221B] border border-[#10B981]/35 hover:border-[#10B981] hover:bg-[#10B981]/15 active:scale-[0.98] transition flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-[#0B0F14]"
                    style={{ backgroundColor: player.avatarColor }}
                  >
                    {player.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-[#F8FAFC]">{player.name}</p>
                    <p className="text-[11px] text-[#94A3B8]">
                      {player.status === 'BLIND' ? '🙈 Blind' : '👀 Seen'} • In pot:{' '}
                      <span className="font-mono">{formatChips(player.roundContribution)}</span>
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-lg bg-[#10B981] text-[#0B0F14] text-xs font-bold">
                  Winner
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onSelectWinner(pendingShowdown.finalistIndices)
            }
            className="w-full py-2.5 px-3 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 transition flex items-center justify-center gap-2"
          >
            <Scale className="w-4 h-4" />
            Exact Tie — Split Pot Equally
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
