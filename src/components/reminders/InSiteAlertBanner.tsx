import { Radio, X } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';

export function InSiteAlertBanner() {
  const { activeAlertBanner, dismissAlertBanner, scrollToSection } = useAppState();
  const reduced = useReducedMotionPref();

  if (!activeAlertBanner) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-4 right-4 top-20 z-[65] mx-auto flex max-w-2xl items-center justify-between gap-4 rounded-full border border-[#C9A45C]/55 bg-[#0D1424]/95 px-5 py-3 text-[#F7F5F0] backdrop-blur-xl"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          {!reduced && (
            <span className="live-dot-pulse absolute inset-0 rounded-full bg-red-500" />
          )}
          <span className="relative h-2.5 w-2.5 rounded-full bg-red-500" />
        </span>
        <p className="truncate text-xs font-semibold sm:text-sm">
          {activeAlertBanner.title}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => {
            scrollToSection(activeAlertBanner.targetId);
            dismissAlertBanner();
          }}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#C9A45C] px-4 py-1.5 text-xs font-semibold text-[#070B14] hover:bg-[#E2C685]"
        >
          <Radio className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{activeAlertBanner.targetId === 'live' ? 'Join Live' : 'View Services'}</span>
        </button>
        <button
          type="button"
          onClick={dismissAlertBanner}
          aria-label="Dismiss service alert"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white/75 hover:bg-white/10"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
