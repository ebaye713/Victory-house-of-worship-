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
  activeAlertBanner: { title: string; serviceId: string } | null;
  dismissAlertBanner: () => void;
  subscribePreselect: SubscribeInterestId | null;
  requestSubscribeWithInterest: (interest: SubscribeInterestId) => void;
  clearSubscribePreselect: () => void;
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
  } | null>(null);
  const [subscribePreselect, setSubscribePreselect] =
    useState<SubscribeInterestId | null>(null);

  const providerConfigured = isPushProviderConfigured();

  // Register PWA service worker once on load
  useEffect(() => {
    void registerSiteServiceWorker();
  }, []);

  // Re-check live window every second when real schedule times exist, or every 30s otherwise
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

  // Trigger honest in-site alert ONLY when a real service window is active (never fake times)
  useEffect(() => {
    if (!liveStatus.hasRealSchedule || !liveStatus.activeService) return;
    const svc = liveStatus.activeService;
    const todayKey = new Date(nowMs).toISOString().slice(0, 10);
    const dedupeKey = `live-window-${svc.id}-${todayKey}`;
    if (hasAlertFired(dedupeKey)) return;

    markAlertFired(dedupeKey);
    setActiveAlertBanner({
      title: `${svc.title} is starting. Join live.`,
      serviceId: svc.id,
    });
    showToast('Service is starting. Join live.', 'info');
  }, [liveStatus.hasRealSchedule, liveStatus.activeService, nowMs, showToast]);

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
        document
          .getElementById('subscribe')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    },
    [],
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
