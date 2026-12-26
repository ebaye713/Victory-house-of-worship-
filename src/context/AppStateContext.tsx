import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { serviceSchedule, type SubscribeInterestId } from '../data/content';
import { computeLiveStatus, type LiveStatusInfo } from '../lib/liveUtils';
import {
  hasAlertFired,
  isPushProviderConfigured,
  loadReminderPrefs,
  markAlertFired,
  registerSiteServiceWorker,
  showServiceNotification,
  type ReminderPreferences,
} from '../lib/pushAdapter';
import { useToast } from '../components/ui/Toast';

interface AppStateContextValue {
  liveStatus: LiveStatusInfo;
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
  const [subscribePreselect, setSubscribePreselect] =
    useState<SubscribeInterestId | null>(null);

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

  useEffect(() => {
    if (import.meta.env.PROD) {
      void registerSiteServiceWorker();
      return;
    }
    // In development, clear any stale service worker so fresh edits always load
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
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    const onFocus = () => setNowMs(Date.now());
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const liveStatus = useMemo(() => computeLiveStatus(nowMs), [nowMs]);

  // Trigger honest in-site + local notification ONLY when real schedule windows match
  useEffect(() => {
    if (!liveStatus.hasRealSchedule) return;
    const todayKey = new Date(nowMs).toISOString().slice(0, 10);

    if (liveStatus.activeService) {
      const svc = liveStatus.activeService;
      const dedupeKey = `live-window-${svc.id}-${todayKey}`;
      if (!hasAlertFired(dedupeKey)) {
        markAlertFired(dedupeKey);
        setActiveAlertBanner({
          title: `${svc.title} is live now.`,
          serviceId: svc.id,
          targetId: 'live',
        });
        showToast('Service is live right now. Join inside our site.', 'info');
        if (reminderPrefs?.subscribed && reminderPrefs.serviceIds.includes(svc.id)) {
          void showServiceNotification(svc.title, 0, true, dedupeKey);
        }
      }
      return;
    }

    if (
      reminderPrefs?.subscribed &&
      liveStatus.nextService &&
      liveStatus.nextServiceStartMs
    ) {
      const svc = liveStatus.nextService;
      if (!reminderPrefs.serviceIds.includes(svc.id)) return;
      const leadMs = reminderPrefs.leadMinutes * 60 * 1000;
      const remaining = liveStatus.nextServiceStartMs - nowMs;
      if (remaining > 0 && remaining <= leadMs) {
        const dedupeKey = `lead-${svc.id}-${reminderPrefs.leadMinutes}-${todayKey}`;
        if (!hasAlertFired(dedupeKey)) {
          markAlertFired(dedupeKey);
          setActiveAlertBanner({
            title: `${svc.title} starts soon.`,
            serviceId: svc.id,
            targetId: 'services',
          });
          void showServiceNotification(
            svc.title,
            reminderPrefs.leadMinutes,
            false,
            dedupeKey,
          );
        }
      }
    }
  }, [
    liveStatus.hasRealSchedule,
    liveStatus.activeService,
    liveStatus.nextService,
    liveStatus.nextServiceStartMs,
    nowMs,
    reminderPrefs,
    showToast,
  ]);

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
        scrollToSection('subscribe');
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
      subscribePreselect,
      requestSubscribeWithInterest,
      clearSubscribePreselect,
      scrollToSection,
    }),
    [
      liveStatus,
      nowMs,
      reminderModalOpen,
      openReminderModal,
      closeReminderModal,
      preselectedServiceId,
      reminderPrefs,
      providerConfigured,
      activeAlertBanner,
      dismissAlertBanner,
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
