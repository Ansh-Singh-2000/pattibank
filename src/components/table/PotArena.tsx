'use client';

import { motion, AnimatePresence } from 'framer-motion';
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
    <div className="relative mx-3 mt-2.5 rounded-2xl felt-surface px-4 py-3 overflow-hidden shrink-0">
      <div className="relative flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] font-semibold text-[#8A8F9E]">
            Table Pot
          </p>
          <div className="flex items-center gap-2.5 mt-1">
            {/* Realistic Casino Chip Emblem */}
            <div className="w-7 h-7 rounded-full bg-gradient-to-b from-[#E8C75A] to-[#B68E22] p-0.5 shadow-md shrink-0 flex items-center justify-center">
              <div className="w-full h-full rounded-full border border-dashed border-[#090A0D]/60 flex items-center justify-center text-[11px] font-black text-[#090A0D]">
                ₹
              </div>
            </div>

            <AnimatePresence mode="popLayout">
              <motion.span
                key={pot}
                initial={{ scale: 0.92, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.16 }}
                className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#E8C75A] tracking-tight"
              >
                {formatINR(pot)}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        <div className="text-right text-[11px] text-[#8A8F9E] font-mono tabular-nums space-y-0.5">
          <div>
            Chaal Cap <span className="text-[#F4F4F5] font-semibold">{formatINR(chaalLimit)}</span>
          </div>
          <div>
            Auto-Show{' '}
            <span className={nearLimit ? 'text-[#E8C75A] font-bold' : 'text-[#F4F4F5] font-semibold'}>
              {formatINR(potLimit)}
            </span>
          </div>
        </div>
      </div>

      {/* Hairline Pot Limit Progress Track */}
      <div className="relative mt-2.5 h-1.5 w-full rounded-full bg-black/50 overflow-hidden border border-white/[0.04]">
        <motion.div
          className={`h-full rounded-full ${
            nearLimit
              ? 'bg-gradient-to-r from-[#D4AF37] to-[#EF4444]'
              : 'bg-gradient-to-r from-[#16A34A] to-[#D4AF37]'
          }`}
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
