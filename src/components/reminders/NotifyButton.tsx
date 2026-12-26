import { useEffect, useRef, useState } from 'react';
import { Bell, BellRing } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';

interface NotifyButtonProps {
  serviceId?: string;
  compact?: boolean;
  tone?: 'dark' | 'light';
  className?: string;
}

export function NotifyButton({
  serviceId,
  compact = false,
  tone = 'dark',
  className = '',
}: NotifyButtonProps) {
  const { openReminderModal, reminderPrefs } = useAppState();
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLButtonElement>(null);
  const [rangOnce, setRangOnce] = useState(false);

  const isSubscribed = Boolean(reminderPrefs?.subscribed);

  useEffect(() => {
    if (reduced || rangOnce || isSubscribed) return;
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRangOnce(true);
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced, rangOnce, isSubscribed]);

  const baseStyles = isSubscribed
    ? tone === 'dark'
      ? 'border-[#C9A45C] bg-[#C9A45C] text-[#070B14] hover:bg-[#E2C685]'
      : 'border-[#9E7E41] bg-[#070B14] text-[#E2C685] hover:bg-[#121C33]'
    : tone === 'dark'
      ? 'border-[#C9A45C]/65 bg-[#0D1424]/70 text-[#E2C685] hover:bg-[#C9A45C] hover:text-[#070B14]'
      : 'border-[#9E7E41]/60 bg-transparent text-[#0F141F] hover:bg-[#070B14] hover:text-[#E2C685]';

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => openReminderModal(serviceId)}
      aria-label={isSubscribed ? 'Manage service reminders' : 'Notify me before service'}
      className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide whitespace-nowrap transition-colors ${baseStyles} ${className}`}
    >
      {isSubscribed ? (
        <BellRing className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
      ) : (
        <Bell
          className={`h-3.5 w-3.5 shrink-0 ${
            rangOnce && !reduced ? 'bell-ring-once' : ''
          }`}
          aria-hidden="true"
        />
      )}
      {!compact && (
        <span>{isSubscribed ? 'Reminders on' : 'Notify Me'}</span>
      )}
    </button>
  );
}
