'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, HelpCircle, Sparkles, X } from 'lucide-react';

interface HandRanksDrawerProps {
  open: boolean;
  onClose: () => void;
}

const HAND_RANKS = [
  {
    rank: 1,
    name: 'Trail / Set',
    desc: 'Three cards of the same rank. Highest is A-A-A, lowest is 2-2-2.',
    example: 'A♠ A♥ A♦',
    accent: 'text-[#FBBF24] border-[#FBBF24]/40 bg-[#FBBF24]/15',
  },
  {
    rank: 2,
    name: 'Pure Sequence',
    desc: 'Three consecutive cards of the same suit. A-K-Q is highest, A-2-3 is 2nd highest.',
    example: 'A♠ K♠ Q♠',
    accent: 'text-[#10B981] border-[#10B981]/40 bg-[#10B981]/15',
  },
  {
    rank: 3,
    name: 'Sequence (Run)',
    desc: 'Three consecutive cards of mixed suits.',
    example: '7♥ 6♣ 5♦',
    accent: 'text-[#38BDF8] border-[#38BDF8]/40 bg-[#38BDF8]/15',
  },
  {
    rank: 4,
    name: 'Color (Flush)',
    desc: 'Any three cards of the same suit, not in sequence.',
    example: 'K♦ 9♦ 4♦',
    accent: 'text-[#C084FC] border-[#C084FC]/40 bg-[#C084FC]/15',
  },
  {
    rank: 5,
    name: 'Pair (Double)',
    desc: 'Two cards of the same rank. Higher pair wins; kicker breaks ties.',
    example: 'J♠ J♣ 4♥',
    accent: 'text-[#F8FAFC] border-white/20 bg-white/10',
  },
  {
    rank: 6,
    name: 'High Card',
    desc: 'When no hand above is formed, the highest single card wins.',
    example: 'A♣ 10♦ 6♠',
    accent: 'text-[#94A3B8] border-white/15 bg-white/5',
  },
];

const APP_STEPS = [
  {
    step: '1',
    title: 'Setup Table & INR Buy-In',
    text: 'Add 2–10 friends in clockwise seating order. Enter any custom Starting Balance (₹) and Boot Amount (₹), then tap Deal Round 1.',
  },
  {
    step: '2',
    title: 'Deal Physical Cards',
    text: 'Deal 3 physical cards to each player. PattiBank automatically deducts the Boot ante from everyone into the center Pot.',
  },
  {
    step: '3',
    title: 'Tap Your Seat to Open Cards or Bid',
    text: 'Any Blind player can tap "Open Cards" right on their own seat card (or the bottom dock) to switch from BLIND (1×) to SEEN (2×).',
  },
  {
    step: '4',
    title: 'Chaal, 2× Raise, Side Show & Show',
    text: 'On your turn, tap Chaal (match stake), 2× Bet (double stake), Side Show (compare privately with previous Seen player when 3+ remain), or Show (final showdown when 2 remain).',
  },
  {
    step: '5',
    title: 'Mistake? 1-Tap Undo & Mid-Game Rebuy',
    text: 'Tap Undo (↶) in the top bar to revert any accidental tap. Running low on ₹? Tap Rebuy on your seat or open the Table Menu (⋮).',
  },
];

export function HandRanksDrawer({ open, onClose }: HandRanksDrawerProps) {
  const [tab, setTab] = useState<'RULES' | 'GUIDE'>('RULES');

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
          <div className="flex-1" onClick={onClose} />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="w-full max-w-md h-full bg-[#0A0F18] border-l border-white/15 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/10 bg-[#131B26]/80">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FBBF24]" />
                <h2 className="font-bold text-base text-[#F8FAFC]">
                  Teen Patti Rules &amp; Guide
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-white/5 text-[#94A3B8] hover:text-[#F8FAFC]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 gap-2 p-3 border-b border-white/10 bg-[#0D131D]">
              <button
                type="button"
                onClick={() => setTab('RULES')}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  tab === 'RULES'
                    ? 'bg-[#FBBF24] text-[#070B12] shadow'
                    : 'bg-[#131B26] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Rules &amp; Hands
              </button>
              <button
                type="button"
                onClick={() => setTab('GUIDE')}
                className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  tab === 'GUIDE'
                    ? 'bg-[#10B981] text-[#070B12] shadow'
                    : 'bg-[#131B26] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                How to Use App
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {tab === 'RULES' ? (
                <>
                  {/* Quick Betting Rules */}
                  <div className="rounded-2xl bg-[#102A20]/70 border border-[#10B981]/30 p-3.5 space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#10B981]">
                      Core Betting Rules
                    </h3>
                    <ul className="text-xs text-[#E2E8F0] space-y-1.5 leading-relaxed">
                      <li>
                        • <strong className="text-[#FBBF24]">Blind (1×):</strong> Play without seeing cards. You pay the base Blind Unit (`1×`) or double it (`2×`).
                      </li>
                      <li>
                        • <strong className="text-[#38BDF8]">Seen (2×):</strong> Once you look at your cards, you pay `2×` the Blind Unit for Chaal, or `4×` to raise.
                      </li>
                      <li>
                        • <strong className="text-[#38BDF8]">Side Show:</strong> Available when 3+ players are active, you are Seen, and the previous active player is also Seen.
                      </li>
                      <li>
                        • <strong className="text-[#FBBF24]">Show:</strong> Available when only 2 active players remain. Blind pays `1×`, Seen pays `2×`.
                      </li>
                    </ul>
                  </div>

                  <p className="text-xs text-[#94A3B8] pt-1">
                    Hand Rankings from <strong className="text-[#F8FAFC]">highest</strong> to{' '}
                    <strong className="text-[#F8FAFC]">lowest</strong>:
                  </p>

                  {HAND_RANKS.map((hand) => (
                    <div
                      key={hand.rank}
                      className="rounded-xl bg-[#131B26] border border-white/10 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#F8FAFC]">
                          {hand.rank}. {hand.name}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-mono font-semibold ${hand.accent}`}
                        >
                          {hand.example}
                        </span>
                      </div>
                      <p className="text-xs text-[#94A3B8] leading-relaxed">
                        {hand.desc}
                      </p>
                    </div>
                  ))}
                </>
              ) : (
                <div className="space-y-3">
                  {APP_STEPS.map((item) => (
                    <div
                      key={item.step}
                      className="rounded-2xl bg-[#131B26] border border-white/10 p-3.5 flex gap-3"
                    >
                      <div className="w-7 h-7 rounded-full bg-[#10B981]/20 border border-[#10B981]/40 text-[#10B981] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        {item.step}
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-[#F8FAFC]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#94A3B8] leading-relaxed">
                          {item.text}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
