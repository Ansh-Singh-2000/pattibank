'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Coins } from 'lucide-react';
import { formatINR } from '@/lib/utils';

interface PotArenaProps {
  pot: number;
  potLimit: number;
  chaalLimit: number;
}

export function PotArena({ pot, potLimit, chaalLimit }: PotArenaProps) {
  const progress = Math.min(100, Math.round((pot / Math.max(1, potLimit)) * 100));
  const nearLimit = progress >= 75;

  return (
    <div className="relative mx-3 mt-2.5 rounded-2xl felt-surface border border-[#10B981]/35 px-4 py-3 shadow-[0_10px_34px_rgba(0,0,0,0.5)] overflow-hidden shrink-0">
      <div className="relative flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider font-bold text-[#94A3B8]">
            Total Pot (INR)
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <Coins className="w-5 h-5 text-[#FBBF24] shrink-0" />
            <AnimatePresence mode="popLayout">
              <motion.span
                key={pot}
                initial={{ scale: 0.9, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.18 }}
                className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#FBBF24] drop-shadow-[0_0_14px_rgba(251,191,36,0.4)]"
              >
                {formatINR(pot)}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <div className="text-right text-[11px] text-[#94A3B8] font-mono tabular-nums space-y-0.5">
          <div>
            Chaal Cap: <span className="text-[#F8FAFC]">{formatINR(chaalLimit)}</span>
          </div>
          <div>
            Auto-Show:{' '}
            <span className={nearLimit ? 'text-[#FBBF24] font-bold' : 'text-[#F8FAFC]'}>
              {formatINR(potLimit)}
            </span>
          </div>
        </div>
      </div>

      {/* Pot Limit Progress Bar */}
      <div className="relative mt-2.5 h-1.5 w-full rounded-full bg-black/45 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${
            nearLimit
              ? 'bg-gradient-to-r from-[#FBBF24] to-[#F43F5E]'
              : 'bg-gradient-to-r from-[#10B981] to-[#FBBF24]'
          }`}
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
