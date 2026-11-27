'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Handshake, ShieldAlert } from 'lucide-react';
import { formatChips } from '@/lib/utils';
import type { PendingSideShow, Player } from '@/types/game';

interface SideShowModalProps {
  pendingSideShow: PendingSideShow | null;
  players: Player[];
  onRespond: (decision: 'ACCEPT' | 'REFUSE') => void;
  onSelectLoser: (loserIndex: number) => void;
}

export function SideShowModal({
  pendingSideShow,
  players,
  onRespond,
  onSelectLoser,
}: SideShowModalProps) {
  if (!pendingSideShow) return null;

  const requester = players[pendingSideShow.requesterIndex];
  const target = players[pendingSideShow.targetIndex];
  if (!requester || !target) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.94, opacity: 0 }}
          className="w-full max-w-md rounded-2xl bg-[#161E29] border border-[#38BDF8]/40 p-5 shadow-2xl space-y-4"
        >
          {pendingSideShow.phase === 'CONFIRM' ? (
            <>
              <div className="text-center space-y-1.5">
                <div className="mx-auto w-11 h-11 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/40 flex items-center justify-center">
                  <Handshake className="w-6 h-6 text-[#38BDF8]" />
                </div>
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  Side Show Request
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  <span className="font-semibold text-[#F8FAFC]">{requester.name}</span>{' '}
                  paid{' '}
                  <span className="font-mono text-[#F59E0B]">
                    {formatChips(pendingSideShow.cost)}
                  </span>{' '}
                  to compare cards privately with{' '}
                  <span className="font-semibold text-[#38BDF8]">{target.name}</span>.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onRespond('REFUSE')}
                  className="py-3 px-4 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] font-bold text-sm hover:bg-[#EF4444]/25 active:scale-[0.98] transition"
                >
                  Refuse
                </button>
                <button
                  type="button"
                  onClick={() => onRespond('ACCEPT')}
                  className="py-3 px-4 rounded-xl bg-[#38BDF8] text-[#0B0F14] font-bold text-sm hover:brightness-110 active:scale-[0.98] transition"
                >
                  Accept
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-center space-y-1.5">
                <div className="mx-auto w-11 h-11 rounded-full bg-[#EF4444]/15 border border-[#EF4444]/40 flex items-center justify-center">
                  <ShieldAlert className="w-6 h-6 text-[#EF4444]" />
                </div>
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  Who Lost the Side Show?
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Compare physical cards privately. Tap the player who lost to pack their hand.
                </p>
              </div>

              <div className="space-y-2">
                {[
                  { index: pendingSideShow.requesterIndex, player: requester },
                  { index: pendingSideShow.targetIndex, player: target },
                ].map(({ index, player }) => (
                  <button
                    key={player.id}
                    type="button"
                    onClick={() => onSelectLoser(index)}
                    className="w-full p-3.5 rounded-xl bg-[#0B0F14]/60 border border-white/10 hover:border-[#EF4444]/60 hover:bg-[#EF4444]/10 active:scale-[0.98] transition flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-[#0B0F14]"
                        style={{ backgroundColor: player.avatarColor }}
                      >
                        {player.name.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="font-bold text-[#F8FAFC]">{player.name}</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#EF4444]/20 text-[#EF4444] text-xs font-bold">
                      Lost &amp; Pack
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
