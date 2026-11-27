'use client';

import { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Download,
  History,
  Image as ImageIcon,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { formatINR } from '@/lib/utils';
import { generateSummaryImage } from '@/lib/shareSummaryImage';
import type { MatchRecord } from '@/types/game';

export default function HistoryPage() {
  const router = useRouter();
  const { matchHistory, deleteMatchRecord, clearMatchHistory } = useGameStore();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [exportingId, setExportingId] = useState<string | null>(null);

  if (!mounted) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-sm text-[#94A3B8]">
        Loading match history...
      </div>
    );
  }

  const handleShareMatchImage = async (match: MatchRecord) => {
    setExportingId(match.id);
    try {
      const blob = await generateSummaryImage({
        roundsPlayed: match.roundsPlayed,
        bootAmount: match.bootAmount,
        endedAt: match.endedAt,
        biggestPot: match.biggestPot,
        biggestPotWinner: match.biggestPotWinner,
        players: match.players,
      });

      const file = new File([blob], `pattibank-${match.id}.png`, {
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
        a.download = `pattibank-match-${new Date(match.endedAt).toISOString().slice(0, 10)}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch {
      // Ignore user cancel
    } finally {
      setExportingId(null);
    }
  };

  return (
    <main className="min-h-dvh text-[#F8FAFC] px-4 py-6 flex flex-col items-center">
      <div className="w-full max-w-lg space-y-5">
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
                <History className="w-5 h-5 text-[#38BDF8]" />
                Match History
              </h1>
              <p className="text-xs text-[#94A3B8]">
                {matchHistory.length} recorded session{matchHistory.length === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {matchHistory.length > 0 && (
            <button
              type="button"
              onClick={clearMatchHistory}
              className="px-3 py-2 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/35 text-[#F43F5E] text-xs font-bold hover:bg-[#F43F5E]/25 transition"
            >
              Clear All
            </button>
          )}
        </header>

        {matchHistory.length === 0 ? (
          <div className="rounded-2xl bg-[#131B26]/90 border border-dashed border-white/15 py-12 px-6 text-center space-y-2">
            <Trophy className="w-8 h-8 text-[#FBBF24]/50 mx-auto" />
            <p className="text-sm font-bold text-[#F8FAFC]">
              No Matches Recorded Yet
            </p>
            <p className="text-xs text-[#94A3B8]">
              Completed matches are automatically saved here when you end a session.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {matchHistory.map((match) => {
              const ranked = [...match.players].sort((a, b) => b.netPnL - a.netPnL);
              const champ = ranked[0];
              const dateStr = new Date(match.endedAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              });

              return (
                <article
                  key={match.id}
                  className="rounded-2xl bg-[#131B26]/90 border border-white/10 p-4 space-y-3 shadow-lg"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#94A3B8]">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{dateStr}</span>
                      </div>
                      <p className="text-sm font-bold text-[#F8FAFC] mt-0.5">
                        {match.roundsPlayed} Rounds • Boot {formatINR(match.bootAmount)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleShareMatchImage(match)}
                        disabled={exportingId === match.id}
                        title="Download / Share Result Image"
                        className="px-2.5 py-1.5 rounded-lg bg-[#10B981]/15 border border-[#10B981]/40 text-[#10B981] text-xs font-bold inline-flex items-center gap-1 hover:bg-[#10B981]/25 transition"
                      >
                        {exportingId === match.id ? (
                          <ImageIcon className="w-3.5 h-3.5 animate-pulse" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        Image
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteMatchRecord(match.id)}
                        title="Delete match"
                        className="p-1.5 rounded-lg bg-white/5 text-[#94A3B8] hover:text-[#F43F5E] transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {champ && (
                    <div className="rounded-xl felt-surface border border-[#10B981]/30 px-3 py-2 flex items-center justify-between text-xs">
                      <span className="text-[#94A3B8]">
                        🏆 Winner:{' '}
                        <strong className="text-[#F8FAFC]">{champ.name}</strong>
                      </span>
                      <span className="font-mono font-bold text-[#10B981]">
                        {champ.netPnL >= 0 ? '+' : ''}
                        {formatINR(champ.netPnL)}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    {ranked.map((p) => {
                      const pos = p.netPnL >= 0;
                      return (
                        <div
                          key={p.name}
                          className="px-2.5 py-1.5 rounded-lg bg-[#070B12]/70 border border-white/5 flex items-center justify-between text-xs"
                        >
                          <span className="truncate text-[#E2E8F0] pr-2">
                            {p.name}
                          </span>
                          <span
                            className={`font-mono font-bold shrink-0 ${
                              pos ? 'text-[#10B981]' : 'text-[#F43F5E]'
                            }`}
                          >
                            {pos ? '+' : ''}
                            {formatINR(p.netPnL)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
