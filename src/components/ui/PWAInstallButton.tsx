import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export function PWAInstallButton({ className = '' }: { className?: string }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/10 px-4 py-2 text-xs font-semibold text-[#E2C685] transition-colors hover:bg-[#C9A45C] hover:text-[#070B14] ${className}`}
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C9A45C]/35 px-4 py-2 text-xs font-semibold text-[#E2C685] transition-colors hover:bg-[#C9A45C]/15 ${className}`}
        >
          <Share className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add to Home</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="relative w-full max-w-sm rounded-3xl border border-[#C9A45C]/30 bg-[#0D1424] p-7 text-[#F7F5F0]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close install guide"
                onClick={() => setShowIOSGuide(false)}
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
              <h3 id="ios-install-title" className="font-serif text-2xl text-[#E2C685]">
                Install on iPhone
              </h3>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#F7F5F0]/85">
                <li>1. Tap the <strong>Share</strong> button in Safari.</li>
                <li>2. Scroll down and select <strong>Add to Home Screen</strong>.</li>
                <li>3. Open Victory House from your Home Screen to enable alerts (iOS 16.4+).</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[44px] w-full rounded-full bg-[#C9A45C] text-sm font-semibold text-[#070B14] hover:bg-[#E2C685]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
