import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export function InstallGuideModal({
  isIOS,
  onClose,
}: {
  isIOS: boolean;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-guide-title"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-3xl border border-[#C9A45C]/30 bg-[#0D1424] p-7 text-left text-[#F7F5F0]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          aria-label="Close install guide"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>

        {isIOS ? (
          <>
            <h3 id="install-guide-title" className="font-serif text-2xl text-[#E2C685]">
              Install on iPhone
            </h3>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#F7F5F0]/85">
              <li>
                1. Tap{' '}
                <Share className="inline h-3.5 w-3.5 text-[#E2C685]" aria-hidden="true" />{' '}
                <strong>Share</strong> in Safari.
              </li>
              <li>
                2. Tap <strong>Add to Home Screen</strong>.
              </li>
              <li>
                3. Open Victory House from your Home Screen to use offline and turn on alerts.
              </li>
            </ol>
          </>
        ) : (
          <>
            <h3 id="install-guide-title" className="font-serif text-2xl text-[#E2C685]">
              Install This App
            </h3>
            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-[#F7F5F0]/85">
              <li>1. Open your browser menu (the three dots or share icon).</li>
              <li>
                2. Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
              </li>
              <li>3. Confirm to launch Victory House straight from your device.</li>
            </ol>
          </>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 min-h-[44px] w-full rounded-full bg-[#C9A45C] text-sm font-semibold text-[#070B14] hover:bg-[#E2C685]"
        >
          Got it
        </button>
      </div>
    </div>
  );
}

export function PWAInstallButton({ className = '' }: { className?: string }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        className={`inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C9A45C]/40 bg-[#C9A45C]/10 px-4 py-2 text-xs font-semibold text-[#E2C685] transition-colors hover:bg-[#C9A45C] hover:text-[#070B14] ${className}`}
      >
        {isIOS && !isInstallable ? (
          <Share className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>Install App</span>
      </button>

      {showGuide && (
        <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuide(false)} />
      )}
    </>
  );
}
