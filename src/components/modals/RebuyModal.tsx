'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Bookmark, Plus, Settings, Trash2, UserPlus, X, LogOut } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { formatChips } from '@/lib/utils';
import type { GamePhase, Player, TableConfig } from '@/types/game';

interface RebuyModalProps {
  open: boolean;
  onClose: () => void;
  players: Player[];
  config: TableConfig;
  phase: GamePhase;
  onRebuy: (playerId: string, amount: number) => void;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (playerId: string) => void;
  onEndSession: () => void;
}

export function RebuyModal({
  open,
  onClose,
  players,
  config,
  phase,
  onRebuy,
  onAddPlayer,
  onRemovePlayer,
  onEndSession,
}: RebuyModalProps) {
  const router = useRouter();
  const saveCurrentGame = useGameStore((s) => s.saveCurrentGame);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [saveName, setSaveName] = useState('');
  const [rebuyAmount, setRebuyAmount] = useState(config.startingBalance);

  const handleSaveAndExit = () => {
    saveCurrentGame(saveName, true);
    setSaveName('');
    onClose();
    router.push('/');
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayerName.trim()) return;
    onAddPlayer(newPlayerName);
    setNewPlayerName('');
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm">
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            className="w-full max-w-md max-h-[85dvh] rounded-t-2xl sm:rounded-2xl bg-[#161E29] border border-white/10 flex flex-col shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10">
              <h2 className="font-bold text-base text-[#F8FAFC]">
                Table &amp; INR Manager
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-[#0B0F14]/60 text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Rebuy Amount Selector */}
              {config.allowRebuys && (
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Quick Rebuy Amount
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      Math.round(config.startingBalance * 0.5),
                      config.startingBalance,
                      config.startingBalance * 2,
                    ].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setRebuyAmount(amt)}
                        className={`py-2 rounded-xl font-mono text-xs font-bold border transition ${
                          rebuyAmount === amt
                            ? 'bg-[#10B981]/20 border-[#10B981] text-[#10B981]'
                            : 'bg-[#0B0F14]/60 border-white/10 text-[#94A3B8]'
                        }`}
                      >
                        +{formatChips(amt)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Player List */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Players ({players.length}/10)
                </label>
                <div className="space-y-2">
                  {players.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#0B0F14]/60 border border-white/10"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-[#0B0F14] shrink-0"
                          style={{ backgroundColor: p.avatarColor }}
                        >
                          {p.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#F8FAFC] truncate">
                            {p.name}
                          </p>
                          <p className="text-xs font-mono text-[#94A3B8]">
                            Bal: {formatChips(p.balance)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {config.allowRebuys && (
                          <button
                            type="button"
                            onClick={() => onRebuy(p.id, rebuyAmount)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#10B981]/15 border border-[#10B981]/35 text-[#10B981] text-xs font-bold hover:bg-[#10B981]/25"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            {formatChips(rebuyAmount)}
                          </button>
                        )}
                        {phase === 'ROUND_OVER' && players.length > 2 && (
                          <button
                            type="button"
                            onClick={() => onRemovePlayer(p.id)}
                            title="Remove player"
                            className="p-1.5 rounded-lg bg-[#EF4444]/15 text-[#EF4444] hover:bg-[#EF4444]/25"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Player Mid-Game */}
              {players.length < 10 && (
                <form onSubmit={handleAdd} className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Add Friend to Table
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPlayerName}
                      onChange={(e) => setNewPlayerName(e.target.value)}
                      placeholder="Player name..."
                      maxLength={18}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#0B0F14] border border-white/10 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:outline-none focus:border-[#10B981]"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl bg-[#10B981] text-[#0B0F14] font-bold text-sm inline-flex items-center gap-1.5 hover:brightness-110"
                    >
                      <UserPlus className="w-4 h-4" />
                      Add
                    </button>
                  </div>
                </form>
              )}
            </div>

            <div className="p-4 border-t border-white/10 bg-[#0B0F14]/60 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  placeholder="Optional save name..."
                  maxLength={32}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#131B26] border border-white/10 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:outline-none focus:border-[#FBBF24]"
                />
                <button
                  type="button"
                  onClick={handleSaveAndExit}
                  className="px-3 py-2 rounded-xl bg-[#FBBF24]/15 border border-[#FBBF24]/45 text-[#FBBF24] font-bold text-xs inline-flex items-center gap-1.5 hover:bg-[#FBBF24]/25 transition shrink-0"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  Save &amp; Exit
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push('/saved');
                  }}
                  className="py-2.5 rounded-xl bg-[#131B26] border border-white/10 text-[#F8FAFC] font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-white/10 transition"
                >
                  <Bookmark className="w-3.5 h-3.5 text-[#FBBF24]" />
                  Saved Games
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push('/settings');
                  }}
                  className="py-2.5 rounded-xl bg-[#131B26] border border-white/10 text-[#F8FAFC] font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-white/10 transition"
                >
                  <Settings className="w-3.5 h-3.5 text-[#38BDF8]" />
                  Settings
                </button>
              </div>
              <button
                type="button"
                onClick={onEndSession}
                className="w-full py-3 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#EF4444]/25 transition"
              >
                <LogOut className="w-4 h-4" />
                End Session &amp; View Leaderboard
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
