'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  Crown,
  Download,
  EyeOff,
  History,
  Home,
  Image as ImageIcon,
  RotateCcw,
  Settings,
  Share2,
  Shield,
  Trophy,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { formatINR } from '@/lib/utils';
import { generateSummaryImage } from '@/lib/shareSummaryImage';

export default function SummaryPage() {
  const router = useRouter();
  const { players, roundLogs, config, matchHistory, startGame, resetAll } =
    useGameStore();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [imageShared, setImageShared] = useState(false);
  const [generatingImg, setGeneratingImg] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  useEffect(() => {
    if (mounted && players.length === 0) {
      router.replace('/');
    }
  }, [mounted, players.length, router]);

  if (!mounted || players.length === 0) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-sm text-[#94A3B8]">
        Loading summary...
      </div>
    );
  }

  const ranked = [...players]
    .map((p) => {
      const totalInvested = p.initialBuyIn + p.totalRebuys;
      const netPnL = p.balance - totalInvested;
      return { ...p, totalInvested, netPnL };
    })
    .sort((a, b) => b.netPnL - a.netPnL);

  const biggestPotLog = roundLogs.reduce(
    (best, log) => (log.potWon > (best?.potWon ?? 0) ? log : best),
    roundLogs[0]
  );

  const bluffMaster = [...players].sort((a, b) => b.blindWins - a.blindWins)[0];
  const safePlayer = [...players].sort((a, b) => b.packsCount - a.packsCount)[0];

  const handleShareImage = async () => {
    setGeneratingImg(true);
    try {
      const blob = await generateSummaryImage({
        roundsPlayed: roundLogs.length,
        bootAmount: config.bootAmount,
        endedAt: matchHistory[0]?.endedAt,
        biggestPot: biggestPotLog?.potWon ?? 0,
        biggestPotWinner: biggestPotLog?.winnerNames.join(' & ') ?? '—',
        players: ranked.map((p) => ({
          name: p.name,
          avatarColor: p.avatarColor,
          initialBuyIn: p.initialBuyIn,
          totalRebuys: p.totalRebuys,
          finalBalance: p.balance,
          netPnL: p.netPnL,
          handsWon: p.handsWon,
          blindWins: p.blindWins,
          packsCount: p.packsCount,
        })),
      });

      const file = new File([blob], 'pattibank-match-summary.png', {
        type: 'image/png',
      });

      if (
        typeof navigator !== 'undefined' &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: 'PattiBank Match Settlement',
          files: [file],
        });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pattibank-settlement-${new Date().toISOString().slice(0, 10)}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }

      setImageShared(true);
      setTimeout(() => setImageShared(false), 3000);
    } catch {
      // User cancelled share or clipboard error
    } finally {
      setGeneratingImg(false);
    }
  };

  const handleCopyText = async () => {
    const lines = [
      `🃏 *PattiBank Match Summary* (${roundLogs.length} rounds)`,
      '',
      ...ranked.map((p, idx) => {
        const sign = p.netPnL >= 0 ? '+' : '';
        const medal = idx === 0 ? '🏆' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '•';
        return `${medal} *${p.name}*: ${sign}${formatINR(p.netPnL)} (Final: ${formatINR(p.balance)})`;
      }),
    ];

    if (biggestPotLog) {
      lines.push(
        '',
        `💰 Biggest Pot: ${formatINR(biggestPotLog.potWon)} (${biggestPotLog.winnerNames.join(' & ')})`
      );
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch {
      // Ignore
    }
  };

  const handlePlayAgainSameGroup = () => {
    startGame(
      players.map((p) => p.name),
      config
    );
    router.push('/table');
  };

  const handleNewLobby = () => {
    resetAll();
    router.push('/');
  };

  return (
    <main className="min-h-dvh text-[#F8FAFC] px-4 py-6 flex flex-col items-center">
      <div className="w-full max-w-lg space-y-5">
        {/* Top Nav */}
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => router.push('/history')}
            className="px-3 py-1.5 rounded-xl bg-[#131B26] border border-white/10 text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC] inline-flex items-center gap-1.5 transition"
          >
            <History className="w-3.5 h-3.5 text-[#38BDF8]" />
            History
          </button>
          <button
            type="button"
            onClick={() => router.push('/settings')}
            className="px-3 py-1.5 rounded-xl bg-[#131B26] border border-white/10 text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC] inline-flex items-center gap-1.5 transition"
          >
            <Settings className="w-3.5 h-3.5 text-[#FBBF24]" />
            Settings
          </button>
        </div>

        {/* Header */}
        <div className="text-center space-y-1">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-[#FBBF24]/15 border border-[#FBBF24]/40 flex items-center justify-center shadow-[0_0_24px_rgba(251,191,36,0.25)]">
            <Trophy className="w-6 h-6 text-[#FBBF24]" />
          </div>
          <h1 className="text-2xl font-extrabold">Session Settlement</h1>
          <p className="text-xs text-[#94A3B8]">
            {roundLogs.length} rounds played • Boot {formatINR(config.bootAmount)}
          </p>
        </div>

        {/* Fun Session Awards */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-[#131B26]/90 border border-white/10 p-2.5 text-center space-y-1">
            <Crown className="w-4 h-4 text-[#FBBF24] mx-auto" />
            <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
              Biggest Pot
            </p>
            <p className="text-xs font-bold text-[#F8FAFC] truncate">
              {biggestPotLog ? biggestPotLog.winnerNames[0] : '—'}
            </p>
            <p className="text-[11px] font-mono text-[#FBBF24]">
              {biggestPotLog ? formatINR(biggestPotLog.potWon) : '₹0'}
            </p>
          </div>

          <div className="rounded-xl bg-[#131B26]/90 border border-white/10 p-2.5 text-center space-y-1">
            <EyeOff className="w-4 h-4 text-[#38BDF8] mx-auto" />
            <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
              Bluff Master
            </p>
            <p className="text-xs font-bold text-[#F8FAFC] truncate">
              {bluffMaster && bluffMaster.blindWins > 0 ? bluffMaster.name : '—'}
            </p>
            <p className="text-[11px] font-mono text-[#38BDF8]">
              {bluffMaster ? `${bluffMaster.blindWins} blind` : '0 blind'}
            </p>
          </div>

          <div className="rounded-xl bg-[#131B26]/90 border border-white/10 p-2.5 text-center space-y-1">
            <Shield className="w-4 h-4 text-[#10B981] mx-auto" />
            <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">
              Safe Player
            </p>
            <p className="text-xs font-bold text-[#F8FAFC] truncate">
              {safePlayer && safePlayer.packsCount > 0 ? safePlayer.name : '—'}
            </p>
            <p className="text-[11px] font-mono text-[#94A3B8]">
              {safePlayer ? `${safePlayer.packsCount} packs` : '0 packs'}
            </p>
          </div>
        </div>

        {/* Net P&L Leaderboard */}
        <section className="rounded-2xl bg-[#131B26]/90 border border-white/10 overflow-hidden shadow-xl">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            <span>Player</span>
            <span>Net P&amp;L</span>
          </div>
          <div className="divide-y divide-white/5">
            {ranked.map((p, idx) => {
              const positive = p.netPnL >= 0;
              return (
                <div
                  key={p.id}
                  className="px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-5 text-xs font-mono font-bold text-[#94A3B8]">
                      #{idx + 1}
                    </span>
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-[#070B12] shrink-0"
                      style={{ backgroundColor: p.avatarColor }}
                    >
                      {p.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#F8FAFC] truncate">
                        {p.name}
                      </p>
                      <p className="text-[11px] font-mono text-[#94A3B8]">
                        Buy-in: {formatINR(p.initialBuyIn)}
                        {p.totalRebuys > 0 && ` (+${formatINR(p.totalRebuys)})`} • Bal:{' '}
                        {formatINR(p.balance)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`font-mono tabular-nums font-bold text-base shrink-0 ${
                      positive ? 'text-[#10B981]' : 'text-[#F43F5E]'
                    }`}
                  >
                    {positive ? '+' : ''}
                    {formatINR(p.netPnL)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Actions */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleShareImage}
            disabled={generatingImg}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] text-[#070B12] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(16,185,129,0.35)] hover:brightness-110 active:scale-[0.98] transition disabled:opacity-60"
          >
            {imageShared ? (
              <>
                <Check className="w-4 h-4" />
                Summary Image Ready!
              </>
            ) : generatingImg ? (
              <>
                <ImageIcon className="w-4 h-4 animate-pulse" />
                Generating Settlement PNG...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Share / Download Result Image
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="w-full py-2.5 rounded-xl bg-[#131B26] border border-white/10 text-xs font-semibold text-[#94A3B8] hover:text-[#F8FAFC] flex items-center justify-center gap-2 transition"
          >
            {copiedText ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#10B981]" />
                Copied Text Summary
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                Copy Text Summary Instead
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handlePlayAgainSameGroup}
              className="py-3 rounded-xl bg-[#131B26] border border-white/10 text-sm font-semibold text-[#F8FAFC] flex items-center justify-center gap-2 hover:bg-white/10 transition"
            >
              <RotateCcw className="w-4 h-4" />
              Rematch
            </button>
            <button
              type="button"
              onClick={handleNewLobby}
              className="py-3 rounded-xl bg-[#131B26] border border-white/10 text-sm font-semibold text-[#94A3B8] hover:text-[#F8FAFC] flex items-center justify-center gap-2 hover:bg-white/10 transition"
            >
              <Home className="w-4 h-4" />
              New Table
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
