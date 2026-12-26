import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (online) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[85] inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/45 bg-[#0D1424]/95 px-4 py-2 text-xs font-semibold text-[#E2C685] backdrop-blur-md"
    >
      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      <span>You are offline — showing saved content</span>
    </div>
  );
}
