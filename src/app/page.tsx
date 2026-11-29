'use client';

import { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Bookmark,
  ChevronDown,
  ChevronUp,
  History,
  IndianRupee,
  Info,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Spade,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { calculateStandardTableConfig } from '@/lib/teenPattiEngine';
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
    savedGames,
    settings,
    updateSettings,
    startGame,
    resetAll,
  } = useGameStore();

  const mounted = useSyncExternalStore(
    () => () => { },
    () => true,
    () => false
  );

  const hasSavedGame =
    mounted &&
    savedPlayers.length >= 2 &&
    savedPhase !== 'LOBBY' &&
    savedPhase !== 'ENDED';

  const [playerNames, setPlayerNames] = useState<string[]>([]);
  const [newName, setNewName] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showAutoCalcInfo, setShowAutoCalcInfo] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  // Derive active lobby rules directly from settings.defaultConfig unless overridden
  const [lobbyOverrides, setLobbyOverrides] = useState<Partial<TableConfig>>({});

  const effectiveConfig: TableConfig = {
    ...(mounted ? settings.defaultConfig : {
      startingBalance: 1000,
      bootAmount: 10,
      chaalLimit: 1280,
      potLimit: 10240,
      allowSideShow: true,
      allowRebuys: true,
    }),
    ...lobbyOverrides,
  };

  const autoCalc = mounted ? settings.autoCalculateRules : true;

  const updateLobbyRule = (
    field: 'startingBalance' | 'bootAmount' | 'chaalLimit' | 'potLimit',
    rawValue: number
  ) => {
    const val = Math.max(1, rawValue || 0);
    if (autoCalc && val > 0) {
      const calculated = calculateStandardTableConfig(
        field,
        val,
        effectiveConfig,
        Math.max(2, playerNames.length)
      );
      setLobbyOverrides((prev) => ({
        ...prev,
        startingBalance: calculated.startingBalance,
        bootAmount: calculated.bootAmount,
        chaalLimit: calculated.chaalLimit,
        potLimit: calculated.potLimit,
      }));
    } else {
      setLobbyOverrides((prev) => ({
        ...prev,
        [field]: val,
      }));
    }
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
    if (
      playerNames.length < 2 ||
      effectiveConfig.startingBalance <= 0 ||
      effectiveConfig.bootAmount <= 0
    ) {
      return;
    }

    const finalConfig: TableConfig = {
      ...effectiveConfig,
      chaalLimit: Math.max(effectiveConfig.bootAmount * 4, effectiveConfig.chaalLimit),
      potLimit: Math.max(effectiveConfig.bootAmount * 8, effectiveConfig.potLimit),
    };
    startGame(playerNames, finalConfig);
    router.push('/table');
  };

  return (
    <main className="min-h-dvh overflow-x-hidden text-[#F8FAFC] px-3 sm:px-4 py-5 flex flex-col items-center">
      <div className="w-full max-w-lg space-y-5">
        {/* Header */}
        <header className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#FBBF24] via-[#F59E0B] to-[#D97706] flex items-center justify-center shadow-[0_0_20px_rgba(251,191,36,0.3)] shrink-0">
              <Spade className="w-4 h-4 sm:w-5 sm:h-5 text-[#070B12] fill-[#070B12]" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-[#F8FAFC] to-[#FBBF24] bg-clip-text text-transparent truncate">
                PattiBank
              </h1>
              <p className="text-[11px] text-[#94A3B8] truncate">
                Digital Banker (INR ₹)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => router.push('/saved')}
              title="Saved Games"
              aria-label="Saved Games"
              className="relative p-1.5 sm:p-2 rounded-xl bg-[#131B26] border border-white/10 text-[#FBBF24] hover:bg-white/10 active:scale-95 transition"
            >
              <Bookmark className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {mounted && savedGames.length > 0 && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#10B981] text-[#070B12] text-[8px] font-extrabold flex items-center justify-center">
                  {savedGames.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => router.push('/history')}
              title="Match History"
              aria-label="Match History"
              className="p-1.5 sm:p-2 rounded-xl bg-[#131B26] border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 active:scale-95 transition"
            >
              <History className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={() => router.push('/settings')}
              title="App Settings"
              aria-label="App Settings"
              className="p-1.5 sm:p-2 rounded-xl bg-[#131B26] border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 active:scale-95 transition"
            >
              <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-xl bg-[#131B26] border border-[#38BDF8]/35 text-[#38BDF8] text-[11px] sm:text-xs font-bold inline-flex items-center gap-1 hover:bg-[#38BDF8]/15 active:scale-95 transition"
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
                title="Discard active table"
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

        {/* Stakes & Rules Card (Synced with Settings + Auto-Calculate) */}
        <section className="rounded-2xl bg-[#131B26]/90 backdrop-blur-md border border-white/10 p-4 space-y-4 shadow-xl">
          {/* Auto-Calculate Toggle + Info Button */}
          <div className="rounded-xl bg-[#102A20]/60 border border-[#10B981]/30 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Sparkles className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                <span className="text-xs font-bold text-[#10B981] truncate">
                  Auto-Calculate Standard Ratios
                </span>
                <button
                  type="button"
                  onClick={() => setShowAutoCalcInfo((v) => !v)}
                  aria-label="Show auto-calculation rules"
                  title="Show calculation rules"
                  className="p-1 rounded-full text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 transition shrink-0"
                >
                  <Info className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="checkbox"
                checked={autoCalc}
                onChange={(e) =>
                  updateSettings({ autoCalculateRules: e.target.checked })
                }
                aria-label="Toggle auto-calculate standard ratios"
                className="w-4 h-4 accent-[#10B981] shrink-0 cursor-pointer"
              />
            </div>

            {showAutoCalcInfo && (
              <div className="rounded-lg bg-[#070B12]/70 border border-white/10 px-2.5 py-2 text-[11px] text-[#CBD5E1] space-y-0.5">
                <p>Entering any one field updates the others using realistic table ratios:</p>
                <p className="font-mono text-[#10B981]">• Boot = 1% of Starting Balance</p>
                <p className="font-mono text-[#FBBF24]">• Chaal Limit = 50% of Balance (max 128× Boot)</p>
                <p className="font-mono text-[#38BDF8]">• Pot Limit = 75% of Total Table Chips</p>
              </div>
            )}
          </div>

          {/* Custom Starting Balance */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Starting Balance (INR)
              </label>
              <span className="font-mono text-xs font-bold text-[#10B981]">
                {formatINR(effectiveConfig.startingBalance)}
              </span>
            </div>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-[#10B981] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                min={10}
                value={effectiveConfig.startingBalance}
                onChange={(e) =>
                  updateLobbyRule('startingBalance', Number(e.target.value))
                }
                placeholder="Enter any starting ₹ balance"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#070B12] border border-white/15 font-mono text-sm font-bold text-[#F8FAFC] focus:outline-none focus:border-[#10B981]"
              />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {BALANCE_SHORTCUTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => updateLobbyRule('startingBalance', val)}
                  className={`py-1.5 rounded-lg font-mono text-xs font-bold border transition ${effectiveConfig.startingBalance === val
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
                {formatINR(effectiveConfig.bootAmount)}
              </span>
            </div>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-[#FBBF24] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                min={1}
                value={effectiveConfig.bootAmount}
                onChange={(e) =>
                  updateLobbyRule('bootAmount', Number(e.target.value))
                }
                placeholder="Enter boot ₹"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#070B12] border border-white/15 font-mono text-sm font-bold text-[#F8FAFC] focus:outline-none focus:border-[#FBBF24]"
              />
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {BOOT_SHORTCUTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => updateLobbyRule('bootAmount', val)}
                  className={`py-1.5 rounded-lg font-mono text-xs font-bold border transition ${effectiveConfig.bootAmount === val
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
              <span>
                Advanced Table Rules (Chaal {formatINR(effectiveConfig.chaalLimit)} • Pot{' '}
                {formatINR(effectiveConfig.potLimit)})
              </span>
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
                      min={4}
                      value={effectiveConfig.chaalLimit}
                      onChange={(e) =>
                        updateLobbyRule('chaalLimit', Number(e.target.value))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#070B12] border border-white/15 font-mono text-sm text-[#F8FAFC]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#94A3B8] mb-1">
                      Pot Limit / Auto-Show (₹)
                    </label>
                    <input
                      type="number"
                      min={8}
                      value={effectiveConfig.potLimit}
                      onChange={(e) =>
                        updateLobbyRule('potLimit', Number(e.target.value))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#070B12] border border-white/15 font-mono text-sm text-[#F8FAFC]"
                    />
                  </div>
                </div>

                <label className="flex items-center justify-between text-xs text-[#F8FAFC] cursor-pointer">
                  <span>Allow Side Show (Back Show)</span>
                  <input
                    type="checkbox"
                    checked={effectiveConfig.allowSideShow}
                    onChange={(e) =>
                      setLobbyOverrides((prev) => ({
                        ...prev,
                        allowSideShow: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#10B981]"
                  />
                </label>

                <label className="flex items-center justify-between text-xs text-[#F8FAFC] cursor-pointer">
                  <span>Allow Mid-Game Rebuys</span>
                  <input
                    type="checkbox"
                    checked={effectiveConfig.allowRebuys}
                    onChange={(e) =>
                      setLobbyOverrides((prev) => ({
                        ...prev,
                        allowRebuys: e.target.checked,
                      }))
                    }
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
          disabled={
            playerNames.length < 2 ||
            effectiveConfig.startingBalance <= 0 ||
            effectiveConfig.bootAmount <= 0
          }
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
