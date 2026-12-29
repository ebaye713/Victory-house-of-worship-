import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { serviceSchedule, type SubscribeInterestId } from '../data/content';
import { computeLiveStatus, type LiveStatusInfo } from '../lib/liveUtils';
import {
  isPushProviderConfigured,
  loadReminderPrefs,
  loadReminderPrefsAsync,
  markAlertFired,
  hasAlertFiredAsync,
  registerSiteServiceWorker,
  showServiceNotification,
  type ReminderPreferences,
} from '../lib/pushAdapter';
import {
  deleteStoredReminder,
  getAllStoredReminders,
  putStoredReminder,
  replaceRecurringReminders,
  type StoredReminderRecord,
} from '../lib/remindersDb';
import {
  buildEphemeralReminderRecord,
  buildRecurringReminderRecords,
  LATE_ALERT_GRACE_MS,
  MAX_TIMEOUT_MS,
} from '../lib/reminderScheduler';
import { startRingingLoop, stopRinging } from '../lib/ringAudio';
import { useToast } from '../components/ui/Toast';

export interface RingingAlertState {
  id: string;
  serviceId: string;
  title: string;
  ringSound: boolean;
}

interface AppStateContextValue {
  liveStatus: LiveStatusInfo;
  liveTriggeredByAlert: boolean;
  nowMs: number;
  reminderModalOpen: boolean;
  openReminderModal: (preselectServiceId?: string) => void;
  closeReminderModal: () => void;
  preselectedServiceId: string | null;
  reminderPrefs: ReminderPreferences | null;
  setReminderPrefsState: (prefs: ReminderPreferences | null) => void;
  providerConfigured: boolean;
  activeAlertBanner: { title: string; serviceId: string; targetId: 'live' | 'services' } | null;
  dismissAlertBanner: () => void;
  ringingAlert: RingingAlertState | null;
  joinLiveFromAlert: () => void;
  snoozeRingingAlert: () => void;
  stopRingingAlert: () => void;
  scheduleTestInOneMinute: (
    serviceId: string,
    title: string,
    ringSound: boolean,
  ) => Promise<void>;
  subscribePreselect: SubscribeInterestId | null;
  requestSubscribeWithInterest: (interest: SubscribeInterestId) => void;
  clearSubscribePreselect: () => void;
  scrollToSection: (sectionId: string) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | null>(
    null,
  );
  const [reminderPrefs, setReminderPrefsState] =
    useState<ReminderPreferences | null>(() => loadReminderPrefs());
  const [activeAlertBanner, setActiveAlertBanner] = useState<{
    title: string;
    serviceId: string;
    targetId: 'live' | 'services';
  } | null>(null);
  const [ringingAlert, setRingingAlert] = useState<RingingAlertState | null>(null);
  const [liveTriggeredByAlert, setLiveTriggeredByAlert] = useState(false);
  const [subscribePreselect, setSubscribePreselect] =
    useState<SubscribeInterestId | null>(null);

  const timersRef = useRef<number[]>([]);
  const checkRemindersRef = useRef<() => Promise<void>>(async () => undefined);

  const providerConfigured = isPushProviderConfigured();

  const scrollToSection = useCallback((sectionId: string) => {
    const clean = sectionId.replace(/^#/, '');
    const target = document.getElementById(clean);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', `#${clean}`);
    }
  }, []);

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const triggerAlertNow = useCallback(
    (record: StoredReminderRecord) => {
      markAlertFired(record.occurrenceKey);
      setLiveTriggeredByAlert(true);
      setActiveAlertBanner({
        title: `${record.title} is starting.`,
        serviceId: record.serviceId,
        targetId: 'live',
      });
      setRingingAlert({
        id: record.id,
        serviceId: record.serviceId,
        title: record.title,
        ringSound: record.ringSound,
      });
      startRingingLoop({
        soundEnabled: record.ringSound,
        onAutoStop: () => {
          // Audio stops at 30s; overlay stays so user can still tap Join Live or Stop
        },
      });
      void showServiceNotification(
        record.title,
        record.leadMinutes,
        true,
        record.occurrenceKey,
      );
      if (record.isTest || record.isSnooze) {
        void deleteStoredReminder(record.id);
      }
    },
    [],
  );

