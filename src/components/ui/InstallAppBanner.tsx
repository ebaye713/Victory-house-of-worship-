import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { InstallGuideModal } from './PWAInstallButton';

const SHOW_DELAY_MS = 20_000;

export function InstallAppBanner() {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    bannerDismissed,
    dismissBanner,
    install,
  } = usePWAInstall();
  const [readyToShow, setReadyToShow] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (isInstalled || bannerDismissed) {
      setReadyToShow(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setReadyToShow(true);
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [isInstalled, bannerDismissed]);

  if (isInstalled || (bannerDismissed && !showGuide)) return null;

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {readyToShow && !bannerDismissed && (
        <div
          role="dialog"
          aria-label="Install this app"
          className="fixed bottom-4 left-4 right-4 z-[84] mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#C9A45C]/45 bg-[#0D1424]/95 px-4 py-3 text-[#F7F5F0] backdrop-blur-xl"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#E2C685]">Install this app</p>
            <p className="truncate text-xs text-[#A8B0C2]">
              Quick access &amp; offline reading for Victory House.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#C9A45C] px-4 py-1.5 text-xs font-bold text-[#070B14] hover:bg-[#E2C685]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Install</span>
            </button>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss install prompt"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/75 hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {showGuide && (
        <InstallGuideModal
          isIOS={isIOS}
          onClose={() => {
            setShowGuide(false);
            dismissBanner();
          }}
        />
      )}
    </>
  );
}
