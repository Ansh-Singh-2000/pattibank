'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { TopBar } from '@/components/table/TopBar';
import { PotArena } from '@/components/table/PotArena';
import { PlayerCard, type CardDensity } from '@/components/table/PlayerCard';
import { ActionDock } from '@/components/table/ActionDock';
import { ShowdownModal } from '@/components/modals/ShowdownModal';
import { SideShowModal } from '@/components/modals/SideShowModal';
import { HandRanksDrawer } from '@/components/modals/HandRanksDrawer';
import { RebuyModal } from '@/components/modals/RebuyModal';
import { useGameStore } from '@/store/useGameStore';

export default function TablePage() {
  const router = useRouter();
  const {
    config,
    players,
    roundNumber,
    dealerIndex,
    activePlayerIndex,
    currentBlindStake,
    pot,
    phase,
    pendingSideShow,
    pendingShowdown,
    lastRoundWinner,
    historyStack,
    muted,
    settings,
    toggleMute,
    seeCards,
    seeCardsForPlayer,
    placeBet,
    packPlayer,
    requestSideShow,
    respondSideShow,
    resolveSideShowLoser,
    requestShow,
    resolveShowdown,
    dealNextRound,
    endSession,
    rebuyPlayer,
    addPlayerMidGame,
    removePlayerMidGame,
    undoLastAction,
  } = useGameStore();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [handRanksOpen, setHandRanksOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!mounted) return;
    if (players.length < 2 || phase === 'LOBBY') {
      router.replace('/');
    } else if (phase === 'ENDED') {
      router.replace('/summary');
    }
  }, [mounted, players.length, phase, router]);

  if (!mounted || players.length < 2) {
    return (
      <div className="h-dvh flex items-center justify-center text-sm text-[#94A3B8]">
        Loading table...
      </div>
    );
  }

  const handleEndSession = () => {
    setMenuOpen(false);
    endSession();
    router.push('/summary');
  };

  const handlePack = () => {
    if (settings.confirmBeforePack) {
      const activeName = players[activePlayerIndex]?.name ?? 'Player';
      if (!window.confirm(`Pack (fold) ${activeName}'s hand?`)) {
        return;
      }
    }
    packPlayer();
  };

  return (
    <main className="h-dvh w-full max-w-xl mx-auto flex flex-col overflow-hidden">
      <TopBar
        roundNumber={roundNumber}
        currentBlindStake={currentBlindStake}
        canUndo={historyStack.length > 0}
        muted={muted}
        onUndo={undoLastAction}
        onToggleMute={toggleMute}
        onOpenHandRanks={() => setHandRanksOpen(true)}
        onOpenMenu={() => setMenuOpen(true)}
      />

      <PotArena
        pot={pot}
        potLimit={config.potLimit}
        chaalLimit={config.chaalLimit}
      />

      {/* Auto-Scaled Player Seating Grid (fits 100dvh with zero scrolling) */}
      <section className="flex-1 min-h-0 overflow-hidden px-3 py-2">
        {(() => {
          const count = players.length;
          const density: CardDensity =
            count >= 7 ? 'ultra' : count >= 5 ? 'compact' : 'normal';
          const gridRowsClass =
            count <= 2
              ? 'grid-rows-1'
              : count <= 4
              ? 'grid-rows-2'
              : count <= 6
              ? 'grid-rows-3'
              : count <= 8
              ? 'grid-rows-4'
              : 'grid-rows-5';

          return (
            <div className={`h-full grid grid-cols-2 ${gridRowsClass} gap-2`}>
              {players.map((player, idx) => (
                <PlayerCard
                  key={player.id}
                  player={player}
                  isActive={phase === 'PLAYING' && idx === activePlayerIndex}
                  isDealer={idx === dealerIndex}
                  phase={phase}
                  currentBlindStake={currentBlindStake}
                  chaalLimit={config.chaalLimit}
                  allowRebuys={config.allowRebuys}
                  showInlineActions={settings.showInlineSeatActions}
                  density={density}
                  onSeeCards={seeCardsForPlayer}
                  onChaal={() => placeBet('CHAAL')}
                  onDouble={() => placeBet('DOUBLE')}
                  onPack={handlePack}
                  onQuickRebuy={(id) => rebuyPlayer(id, config.startingBalance)}
                />
              ))}
            </div>
          );
        })()}
      </section>

      <ActionDock
        phase={phase}
        players={players}
        activePlayerIndex={activePlayerIndex}
        currentBlindStake={currentBlindStake}
        config={config}
        roundNumber={roundNumber}
        lastRoundWinner={lastRoundWinner}
        onSeeCards={seeCards}
        onChaal={() => placeBet('CHAAL')}
        onDouble={() => placeBet('DOUBLE')}
        onPack={handlePack}
        onSideShow={requestSideShow}
        onShow={requestShow}
        onDealNextRound={dealNextRound}
        onEndSession={handleEndSession}
        onOpenRebuy={() => setMenuOpen(true)}
      />

      <ShowdownModal
        pendingShowdown={phase === 'SHOWDOWN' ? pendingShowdown : null}
        players={players}
        pot={pot}
        onSelectWinner={resolveShowdown}
      />

      <SideShowModal
        pendingSideShow={phase === 'SIDE_SHOW' ? pendingSideShow : null}
        players={players}
        onRespond={respondSideShow}
        onSelectLoser={resolveSideShowLoser}
      />

      <HandRanksDrawer
        open={handRanksOpen}
        onClose={() => setHandRanksOpen(false)}
      />

      <RebuyModal
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        players={players}
        config={config}
        phase={phase}
        onRebuy={rebuyPlayer}
        onAddPlayer={addPlayerMidGame}
        onRemovePlayer={removePlayerMidGame}
        onEndSession={handleEndSession}
      />
    </main>
  );
}