  const syncAndCheckReminders = useCallback(async () => {
    clearScheduledTimers();

    // Refresh recurring records if user is subscribed
    const activePrefs = await loadReminderPrefsAsync();
    if (activePrefs?.subscribed && activePrefs.serviceIds.length > 0) {
      const recurring = buildRecurringReminderRecords(
        serviceSchedule,
        activePrefs.serviceIds,
        activePrefs.leadMinutes,
        activePrefs.ringSound ?? true,
      );
      await replaceRecurringReminders(recurring);
    }

    const stored = await getAllStoredReminders();
    if (!stored.length) return;

    const now = Date.now();
    for (const record of stored) {
      const alreadyFired = await hasAlertFiredAsync(record.occurrenceKey);
      if (alreadyFired) {
        if (record.isTest || record.isSnooze) {
          await deleteStoredReminder(record.id);
        }
        continue;
      }

      const lateness = now - record.nextTriggerMs;
      if (lateness >= 0 && lateness < LATE_ALERT_GRACE_MS) {
        triggerAlertNow(record);
        continue;
      }

      if (lateness >= LATE_ALERT_GRACE_MS) {
        if (record.isTest || record.isSnooze) {
          await deleteStoredReminder(record.id);
        }
        continue;
      }

      // Future reminder: schedule exact setTimeout (capped at 32-bit timer max)
      const delay = record.nextTriggerMs - now;
      if (delay > 0) {
        const safeDelay = Math.min(delay, MAX_TIMEOUT_MS);
        const timerId = window.setTimeout(() => {
          void checkRemindersRef.current();
        }, safeDelay);
        timersRef.current.push(timerId);
      }
    }
  }, [clearScheduledTimers, triggerAlertNow]);

  useEffect(() => {
    checkRemindersRef.current = syncAndCheckReminders;
  }, [syncAndCheckReminders]);

