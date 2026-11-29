'use client';

import { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bookmark,
  Check,
  History,
  IndianRupee,
  Info,
  RotateCcw,
  Settings,
  Sliders,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { soundEngine } from '@/lib/soundEffects';
import { calculateStandardTableConfig } from '@/lib/teenPattiEngine';
import { formatINR } from '@/lib/utils';

export default function SettingsPage() {
  const router = useRouter();
  const {
    settings,
    phase,
    config,
    savedGames,
    matchHistory,
    updateSettings,
    updateLiveConfig,
    clearMatchHistory,
    resetAll,
  } = useGameStore();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [savedToast, setSavedToast] = useState(false);
  const [showAutoCalcInfo, setShowAutoCalcInfo] = useState(false);

  if (!mounted) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-sm text-[#94A3B8]">
        Loading settings...
      </div>
    );
  }

  const isLiveGame = phase !== 'LOBBY' && phase !== 'ENDED';

  const triggerSaved = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1500);
  };

  const handleToggleSound = () => {
    const next = !settings.soundEnabled;
    updateSettings({ soundEnabled: next });
    if (next) {
      soundEngine.setMuted(false);
      soundEngine.playChipClink();
    }
    triggerSaved();
  };

  const handleNumericRuleChange = (
    field: 'startingBalance' | 'bootAmount' | 'chaalLimit' | 'potLimit',
    rawVal: number
  ) => {
    const val = Math.max(1, rawVal || 1);
    if (settings.autoCalculateRules) {
      const calculated = calculateStandardTableConfig(
        field,
        val,
        settings.defaultConfig
      );
      updateSettings({ defaultConfig: calculated });
      if (isLiveGame) {
        updateLiveConfig({
          chaalLimit: calculated.chaalLimit,
          potLimit: calculated.potLimit,
        });
      }
    } else {
      updateSettings({
        defaultConfig: {
          ...settings.defaultConfig,
          [field]: val,
        },
      });
      if (isLiveGame && (field === 'chaalLimit' || field === 'potLimit')) {
        updateLiveConfig({ [field]: val });
      }
    }
    triggerSaved();
  };

  const handleToggleRule = (
    key: 'allowSideShow' | 'allowRebuys',
    value: boolean
  ) => {
    updateSettings({
      defaultConfig: {
        ...settings.defaultConfig,
        [key]: value,
      },
    });
    if (isLiveGame) {
      updateLiveConfig({ [key]: value });
    }
    triggerSaved();
  };

  return (
    <main className="min-h-dvh text-[#F8FAFC] px-4 py-6 flex flex-col items-center">
      <div className="w-full max-w-lg space-y-5">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="p-2.5 rounded-xl bg-[#131B26] border border-white/10 text-[#F8FAFC] hover:bg-white/10 active:scale-95 transition"
              aria-label="Go back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-xl font-extrabold flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#FBBF24]" />
                App Settings
              </h1>
              <p className="text-xs text-[#94A3B8]">
                Customize audio, table rules &amp; controls
              </p>
            </div>
          </div>

          {savedToast && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] text-xs font-bold">
              <Check className="w-3.5 h-3.5" />
              Saved
            </span>
          )}
        </header>

        {/* Audio & Gameplay Controls */}
        <section className="rounded-2xl bg-[#131B26]/90 border border-white/10 p-4 space-y-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-[#10B981]" />
            Audio &amp; Table Ergonomics
          </h2>

          <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">Sound Effects</p>
              <p className="text-xs text-[#94A3B8]">
                Chip clinks, card flips &amp; win chimes
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={handleToggleSound}
              className="w-5 h-5 accent-[#10B981]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 py-1 border-t border-white/5 pt-3 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">
                Inline Seat Betting Buttons
              </p>
              <p className="text-xs text-[#94A3B8]">
                Show Chaal, 2× &amp; Pack directly on active player&apos;s card
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.showInlineSeatActions}
              onChange={(e) => {
                updateSettings({ showInlineSeatActions: e.target.checked });
                triggerSaved();
              }}
              className="w-5 h-5 accent-[#10B981]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 py-1 border-t border-white/5 pt-3 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#F8FAFC]">
                Confirm Before Pack
              </p>
              <p className="text-xs text-[#94A3B8]">
                Ask confirmation before folding a hand
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.confirmBeforePack}
              onChange={(e) => {
                updateSettings({ confirmBeforePack: e.target.checked });
                triggerSaved();
              }}
              className="w-5 h-5 accent-[#10B981]"
            />
          </label>
        </section>

        {/* Default / Live Table Rules */}
        <section className="rounded-2xl bg-[#131B26]/90 border border-white/10 p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#FBBF24]" />
              {isLiveGame ? 'Live & Default Rules' : 'Default Table Rules'}
            </h2>
            {isLiveGame && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#10B981]/15 text-[#10B981]">
                Live Table Active
              </span>
            )}
          </div>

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
                checked={settings.autoCalculateRules}
                onChange={(e) => {
                  updateSettings({ autoCalculateRules: e.target.checked });
                  triggerSaved();
                }}
                aria-label="Toggle auto-calculate standard ratios"
                className="w-5 h-5 accent-[#10B981] shrink-0 cursor-pointer"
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">
                Default Starting Balance (₹)
              </label>
              <div className="relative">
                <IndianRupee className="w-3.5 h-3.5 text-[#10B981] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min={10}
                  value={settings.defaultConfig.startingBalance}
                  onChange={(e) =>
                    handleNumericRuleChange(
                      'startingBalance',
                      Number(e.target.value)
                    )
                  }
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#070B12] border border-white/15 font-mono text-sm text-[#F8FAFC]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">
                Default Boot Amount (₹)
              </label>
              <div className="relative">
                <IndianRupee className="w-3.5 h-3.5 text-[#FBBF24] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min={1}
                  value={settings.defaultConfig.bootAmount}
                  onChange={(e) =>
                    handleNumericRuleChange(
                      'bootAmount',
                      Number(e.target.value)
                    )
                  }
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#070B12] border border-white/15 font-mono text-sm text-[#F8FAFC]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#94A3B8] mb-1">
                Chaal Limit (₹)
              </label>
              <input
                type="number"
                min={4}
                value={isLiveGame ? config.chaalLimit : settings.defaultConfig.chaalLimit}
                onChange={(e) =>
                  handleNumericRuleChange(
                    'chaalLimit',
                    Number(e.target.value)
                  )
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
                value={isLiveGame ? config.potLimit : settings.defaultConfig.potLimit}
                onChange={(e) =>
                  handleNumericRuleChange(
                    'potLimit',
                    Number(e.target.value)
                  )
                }
                className="w-full px-3 py-2 rounded-xl bg-[#070B12] border border-white/15 font-mono text-sm text-[#F8FAFC]"
              />
            </div>
          </div>

          <label className="flex items-center justify-between text-sm text-[#F8FAFC] cursor-pointer pt-1">
            <span>Allow Side Show (Back Show)</span>
            <input
              type="checkbox"
              checked={isLiveGame ? config.allowSideShow : settings.defaultConfig.allowSideShow}
              onChange={(e) => handleToggleRule('allowSideShow', e.target.checked)}
              className="w-5 h-5 accent-[#10B981]"
            />
          </label>

          <label className="flex items-center justify-between text-sm text-[#F8FAFC] cursor-pointer">
            <span>Allow Mid-Game Rebuys ({formatINR(settings.defaultConfig.startingBalance)})</span>
            <input
              type="checkbox"
              checked={isLiveGame ? config.allowRebuys : settings.defaultConfig.allowRebuys}
              onChange={(e) => handleToggleRule('allowRebuys', e.target.checked)}
              className="w-5 h-5 accent-[#10B981]"
            />
          </label>
        </section>

        {/* Saved Games, History & Data */}
        <section className="rounded-2xl bg-[#131B26]/90 border border-white/10 p-4 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
            Saved Games &amp; History
          </h2>

          <button
            type="button"
            onClick={() => router.push('/saved')}
            className="w-full py-3 px-3.5 rounded-xl bg-[#070B12]/80 border border-white/10 text-sm font-semibold text-[#F8FAFC] flex items-center justify-between hover:bg-white/5 transition"
          >
            <span className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#FBBF24]" />
              Saved Mid-Games
            </span>
            <span className="font-mono text-xs text-[#94A3B8]">
              {savedGames.length} saved
            </span>
          </button>

          <button
            type="button"
            onClick={() => router.push('/history')}
            className="w-full py-3 px-3.5 rounded-xl bg-[#070B12]/80 border border-white/10 text-sm font-semibold text-[#F8FAFC] flex items-center justify-between hover:bg-white/5 transition"
          >
            <span className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#38BDF8]" />
              View Match History
            </span>
            <span className="font-mono text-xs text-[#94A3B8]">
              {matchHistory.length} matches
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                clearMatchHistory();
                triggerSaved();
              }}
              disabled={matchHistory.length === 0}
              className="py-2.5 px-3 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/35 text-[#F43F5E] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#F43F5E]/25 disabled:opacity-35 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear History
            </button>

            <button
              type="button"
              onClick={() => {
                resetAll();
                router.push('/');
              }}
              className="py-2.5 px-3 rounded-xl bg-white/5 border border-white/10 text-[#94A3B8] hover:text-[#F8FAFC] text-xs font-bold flex items-center justify-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Active Table
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
