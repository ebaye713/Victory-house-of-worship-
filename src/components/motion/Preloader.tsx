import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { siteConfig } from '../../data/siteConfig';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { EDITORIAL_EASE } from './MotionPrimitives';

const SESSION_KEY = 'vhwi_intro_played_v2';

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
    const timer = window.setTimeout(() => setVisible(false), 2050);
    return () => window.clearTimeout(timer);
  }, [visible, reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="Opening sequence"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 0.72, ease: EDITORIAL_EASE }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#070B14] px-6 text-center text-[#F7F5F0]"
        >
          <div className="relative flex flex-col items-center">
            <svg
              viewBox="0 0 96 96"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-24 w-24 text-[#C9A45C]"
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
                transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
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
                transition={{ duration: 0.65, delay: 0.25, ease: EDITORIAL_EASE }}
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
                transition={{ duration: 0.55, delay: 0.45, ease: EDITORIAL_EASE }}
              />
              {[
                { x2: 24, y2: 18 },
                { x2: 72, y2: 18 },
                { x2: 22, y2: 58 },
                { x2: 74, y2: 58 },
              ].map((ray, i) => (
                <motion.line
                  key={i}
                  x1="48"
                  y1="38"
                  x2={ray.x2}
                  y2={ray.y2}
                  stroke="#C9A45C"
                  strokeWidth="1"
                  strokeOpacity="0.55"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.55 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.6 + i * 0.06,
                    ease: EDITORIAL_EASE,
                  }}
                />
              ))}
            </svg>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.72, ease: EDITORIAL_EASE }}
              className="mt-6 font-serif text-2xl tracking-wide text-[#F7F5F0] md:text-3xl"
            >
              {siteConfig.name}
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.68 }}
              transition={{ duration: 0.5, delay: 0.96, ease: EDITORIAL_EASE }}
              className="mt-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A45C]"
            >
              Ikom · Cross River State · Nigeria
            </motion.p>
          </div>

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute bottom-8 right-8 min-h-[44px] rounded-full border border-[#C9A45C]/40 px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#E2C685] transition-colors hover:bg-[#C9A45C] hover:text-[#070B14]"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
