import { useEffect, type RefObject } from 'react';
import { useMotionValue, type MotionValue } from 'framer-motion';

export type ScrollProgressMode = 'pin' | 'enter-exit' | 'scrub';

/**
 * Tracks an element's scroll progress (0..1) using a Framer Motion MotionValue
 * without calling useScroll({ target }), avoiding React 19 / Suspense unhydrated
 * ref invariant errors while preserving identical 60fps transform animations.
 */
export function useElementScrollProgress(
  ref: RefObject<HTMLElement | null>,
  mode: ScrollProgressMode,
  enabled = true,
): MotionValue<number> {
  const progress = useMotionValue(0);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') {
      progress.set(0);
      return;
    }

    let rafId = 0;

    const measure = () => {
      rafId = 0;
      const el = ref.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      let p = 0;

      if (mode === 'pin') {
        const range = Math.max(1, rect.height - vh);
        p = -rect.top / range;
      } else if (mode === 'enter-exit') {
        const total = Math.max(1, vh + rect.height);
        p = (vh - rect.top) / total;
      } else {
        // 'scrub': from element top at 0.85 * vh to element center at 0.42 * vh
        const startY = vh * 0.85;
        const endY = vh * 0.42;
        const startScroll = rect.top - startY;
        const endScroll = rect.top + rect.height * 0.5 - endY;
        const span = Math.max(1, startScroll - endScroll);
        p = startScroll / span;
      }

      progress.set(Math.min(1, Math.max(0, p)));
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [enabled, mode, progress, ref]);

  return progress;
}
