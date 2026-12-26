import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Calendar,
  Check,
  Mail,
  MessageCircle,
  Share,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { serviceSchedule } from '../../data/content';
import {
  buildWhatsAppUrl,
  isPlaceholderValue,
  siteConfig,
} from '../../data/siteConfig';
import { useAppState } from '../../context/AppStateContext';
import {
  buildGoogleCalendarUrl,
  canExportCalendar,
  downloadServiceIcs,
} from '../../lib/calendarUtils';
import {
  getBrowserNotificationPermission,
  isIOSDevice,
  isStandaloneMode,
  sendLocalTestNotification,
  subscribeToSiteAlerts,
  unsubscribeFromSiteAlerts,
  type LeadOffsetMinutes,
} from '../../lib/pushAdapter';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { PlaceholderText } from '../ui/PlaceholderText';
import { useToast } from '../ui/Toast';

const LEAD_OPTIONS: { value: LeadOffsetMinutes; label: string }[] = [
  { value: 15, label: '15 minutes' },
  { value: 60, label: '1 hour' },
  { value: 1440, label: '1 day' },
];

export function ReminderModal() {
  const {
    reminderModalOpen,
    closeReminderModal,
    preselectedServiceId,
    reminderPrefs,
    setReminderPrefsState,
    providerConfigured,
    requestSubscribeWithInterest,
  } = useAppState();
  const { showToast } = useToast();

  const dialogRef = useRef<HTMLDivElement>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    reminderPrefs?.serviceIds?.length
      ? reminderPrefs.serviceIds
      : serviceSchedule.map((s) => s.id),
  );
  const [leadMinutes, setLeadMinutes] = useState<LeadOffsetMinutes>(
    reminderPrefs?.leadMinutes ?? siteConfig.notifications.defaultOffsetMinutes,
  );
  const [permission, setPermission] = useState(() =>
    getBrowserNotificationPermission(),
  );
  const [submitting, setSubmitting] = useState(false);
  const [justSubscribed, setJustSubscribed] = useState(false);

  const iosNeedsInstall = isIOSDevice() && !isStandaloneMode();
  const allServiceIds = serviceSchedule.map((s) => s.id);
  const primaryCalendarService =
    serviceSchedule.find((s) => selectedIds.includes(s.id) && canExportCalendar(s)) ??
    serviceSchedule.find((s) => canExportCalendar(s)) ??
    null;

  useEffect(() => {
    if (!reminderModalOpen) return;
    setPermission(getBrowserNotificationPermission());
    setJustSubscribed(false);
    if (preselectedServiceId && !reminderPrefs?.subscribed) {
      setSelectedIds((prev) =>
        prev.includes(preselectedServiceId) ? prev : [...prev, preselectedServiceId],
      );
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeReminderModal();
      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reminderModalOpen, preselectedServiceId, reminderPrefs?.subscribed, closeReminderModal]);

  const toggleService = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleEnableAlerts = async () => {
    if (selectedIds.length === 0) {
      showToast('Please select at least one service first.', 'error');
      return;
    }
    setSubmitting(true);
    const result = await subscribeToSiteAlerts(selectedIds, leadMinutes, allServiceIds);
    setPermission(result.permission);
    setSubmitting(false);

    if (result.ok && result.providerConnected) {
      setReminderPrefsState({
        subscribed: true,
        providerConnected: true,
        serviceIds: selectedIds,
        leadMinutes,
        updatedAt: new Date().toISOString(),
      });
      setJustSubscribed(true);
      showToast('Service alerts turned on from this site.');
    } else if (result.permission === 'denied') {
      showToast('Notifications are blocked in your browser settings.', 'error');
    } else if (result.reason === 'provider-not-configured') {
      showToast('Push alerts are still being set up. Use the alternatives below.', 'info');
    }
  };

  const handleTurnOff = async () => {
    await unsubscribeFromSiteAlerts(allServiceIds);
    setReminderPrefsState(null);
    setJustSubscribed(false);
    showToast('Service reminders turned off.', 'info');
  };

  const handleTestAlert = async () => {
    const firstSvc = serviceSchedule.find((s) => selectedIds.includes(s.id));
    const outcome = await sendLocalTestNotification(
      firstSvc?.title && !isPlaceholderValue(firstSvc.title)
        ? firstSvc.title
        : siteConfig.name,
      leadMinutes,
    );
    setPermission(getBrowserNotificationPermission());
    if (outcome === 'shown') {
      showToast('Test alert sent — check your notifications.');
    } else if (outcome === 'denied') {
      showToast('Allow notifications in your browser settings to preview.', 'error');
    } else {
      showToast('This browser does not support system notifications.', 'info');
    }
  };

  const handleDownloadIcs = () => {
    if (!primaryCalendarService) return;
    const ok = downloadServiceIcs(primaryCalendarService, leadMinutes);
    if (ok) showToast('Calendar reminder (.ics) downloaded.');
  };

  const whatsappReminderHref = !isPlaceholderValue(
    siteConfig.notifications.whatsappChannelUrl,
  )
    ? siteConfig.notifications.whatsappChannelUrl
    : buildWhatsAppUrl(
        `Hello ${siteConfig.name}, please add me to service reminders so I never miss a gathering or live stream.`,
      );

  return (
    <AnimatePresence>
      {reminderModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={closeReminderModal}
          className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-black/78 p-4 backdrop-blur-md"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reminder-modal-title"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-xl rounded-[2rem] border border-[#C9A45C]/30 bg-[#0D1424] p-6 text-[#F7F5F0] sm:p-8"
          >
            <button
              type="button"
              onClick={closeReminderModal}
              aria-label="Close reminders dialog"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="pr-10">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Service Reminders</span>
              </p>
              <h2
                id="reminder-modal-title"
                className="mt-2 font-serif text-3xl font-medium text-[#F7F5F0] md:text-4xl"
              >
                Never miss a service
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A8B0C2]">
                Alerts come directly from {siteConfig.name} and open our on-site Watch Live
                page — never YouTube&apos;s notification system.
              </p>
            </div>

            {iosNeedsInstall && (
              <div className="mt-5 rounded-2xl border border-[#C9A45C]/30 bg-[#121C33]/80 p-4 text-xs leading-relaxed text-[#F7F5F0]/88">
                <p className="inline-flex items-center gap-2 font-semibold text-[#E2C685]">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  <span>iPhone / iPad Notice (iOS 16.4+)</span>
                </p>
                <p className="mt-1.5">
                  On iOS, web alerts require adding this site to your Home Screen first: tap{' '}
                  <Share className="inline h-3 w-3" aria-hidden="true" /> <strong>Share</strong>{' '}
                  in Safari, then choose <strong>Add to Home Screen</strong>.
                </p>
              </div>
            )}

            {/* Subscribed Success State (only shown when push provider confirmed) */}
            {reminderPrefs?.subscribed && reminderPrefs.providerConnected ? (
              <div className="mt-6 space-y-5 rounded-2xl border border-[#C9A45C]/35 bg-[#070B14]/70 p-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C9A45C] text-[#070B14]">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.8">
                      <motion.path
                        d="M5 13l4 4L19 7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={justSubscribed ? { pathLength: 0 } : { pathLength: 1 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                      />
                    </svg>
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#E2C685]">
                      Reminders are active
                    </h3>
                    <p className="mt-1 text-sm text-[#F7F5F0]/85">
                      You&apos;ll receive alerts from Victory House of Worship International
                      before the services you chose ({reminderPrefs.leadMinutes === 1440 ? '1 day' : reminderPrefs.leadMinutes === 60 ? '1 hour' : '15 minutes'} prior).
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void handleTestAlert()}
                    className="min-h-[44px] rounded-full border border-[#C9A45C]/50 px-5 py-2 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
                  >
                    Send me a test alert
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTurnOff()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white/80 hover:bg-white/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Turn off reminders</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-6">
                {/* 1. Choose services */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A45C]">
                    1. Choose services
                  </p>
                  <div className="mt-3 space-y-2">
                    {serviceSchedule.map((svc) => {
                      const checked = selectedIds.includes(svc.id);
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => toggleService(svc.id)}
                          aria-pressed={checked}
                          className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                            checked
                              ? 'border-[#C9A45C] bg-[#C9A45C]/12 text-[#F7F5F0]'
                              : 'border-white/12 bg-white/[0.03] text-[#A8B0C2] hover:border-white/25'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold">
                              <PlaceholderText>{svc.title}</PlaceholderText>
                            </p>
                            <p className="text-xs text-[#A8B0C2]">
                              <PlaceholderText>{svc.day}</PlaceholderText> ·{' '}
                              <PlaceholderText>{svc.timePlaceholder}</PlaceholderText>
                            </p>
                          </div>
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              checked
                                ? 'border-[#C9A45C] bg-[#C9A45C] text-[#070B14]'
                                : 'border-white/30'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Lead time */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A45C]">
                    2. Alert me before service
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {LEAD_OPTIONS.map((opt) => {
                      const active = leadMinutes === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setLeadMinutes(opt.value)}
                          className={`min-h-[44px] rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${
                            active
                              ? 'border-[#C9A45C] bg-[#C9A45C] text-[#070B14]'
                              : 'border-white/18 text-white/80 hover:border-[#C9A45C]/50'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Permission feedback */}
                {permission === 'denied' && (
                  <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100">
                    Notifications are currently blocked by your browser. Click the lock or
                    tune icon beside the address bar, set Notifications to <strong>Allow</strong>,
                    and try again.
                  </div>
                )}
                {permission === 'unsupported' && (
                  <div className="rounded-2xl border border-white/15 bg-white/5 p-4 text-xs leading-relaxed text-[#A8B0C2]">
                    Your current browser does not support system push alerts. Use the calendar,
                    WhatsApp, or email alternatives below.
                  </div>
                )}

                {/* Primary action when provider IS configured */}
                {providerConfigured ? (
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleEnableAlerts()}
                      className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#C9A45C] px-6 py-3 text-sm font-semibold text-[#070B14] transition-colors hover:bg-[#E2C685] disabled:opacity-60"
                    >
                      <Bell className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {submitting ? 'Connecting...' : 'Turn on alerts from this site'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleTestAlert()}
                      className="min-h-[48px] rounded-full border border-white/25 px-5 py-3 text-xs font-semibold text-white/85 hover:bg-white/10"
                    >
                      Send me a test alert
                    </button>
                  </div>
                ) : (
                  /* Honest unconfigured provider state with working alternatives */
                  <div className="space-y-4 rounded-2xl border border-[#C9A45C]/30 bg-[#070B14]/75 p-5">
                    <div>
                      <p className="font-display text-sm font-bold text-[#E2C685]">
                        Alerts are being set up
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#A8B0C2]">
                        Closed-browser push alerts require connecting the church&apos;s push
                        app ID in <code className="text-[#E2C685]">siteConfig.ts</code>. We will
                        never claim alerts are scheduled when they are not. Until then, these
                        options work today:
                      </p>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => void handleTestAlert()}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#C9A45C]/50 px-4 py-2 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
                      >
                        <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Send me a test alert</span>
                      </button>

                      <a
                        href={whatsappReminderHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#C9A45C] px-4 py-2 text-xs font-semibold text-[#070B14] hover:bg-[#E2C685]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>WhatsApp reminders</span>
                      </a>

                      {primaryCalendarService ? (
                        <>
                          <button
                            type="button"
                            onClick={handleDownloadIcs}
                            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/90 hover:bg-white/10"
                          >
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Download .ics calendar</span>
                          </button>
                          <a
                            href={buildGoogleCalendarUrl(primaryCalendarService) ?? '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/90 hover:bg-white/10"
                          >
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add to Google Calendar</span>
                          </a>
                        </>
                      ) : (
                        <div className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/12 px-4 py-2 text-[11px] text-[#A8B0C2]">
                          <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Calendar available once times are published</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => requestSubscribeWithInterest('service-updates')}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/90 hover:bg-white/10"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Email service updates</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
