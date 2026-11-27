'use client';

import { useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Play,
  Trash2,
} from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { formatINR } from '@/lib/utils';

export default function SavedGamesPage() {
  const router = useRouter();
  const { savedGames, resumeSavedGame, deleteSavedGame } = useGameStore();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted) {
    return (
      <div className="min-h-dvh flex items-center justify-center text-sm text-[#94A3B8]">
        Loading saved games...
      </div>
    );
  }

  const handleResume = (id: string) => {
    const ok = resumeSavedGame(id);
    if (ok) {
      router.push('/table');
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
                <Bookmark className="w-5 h-5 text-[#FBBF24]" />
                Saved Mid-Games
              </h1>
              <p className="text-xs text-[#94A3B8]">
                Resume any paused table right where you left off
              </p>
            </div>
          </div>
        </header>

        {savedGames.length === 0 ? (
          <div className="rounded-2xl bg-[#131B26]/90 border border-dashed border-white/15 py-12 px-6 text-center space-y-2">
            <Bookmark className="w-8 h-8 text-[#FBBF24]/50 mx-auto" />
            <p className="text-sm font-bold text-[#F8FAFC]">
              No Saved Games Yet
            </p>
            <p className="text-xs text-[#94A3B8]">
              During any active match, open the Table Menu (⋮) and tap{' '}
              <strong className="text-[#F8FAFC]">Save Game &amp; Exit to Lobby</strong>{' '}
              to pause it for later.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {savedGames.map((game) => {
              const dateStr = new Date(game.savedAt).toLocaleString('en-IN', {
                dateStyle: 'medium',
                timeStyle: 'short',
              });
              const { snapshot } = game;

              return (
                <article
                  key={game.id}
                  className="rounded-2xl bg-[#131B26]/90 border border-white/10 p-4 space-y-3 shadow-lg"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="text-sm font-bold text-[#F8FAFC] truncate">
                        {game.name}
                      </h2>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#94A3B8] mt-0.5">
                        <Calendar className="w-3 h-3" />
                        <span>{dateStr}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteSavedGame(game.id)}
                      title="Delete saved game"
                      className="p-1.5 rounded-lg bg-white/5 text-[#94A3B8] hover:text-[#F43F5E] transition shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs px-3 py-2 rounded-xl felt-surface border border-[#10B981]/30">
                    <span className="text-[#94A3B8]">
                      Round <strong className="text-[#F8FAFC]">#{snapshot.roundNumber}</strong> •{' '}
                      {snapshot.players.length} players
                    </span>
                    <span className="font-mono font-bold text-[#FBBF24]">
                      Pot: {formatINR(snapshot.pot)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {snapshot.players.map((p) => (
                      <div
                        key={p.id}
                        className="px-2.5 py-1.5 rounded-lg bg-[#070B12]/70 border border-white/5 flex items-center justify-between text-xs"
                      >
                        <span className="truncate text-[#E2E8F0] pr-2">
                          {p.name}
                        </span>
                        <span className="font-mono font-bold text-[#10B981] shrink-0">
                          {formatINR(p.balance)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleResume(game.id)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] text-[#070B12] font-extrabold text-xs flex items-center justify-center gap-1.5 hover:brightness-110 active:scale-[0.98] transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Resume This Table
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
