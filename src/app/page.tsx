'use client';

import { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  ChevronDown,
  ChevronUp,
  History,
  IndianRupee,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Spade,
  Trash2,
  Users,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { AVATAR_COLORS, formatINR } from '@/lib/utils';
import { HandRanksDrawer } from '@/components/modals/HandRanksDrawer';
import type { TableConfig } from '@/types/game';

const BALANCE_SHORTCUTS = [500, 1000, 5000, 10000];
const BOOT_SHORTCUTS = [10, 20, 50, 100];

export default function LobbyPage() {
  const router = useRouter();
  const {
    players: savedPlayers,
    phase: savedPhase,
    roundNumber: savedRound,
    settings,
    startGame,
    resetAll,
  } = useGameStore();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const hasSavedGame =
    mounted &&
    savedPlayers.length >= 2 &&
    savedPhase !== 'LOBBY' &&
    savedPhase !== 'ENDED';

  // Start with empty player roster as requested
  const [playerNames, setPlayerNames] = useState<string[]>([]);
  const [newName, setNewName] = useState('');

  // Custom INR inputs (initialized from Settings defaults)
  const [startingBalanceInput, setStartingBalanceInput] = useState(() =>
    String(settings.defaultConfig.startingBalance)
  );
  const [bootAmountInput, setBootAmountInput] = useState(() =>
    String(settings.defaultConfig.bootAmount)
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [chaalLimitInput, setChaalLimitInput] = useState(() =>
    String(settings.defaultConfig.chaalLimit)
  );
  const [potLimitInput, setPotLimitInput] = useState(() =>
    String(settings.defaultConfig.potLimit)
  );
  const [allowSideShow, setAllowSideShow] = useState(
    () => settings.defaultConfig.allowSideShow
  );
  const [allowRebuys, setAllowRebuys] = useState(
    () => settings.defaultConfig.allowRebuys
  );
  const [guideOpen, setGuideOpen] = useState(false);

  const startingBalance = Math.max(1, Number(startingBalanceInput) || 0);
  const bootAmount = Math.max(1, Number(bootAmountInput) || 0);

  const handleShortcutBalance = (val: number) => {
    setStartingBalanceInput(String(val));
    const autoBoot = Math.max(5, Math.round(val * 0.01));
    setBootAmountInput(String(autoBoot));
    setChaalLimitInput(String(autoBoot * 128));
    setPotLimitInput(String(autoBoot * 1024));
  };

  const handleShortcutBoot = (val: number) => {
    setBootAmountInput(String(val));
    setChaalLimitInput(String(val * 128));
    setPotLimitInput(String(val * 1024));
  };

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed || playerNames.length >= 10) return;
    setPlayerNames((prev) => [...prev, trimmed]);
    setNewName('');
  };

  const movePlayer = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= playerNames.length) return;
    const copy = [...playerNames];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setPlayerNames(copy);
  };

  const removePlayer = (idx: number) => {
    setPlayerNames((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleStart = () => {
    if (playerNames.length < 2 || startingBalance <= 0 || bootAmount <= 0) return;
    const parsedChaal = Number(chaalLimitInput) || bootAmount * 128;
    const parsedPot = Number(potLimitInput) || bootAmount * 1024;

    const config: TableConfig = {
      startingBalance,
      bootAmount,
      chaalLimit: Math.max(bootAmount * 4, parsedChaal),
      potLimit: Math.max(bootAmount * 8, parsedPot),
      allowSideShow,
      allowRebuys,
    };
    startGame(playerNames, config);
    router.push('/table');
  };

  return (
    <main className="min-h-dvh text-[#F8FAFC] px-4 py-6 flex flex-col items-center">
      <div className="w-full max-w-lg space-y-5">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FBBF24] via-[#F59E0B] to-[#D97706] flex items-center justify-center shadow-[0_0_24px_rgba(251,191,36,0.35)]">
              <Spade className="w-5 h-5 text-[#070B12] fill-[#070B12]" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-[#F8FAFC] to-[#FBBF24] bg-clip-text text-transparent">
                PattiBank
              </h1>
              <p className="text-xs text-[#94A3B8]">
                Teen Patti Digital Banker (INR ₹)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => router.push('/history')}
              title="Match History"
              aria-label="Match History"
              className="p-2 rounded-xl bg-[#131B26] border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 active:scale-95 transition"
            >
              <History className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => router.push('/settings')}
              title="App Settings"
              aria-label="App Settings"
              className="p-2 rounded-xl bg-[#131B26] border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 active:scale-95 transition"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="px-3 py-2 rounded-xl bg-[#131B26] border border-[#38BDF8]/35 text-[#38BDF8] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#38BDF8]/15 active:scale-95 transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Rules
            </button>
          </div>
        </header>

        {/* Saved Session Restore Banner */}
        {hasSavedGame && (
          <div className="rounded-2xl felt-surface border border-[#10B981]/45 p-3.5 flex items-center justify-between gap-3 shadow-lg">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-[#10B981]">
                Active Table Found
              </p>
              <p className="text-sm text-[#F8FAFC] truncate">
                Round #{savedRound} • {savedPlayers.length} players
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={resetAll}
                title="Discard saved table"
                className="p-2 rounded-xl bg-black/30 text-[#94A3B8] hover:text-[#F43F5E] transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => router.push('/table')}
                className="px-3.5 py-2 rounded-xl bg-[#10B981] text-[#070B12] font-bold text-xs inline-flex items-center gap-1.5 hover:brightness-110 transition"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Resume
              </button>
            </div>
          </div>
        )}

        {/* Player Roster Builder */}
        <section className="rounded-2xl bg-[#131B26]/90 backdrop-blur-md border border-white/10 p-4 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#F8FAFC] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#10B981]" />
                Players ({playerNames.length}/10)
              </h2>
              <p className="text-[11px] text-[#94A3B8]">
                Add friends in clockwise physical seating order
              </p>
            </div>
          </div>

          <form onSubmit={handleAddPlayer} className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Enter player name..."
              maxLength={18}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#070B12] border border-white/15 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:outline-none focus:border-[#10B981]"
            />
            <button
              type="submit"
              disabled={!newName.trim() || playerNames.length >= 10}
              className="px-4 py-2.5 rounded-xl bg-[#10B981] text-[#070B12] font-bold text-sm inline-flex items-center gap-1 hover:brightness-110 disabled:opacity-40 transition"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </form>

          {playerNames.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-[#070B12]/50 py-6 px-4 text-center space-y-1">
              <p className="text-xs font-semibold text-[#F8FAFC]">
                No players added yet
              </p>
              <p className="text-[11px] text-[#94A3B8]">
                Add at least 2 players above to start dealing.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {playerNames.map((name, idx) => (
                <div
                  key={`${name}-${idx}`}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#070B12]/80 border border-white/10"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-[#070B12] shrink-0"
                      style={{
                        backgroundColor: AVATAR_COLORS[idx % AVATAR_COLORS.length],
                      }}
                    >
                      {name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="text-sm font-medium text-[#F8FAFC] truncate">
                      {name}
                    </span>
                    {idx === 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FBBF24]/20 text-[#FBBF24]">
                        Dealer
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => movePlayer(idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-25"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePlayer(idx, 1)}
                      disabled={idx === playerNames.length - 1}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] disabled:opacity-25"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removePlayer(idx)}
                      className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F43F5E]"
                      aria-label="Remove player"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Stakes & Rules Card (Custom INR) */}
        <section className="rounded-2xl bg-[#131B26]/90 backdrop-blur-md border border-white/10 p-4 space-y-4 shadow-xl">
          {/* Custom Starting Balance */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Starting Balance (INR)
              </label>
              <span className="font-mono text-xs font-bold text-[#10B981]">
                {formatINR(startingBalance)}
              </span>
            </div>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-[#10B981] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                min={10}
                value={startingBalanceInput}
                onChange={(e) => setStartingBalanceInput(e.target.value)}
                placeholder="Enter any starting ₹ balance"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#070B12] border border-white/15 font-mono text-sm font-bold text-[#F8FAFC] focus:outline-none focus:border-[#10B981]"
              />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {BALANCE_SHORTCUTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleShortcutBalance(val)}
                  className={`py-1.5 rounded-lg font-mono text-xs font-bold border transition ${
                    startingBalance === val
                      ? 'bg-[#10B981]/20 border-[#10B981] text-[#10B981]'
                      : 'bg-[#070B12]/70 border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {formatINR(val)}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Boot Amount */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Boot Amount (Ante)
              </label>
              <span className="font-mono text-xs font-bold text-[#FBBF24]">
                {formatINR(bootAmount)}
              </span>
            </div>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-[#FBBF24] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                min={1}
                value={bootAmountInput}
                onChange={(e) => setBootAmountInput(e.target.value)}
                placeholder="Enter boot ₹"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#070B12] border border-white/15 font-mono text-sm font-bold text-[#F8FAFC] focus:outline-none focus:border-[#FBBF24]"
              />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {BOOT_SHORTCUTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleShortcutBoot(val)}
                  className={`py-1.5 rounded-lg font-mono text-xs font-bold border transition ${
                    bootAmount === val
                      ? 'bg-[#FBBF24]/20 border-[#FBBF24] text-[#FBBF24]'
                      : 'bg-[#070B12]/70 border-white/10 text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {formatINR(val)}
                </button>
              ))}
            </div>
          </div>

          {/* Collapsible Advanced Rules */}
          <div className="pt-1 border-t border-white/10">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="w-full flex items-center justify-between py-1.5 text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC]"
            >
              <span>Advanced Table Rules</span>
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showAdvanced && (
              <div className="pt-3 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#94A3B8] mb-1">
                      Chaal Limit (₹)
                    </label>
                    <input
                      type="number"
                      min={bootAmount * 4}
                      value={chaalLimitInput}
                      onChange={(e) => setChaalLimitInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#070B12] border border-white/15 font-mono text-sm text-[#F8FAFC]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#94A3B8] mb-1">
                      Pot Limit / Auto-Show (₹)
                    </label>
                    <input
                      type="number"
                      min={bootAmount * 8}
                      value={potLimitInput}
                      onChange={(e) => setPotLimitInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#070B12] border border-white/15 font-mono text-sm text-[#F8FAFC]"
                    />
                  </div>
                </div>

                <label className="flex items-center justify-between text-xs text-[#F8FAFC] cursor-pointer">
                  <span>Allow Side Show (Back Show)</span>
                  <input
                    type="checkbox"
                    checked={allowSideShow}
                    onChange={(e) => setAllowSideShow(e.target.checked)}
                    className="w-4 h-4 accent-[#10B981]"
                  />
                </label>

                <label className="flex items-center justify-between text-xs text-[#F8FAFC] cursor-pointer">
                  <span>Allow Mid-Game Rebuys</span>
                  <input
                    type="checkbox"
                    checked={allowRebuys}
                    onChange={(e) => setAllowRebuys(e.target.checked)}
                    className="w-4 h-4 accent-[#10B981]"
                  />
                </label>
              </div>
            )}
          </div>
        </section>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={handleStart}
          disabled={playerNames.length < 2 || startingBalance <= 0 || bootAmount <= 0}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#10B981] to-[#059669] text-[#070B12] font-extrabold text-base flex items-center justify-center gap-2 shadow-[0_0_28px_rgba(16,185,129,0.4)] hover:brightness-110 active:scale-[0.98] transition disabled:opacity-40 disabled:pointer-events-none"
        >
          {playerNames.length < 2
            ? `Add ${2 - playerNames.length} More Player${2 - playerNames.length === 1 ? '' : 's'} to Start`
            : 'Deal Round 1'}
          {playerNames.length >= 2 && <ArrowRight className="w-5 h-5" />}
        </button>
      </div>

      <HandRanksDrawer open={guideOpen} onClose={() => setGuideOpen(false)} />
    </main>
  );
}
