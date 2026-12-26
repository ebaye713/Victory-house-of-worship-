import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { siteConfig } from '../../data/siteConfig';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { EDITORIAL_EASE } from './MotionPrimitives';

const SESSION_KEY = 'vhwi_intro_played_v3';

/**
 * Once-per-session skippable opening sequence:
 * Ink screen -> logo draws with SVG stroke -> vertical gold line grows ->
 * church name emerges from the line -> curtain splits left & right to reveal the hero.
 */
export function Preloader() {
  const reduced = useReducedMotionPref();
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    try {
      return !window.sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible || reduced) {
      setVisible(false);
      return;
    }
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore sessionStorage restrictions
    }
    const timer = window.setTimeout(() => setVisible(false), 2350);
    return () => window.clearTimeout(timer);
  }, [visible, reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <div
          role="dialog"
          aria-label="Opening sequence"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
        >
          {/* Curtain halves that split open on exit */}
          <motion.div
            aria-hidden="true"
            initial={{ x: '0%' }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.78, ease: EDITORIAL_EASE }}
            className="fixed inset-y-0 left-0 w-1/2 bg-[#070B14]"
          />
          <motion.div
            aria-hidden="true"
            initial={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.78, ease: EDITORIAL_EASE }}
            className="fixed inset-y-0 right-0 w-1/2 bg-[#070B14]"
          />

          {/* Vertical gold spine line that grows from center */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleY: 0, opacity: 0.9 }}
            animate={{ scaleY: 1, opacity: 0.9 }}
            exit={{ opacity: 0, scaleY: 1.05 }}
            transition={{ duration: 0.85, delay: 0.35, ease: EDITORIAL_EASE }}
            className="fixed inset-y-0 left-1/2 w-[1.5px] -translate-x-1/2 origin-center bg-gradient-to-b from-transparent via-[#E2C685] to-transparent"
          />

          {/* Emblem + Church name emerging from the gold line */}
          <motion.div
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            className="relative z-10 flex flex-col items-center bg-[#070B14] px-8 py-6 text-center text-[#F7F5F0]"
          >
            <svg
              viewBox="0 0 96 96"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-20 w-20 text-[#C9A45C]"
              aria-hidden="true"
            >
              <motion.circle
                cx="48"
                cy="48"
                r="40"
                stroke="currentColor"
                strokeWidth="1.4"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.85 }}
                transition={{ duration: 0.8, ease: EDITORIAL_EASE }}
              />
              <motion.line
                x1="48"
                y1="18"
                x2="48"
                y2="78"
                stroke="#E2C685"
                strokeWidth="2.4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, delay: 0.2, ease: EDITORIAL_EASE }}
              />
              <motion.line
                x1="28"
                y1="38"
                x2="68"
                y2="38"
                stroke="#E2C685"
                strokeWidth="2.4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.45, delay: 0.4, ease: EDITORIAL_EASE }}
              />
            </svg>

            <motion.p
              initial={{ clipPath: 'inset(0% 50% 0% 50%)', opacity: 0 }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.62, ease: EDITORIAL_EASE }}
              className="mt-5 font-serif text-2xl tracking-wide text-[#F7F5F0] md:text-3xl"
            >
              {siteConfig.name}
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.72 }}
              transition={{ duration: 0.45, delay: 0.95, ease: EDITORIAL_EASE }}
              className="mt-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A45C]"
            >
              Ikom · Cross River State · Nigeria
            </motion.p>
          </motion.div>

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="fixed bottom-8 right-8 z-20 min-h-[44px] rounded-full border border-[#C9A45C]/45 bg-[#070B14]/80 px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#E2C685] transition-colors hover:bg-[#C9A45C] hover:text-[#070B14]"
          >
            Skip
          </button>
        </div>
      )}
    </AnimatePresence>
  );
}