  // Service worker registration + incoming notification click messages
  useEffect(() => {
    if (import.meta.env.PROD) {
      void registerSiteServiceWorker();
    } else {
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.unregister())))
          .catch(() => undefined);
      }
      if (typeof window !== 'undefined' && 'caches' in window) {
        window.caches
          .keys()
          .then((keys) => Promise.all(keys.map((k) => window.caches.delete(k))))
          .catch(() => undefined);
      }
    }

    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const onSwMessage = (event: MessageEvent) => {
        if (event.data?.type === 'OPEN_LIVE_SECTION') {
          setLiveTriggeredByAlert(true);
          scrollToSection('live');
        }
      };
      navigator.serviceWorker.addEventListener('message', onSwMessage);
      return () => {
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
      };
    }
    return undefined;
  }, [scrollToSection]);

  // Hydrate prefs from IndexedDB on startup
  useEffect(() => {
    let active = true;
    void loadReminderPrefsAsync().then((loaded) => {
      if (active && loaded) setReminderPrefsState(loaded);
    });
    return () => {
      active = false;
    };
  }, []);

  // Re-check reminders on start, prefs change, visibilitychange, focus, and online
  useEffect(() => {
    void syncAndCheckReminders();

    const recheck = () => {
      setNowMs(Date.now());
      void syncAndCheckReminders();
      if (
        typeof navigator !== 'undefined' &&
        navigator.serviceWorker?.controller
      ) {
        navigator.serviceWorker.controller.postMessage({ type: 'CHECK_REMINDERS' });
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') recheck();
    };

    window.addEventListener('focus', recheck);
    window.addEventListener('online', recheck);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearScheduledTimers();
      window.removeEventListener('focus', recheck);
      window.removeEventListener('online', recheck);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reminderPrefs, syncAndCheckReminders, clearScheduledTimers]);

  // Clean up audio loop on unmount
  useEffect(() => {
    return () => stopRinging();
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const liveStatus = useMemo(() => computeLiveStatus(nowMs), [nowMs]);

  const stopRingingAlert = useCallback(() => {
    stopRinging();
    setRingingAlert(null);
  }, []);

  const joinLiveFromAlert = useCallback(() => {
    stopRinging();
    setRingingAlert(null);
    setLiveTriggeredByAlert(true);
    setActiveAlertBanner(null);
    scrollToSection('live');
  }, [scrollToSection]);

  const snoozeRingingAlert = useCallback(() => {
    if (!ringingAlert) return;
    const current = ringingAlert;
    stopRinging();
    setRingingAlert(null);
    const snoozeRecord = buildEphemeralReminderRecord({
      kind: 'snooze',
      serviceId: current.serviceId,
      title: current.title,
      delayMs: 5 * 60 * 1000,
      ringSound: current.ringSound,
    });
    void putStoredReminder(snoozeRecord).then(() => syncAndCheckReminders());
    showToast('Snoozed for 5 minutes.', 'info');
  }, [ringingAlert, syncAndCheckReminders, showToast]);

  const scheduleTestInOneMinute = useCallback(
    async (serviceId: string, title: string, ringSound: boolean) => {
      const testRecord = buildEphemeralReminderRecord({
        kind: 'test',
        serviceId,
        title,
        delayMs: 60 * 1000,
        ringSound,
      });
      await putStoredReminder(testRecord);
      await syncAndCheckReminders();
      showToast('Test alert scheduled — it will fire in 1 minute.');
    },
    [syncAndCheckReminders, showToast],
  );

  const openReminderModal = useCallback((serviceId?: string) => {
    setPreselectedServiceId(serviceId ?? serviceSchedule[0]?.id ?? null);
    setReminderModalOpen(true);
  }, []);

  const closeReminderModal = useCallback(() => {
    setReminderModalOpen(false);
  }, []);

  const dismissAlertBanner = useCallback(() => {
    setActiveAlertBanner(null);
  }, []);

  const requestSubscribeWithInterest = useCallback(
    (interest: SubscribeInterestId) => {
      setSubscribePreselect(interest);
      setReminderModalOpen(false);
      window.setTimeout(() => {
        scrollToSection('contact');
      }, 120);
    },
    [scrollToSection],
  );

  const clearSubscribePreselect = useCallback(() => {
    setSubscribePreselect(null);
  }, []);

  const value = useMemo<AppStateContextValue>(
    () => ({
      liveStatus,
      liveTriggeredByAlert,
      nowMs,
      reminderModalOpen,
      openReminderModal,
      closeReminderModal,
      preselectedServiceId,
      reminderPrefs,
      setReminderPrefsState,
      providerConfigured,
      activeAlertBanner,
      dismissAlertBanner,
      ringingAlert,
      joinLiveFromAlert,
      snoozeRingingAlert,
      stopRingingAlert,
      scheduleTestInOneMinute,
      subscribePreselect,
      requestSubscribeWithInterest,
      clearSubscribePreselect,
      scrollToSection,
    }),
    [
      liveStatus,
      liveTriggeredByAlert,
      nowMs,
      reminderModalOpen,
      openReminderModal,
      closeReminderModal,
      preselectedServiceId,
      reminderPrefs,
      providerConfigured,
      activeAlertBanner,
      dismissAlertBanner,
      ringingAlert,
      joinLiveFromAlert,
      snoozeRingingAlert,
      stopRingingAlert,
      scheduleTestInOneMinute,
      subscribePreselect,
      requestSubscribeWithInterest,
      clearSubscribePreselect,
      scrollToSection,
    ],
  );

  return (
    <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
  );
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
}
