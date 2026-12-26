import { useState } from 'react';
import { X } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';

const DISMISS_KEY = 'vhwi_demo_ribbon_dismissed';

/**
 * Small dismissible "Demo content" ribbon shown ONLY when siteConfig.demoMode === true.
 */
export function DemoRibbon() {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (!siteConfig.demoMode || dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div
      role="status"
      aria-label="Demo content notice"
      className="fixed bottom-4 left-4 z-[68] flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-full border border-[#C9A45C]/45 bg-[#0D1424]/92 px-3.5 py-1.5 text-[11px] font-medium text-[#E2C685] shadow-lg backdrop-blur-md"
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C9A45C]" aria-hidden="true" />
      <span className="truncate">Demo content · Replace in /src/data</span>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss demo content notice"
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#E2C685]/75 hover:bg-white/10 hover:text-white"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
