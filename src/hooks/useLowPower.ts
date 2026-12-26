import { useEffect, useState } from 'react';

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
}

/**
 * Detects mobile viewports (< 768px), coarse touch pointers, or low-power devices
 * so heavy visual effects (pinning, parallax, particles, cursor glow) simplify cleanly.
 */
export function useLowPowerOrMobile(): boolean {
  const [simplified, setSimplified] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const isSmall = window.matchMedia('(max-width: 767px)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const nav = navigator as NavigatorWithHints;
    const lowCpu =
      typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
    const lowMem =
      typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
    return isSmall || isCoarse || lowCpu || lowMem;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');
    const update = () => {
      const nav = navigator as NavigatorWithHints;
      const lowCpu =
        typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4;
      const lowMem =
        typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2;
      setSimplified(mq.matches || mqCoarse.matches || lowCpu || lowMem);
    };
    mq.addEventListener('change', update);
    mqCoarse.addEventListener('change', update);
    return () => {
      mq.removeEventListener('change', update);
      mqCoarse.removeEventListener('change', update);
    };
  }, []);

  return simplified;
}
