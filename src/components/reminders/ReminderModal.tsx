import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  Calendar,
  Check,
  Clock,
  Mail,
  MessageCircle,
  Share,
  Smartphone,
  Trash2,
  Volume2,
  VolumeX,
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
  formatLeadLabel,
  getBrowserNotificationPermission,
  isIOSDevice,
  isStandaloneMode,
  saveReminderPrefs,
  sendLocalTestNotification,
  subscribeToSiteAlerts,
  unsubscribeFromSiteAlerts,
  type LeadOffsetMinutes,
} from '../../lib/pushAdapter';
import { playSingleChimeTest, unlockChimeAudio } from '../../lib/ringAudio';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { PlaceholderText } from '../ui/PlaceholderText';
import { useToast } from '../ui/Toast';

const LEAD_OPTIONS: { value: LeadOffsetMinutes; label: string }[] = [
  { value: 0, label: 'At service time' },
  { value: 15, label: '15 min before' },
  { value: 60, label: '1 hour before' },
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
    scheduleTestInOneMinute,
    liveStatus,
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
  const [ringSound, setRingSound] = useState<boolean>(
    reminderPrefs?.ringSound ?? true,
  );
  const [consentChecked, setConsentChecked] = useState(false);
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
    setConsentChecked(false);
    setRingSound(reminderPrefs?.ringSound ?? true);
    if (preselectedServiceId && !reminderPrefs?.subscribed) {
      setSelectedIds((prev) =>
        prev.includes(preselectedServiceId) ? prev : [...prev, preselectedServiceId],
      );
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeReminderModal();
      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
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
  }, [
    reminderModalOpen,
    preselectedServiceId,
    reminderPrefs?.subscribed,
    reminderPrefs?.ringSound,
    closeReminderModal,
  ]);

  const toggleService = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleToggleRingSound = () => {
    const next = !ringSound;
    setRingSound(next);
    if (reminderPrefs) {
      const updated = { ...reminderPrefs, ringSound: next, updatedAt: new Date().toISOString() };
      saveReminderPrefs(updated);
      setReminderPrefsState(updated);
    }
  };

  const handleTestRing = async () => {
    const ok = await playSingleChimeTest();
    if (ok) {
      showToast('Playing test chime.');
    } else {
      showToast('Turn up your device volume to hear the chime.', 'info');
    }
  };

  const handleEnableAlerts = async () => {
    if (!consentChecked) return;
    if (selectedIds.length === 0) {
      showToast('Please select at least one service first.', 'error');
      return;
    }
    setSubmitting(true);
    // Unlock chime playback directly inside the user gesture
    await unlockChimeAudio();
    const result = await subscribeToSiteAlerts(
      selectedIds,
      leadMinutes,
      allServiceIds,
      ringSound,
    );
    setPermission(result.permission);
    setSubmitting(false);

    if (result.ok) {
      setReminderPrefsState({
        subscribed: true,
        consentAccepted: true,
        providerConnected: result.providerConnected,
        serviceIds: selectedIds,
        leadMinutes,
        ringSound,
        updatedAt: new Date().toISOString(),
      });
      setJustSubscribed(true);
      showToast(
        result.providerConnected
          ? 'Service alerts turned on from this site.'
          : 'Local reminders saved for Africa/Lagos time.',
      );
    } else if (result.permission === 'denied') {
      showToast('Notifications are blocked in your browser settings.', 'error');
    } else {
      showToast('Alerts are being set up. Use the options below.', 'info');
    }
  };

  const handleTurnOff = async () => {
    await unsubscribeFromSiteAlerts(allServiceIds);
    setReminderPrefsState(null);
    setJustSubscribed(false);
    setConsentChecked(false);
    showToast('Service alerts turned off.', 'info');
  };

  const handleTestAlert = async () => {
    await unlockChimeAudio();
    const firstSvc = serviceSchedule.find((s) => selectedIds.includes(s.id));
    const outcome = await sendLocalTestNotification(
      firstSvc?.title && !isPlaceholderValue(firstSvc.title)
        ? firstSvc.title
        : 'Upcoming Service',
      leadMinutes,
      liveStatus.isLive,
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

  const handleTestInOneMinute = async () => {
    await unlockChimeAudio();
    const firstSvc = serviceSchedule.find((s) => selectedIds.includes(s.id)) ?? serviceSchedule[0];
    const title =
      firstSvc?.title && !isPlaceholderValue(firstSvc.title)
        ? firstSvc.title
        : 'Upcoming Service';
    await scheduleTestInOneMinute(firstSvc?.id ?? 'test-service', title, ringSound);
  };

  const handleDownloadIcs = () => {
    if (!primaryCalendarService) return;
    const ok = downloadServiceIcs(primaryCalendarService, leadMinutes || 15);
    if (ok) showToast('Calendar reminder (.ics) downloaded.');
  };

  const whatsappReminderHref = !isPlaceholderValue(
    siteConfig.notifications.whatsappChannelUrl,
  )
    ? siteConfig.notifications.whatsappChannelUrl
    : buildWhatsAppUrl(
        `Hello ${siteConfig.name}, please add me to service reminders so I never miss a gathering or live stream.`,
      );

  const ringControls = (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#070B14]/65 px-4 py-3">
      <button
        type="button"
        role="switch"
        aria-checked={ringSound}
        onClick={handleToggleRingSound}
        className="inline-flex min-h-[38px] items-center gap-2.5 text-xs font-semibold text-[#F7F5F0]"
      >
        {ringSound ? (
          <Volume2 className="h-4 w-4 text-[#C9A45C]" aria-hidden="true" />
        ) : (
          <VolumeX className="h-4 w-4 text-[#A8B0C2]" aria-hidden="true" />
        )}
        <span>Ring sound: {ringSound ? 'On' : 'Off'}</span>
      </button>

      <button
        type="button"
        onClick={() => void handleTestRing()}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#C9A45C]/45 px-4 py-1.5 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
      >
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Test ring</span>
      </button>
    </div>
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
          className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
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
                <span>Site Service Alerts</span>
              </p>
              <h2
                id="reminder-modal-title"
                className="mt-2 font-serif text-3xl font-medium text-[#F7F5F0] md:text-4xl"
              >
                Never miss a service
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A8B0C2]">
                Alerts come directly from {siteConfig.name} with our name and logo — opening
                Live during services, or Services otherwise. Never from YouTube.
              </p>
            </div>

            {iosNeedsInstall && (
              <div className="mt-5 rounded-2xl border border-[#C9A45C]/30 bg-[#121C33]/80 p-4 text-xs leading-relaxed text-[#F7F5F0]/88">
                <p className="inline-flex items-center gap-2 font-semibold text-[#E2C685]">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  <span>iPhone / iPad Notice (iOS 16.4+)</span>
                </p>
                <p className="mt-1.5">
                  On iPhone, add this site to your Home Screen first: tap{' '}
                  <Share className="inline h-3 w-3" aria-hidden="true" /> <strong>Share</strong>{' '}
                  in Safari, then choose <strong>Add to Home Screen</strong>.
                </p>
              </div>
            )}

            {/* Subscribed Success State */}
            {reminderPrefs?.subscribed ? (
              <div className="mt-6 space-y-4 rounded-2xl border border-[#C9A45C]/35 bg-[#070B14]/75 p-6">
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
                      Reminders on
                    </h3>
                    <p className="mt-1 text-sm text-[#F7F5F0]/85">
                      Timing: <strong>{formatLeadLabel(reminderPrefs.leadMinutes)}</strong> for{' '}
                      {reminderPrefs.serviceIds.length} selected{' '}
                      {reminderPrefs.serviceIds.length === 1 ? 'service' : 'services'} (Africa/Lagos).
                    </p>
                    {!reminderPrefs.providerConnected && (
                      <p className="mt-2 text-xs leading-relaxed text-[#E2C685]">
                        Alerts are being set up for exact closed-app delivery. Reminders are saved
                        in IndexedDB and fire while this app is open or revisited within 5 minutes.
                      </p>
                    )}
                  </div>
                </div>

                {ringControls}

                <p className="text-[11px] leading-relaxed text-[#A8B0C2]">
                  When the app is closed, your phone plays its own notification sound. Turn the
                  volume up and allow notifications for this app.
                </p>

                {!liveStatus.hasRealSchedule && (
                  <p className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs text-[#E2C685]">
                    Available once service times are published.
                  </p>
                )}

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleTestAlert()}
                    className="min-h-[44px] rounded-full border border-[#C9A45C]/50 px-5 py-2 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
                  >
                    Send me a test alert
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTestInOneMinute()}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#C9A45C]/50 px-5 py-2 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Test in 1 minute</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setReminderPrefsState({ ...reminderPrefs, subscribed: false })
                    }
                    className="min-h-[44px] rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white/85 hover:bg-white/10"
                  >
                    Edit preferences
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTurnOff()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white/80 hover:bg-white/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Turn off alerts</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                {/* 1. Choose services */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C9A45C]">
                    1. Choose services
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {serviceSchedule.map((svc) => {
                      const checked = selectedIds.includes(svc.id);
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => toggleService(svc.id)}
                          aria-pressed={checked}
                          className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left transition-colors ${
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
                    2. Alert timing
                  </p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
                    {LEAD_OPTIONS.map((opt) => {
                      const active = leadMinutes === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setLeadMinutes(opt.value)}
                          className={`min-h-[44px] rounded-full border px-3 py-2 text-[11px] font-semibold transition-colors sm:text-xs ${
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

                {/* Ring sound toggle & Test ring */}
                {ringControls}

                {/* 3. Required consent checkbox (unticked by default) */}
                <div className="rounded-2xl border border-[#C9A45C]/25 bg-[#070B14]/65 p-4">
                  <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[#F7F5F0]/90">
                    <input
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => setConsentChecked(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#C9A45C]"
                    />
                    <span>
                      I agree to receive service alerts from Victory House of Worship
                      International on this device.
                    </span>
                  </label>
                  <p className="mt-2 pl-7 text-[11px] text-[#A8B0C2]">
                    When the app is closed, your phone plays its own notification sound. Turn
                    the volume up and allow notifications for this app.
                  </p>
                </div>

                {/* Permission state feedback */}
                {permission === 'denied' && (
                  <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-100">
                    Notifications are blocked in your browser. Tap the lock icon next to the
                    address bar, change Notifications to <strong>Allow</strong>, and try again.
                  </div>
                )}
                {permission === 'unsupported' && (
                  <div className="rounded-2xl border border-white/15 bg-white/5 p-3.5 text-xs text-[#A8B0C2]">
                    This browser does not support system alerts. Use WhatsApp, email, or
                    calendar reminders below.
                  </div>
                )}

                {!providerConfigured && (
                  <p className="text-xs leading-relaxed text-[#E2C685]/90">
                    Alerts are being set up for closed-app delivery. Reminders are stored on this
                    device and ring while this app is open.
                  </p>
                )}

                {!liveStatus.hasRealSchedule && (
                  <p className="text-xs text-[#A8B0C2]">
                    Automatic scheduling: <strong>Available once service times are published.</strong>
                  </p>
                )}

                {/* Primary Turn on alerts button — disabled until consent is checked */}
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={!consentChecked || submitting || permission === 'unsupported'}
                    onClick={() => void handleEnableAlerts()}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#C9A45C] px-6 py-3 text-sm font-bold text-[#070B14] transition-opacity hover:bg-[#E2C685] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Bell className="h-4 w-4" aria-hidden="true" />
                    <span>{submitting ? 'Enabling...' : 'Turn on alerts'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTestAlert()}
                    className="min-h-[48px] rounded-full border border-[#C9A45C]/45 px-5 py-3 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
                  >
                    Send me a test alert
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleTestInOneMinute()}
                    className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-[#C9A45C]/45 px-5 py-3 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Test in 1 minute</span>
                  </button>
                </div>

                {/* Secondary honest alternatives */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={whatsappReminderHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/18 px-4 py-1.5 text-xs font-semibold text-white/85 hover:border-[#C9A45C]/50"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WhatsApp reminders</span>
                  </a>
                  {primaryCalendarService ? (
                    <>
                      <button
                        type="button"
                        onClick={handleDownloadIcs}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/18 px-4 py-1.5 text-xs font-semibold text-white/85 hover:border-[#C9A45C]/50"
                      >
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>.ics reminder</span>
                      </button>
                      <a
                        href={buildGoogleCalendarUrl(primaryCalendarService) ?? '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/18 px-4 py-1.5 text-xs font-semibold text-white/85 hover:border-[#C9A45C]/50"
                      >
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Google Calendar</span>
                      </a>
                    </>
                  ) : (
                    <span className="inline-flex min-h-[42px] items-center gap-1.5 px-2 text-[11px] text-[#A8B0C2]">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Calendar ready once times are published</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => requestSubscribeWithInterest('service-updates')}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/18 px-4 py-1.5 text-xs font-semibold text-white/85 hover:border-[#C9A45C]/50"
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Email updates</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
