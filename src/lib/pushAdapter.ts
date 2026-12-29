import { serviceSchedule } from '../data/content';
import { siteConfig } from '../data/siteConfig';
import {
  clearAllRemindersDb,
  getFiredKeysFromDb,
  getStoredPrefsFromDb,
  markFiredKeyInDb,
  replaceRecurringReminders,
  saveStoredPrefsToDb,
} from './remindersDb';
import { buildRecurringReminderRecords } from './reminderScheduler';

/**
 * Web Push Provider Adapter (OneSignal default) + IndexedDB local scheduler integration.
 */

export type LeadOffsetMinutes = 0 | 15 | 60;

export interface ReminderPreferences {
  subscribed: boolean;
  consentAccepted: boolean;
  providerConnected: boolean;
  serviceIds: string[];
  leadMinutes: LeadOffsetMinutes;
  ringSound?: boolean;
  updatedAt: string;
}

const STORAGE_KEY = 'vhwi_service_reminders_v2';
const DEDUPE_KEY = 'vhwi_fired_alerts_v2';
const VIBRATE_PATTERN = [400, 180, 400, 180, 600];

interface OneSignalWindow {
  OneSignalDeferred?: Array<(oneSignal: OneSignalInstance) => void>;
  OneSignal?: OneSignalInstance;
}

interface OneSignalInstance {
  init: (config: Record<string, unknown>) => Promise<void>;
  Notifications: {
    requestPermission: () => Promise<void>;
    permission: boolean;
  };
  User: {
    addTags: (tags: Record<string, string>) => Promise<void>;
    removeTags: (keys: string[]) => Promise<void>;
    PushSubscription: {
      optIn: () => Promise<void>;
      optOut: () => Promise<void>;
      optedIn?: boolean;
    };
  };
}

let oneSignalInitialized = false;

export function isPushProviderConfigured(): boolean {
  return Boolean(
    siteConfig.notifications.enabled &&
      siteConfig.notifications.pushProvider === 'onesignal' &&
      siteConfig.notifications.pushAppId.trim().length > 6,
  );
}

export function getBrowserNotificationPermission():
  | 'default'
  | 'granted'
  | 'denied'
  | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export function isIOSDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function loadReminderPrefs(): ReminderPreferences | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ReminderPreferences;
  } catch {
    return null;
  }
}

export async function loadReminderPrefsAsync(): Promise<ReminderPreferences | null> {
  const fromDb = await getStoredPrefsFromDb();
  if (fromDb) return fromDb;
  return loadReminderPrefs();
}

export function saveReminderPrefs(prefs: ReminderPreferences): void {
  const normalized: ReminderPreferences = {
    ...prefs,
    ringSound: prefs.ringSound ?? true,
  };
  void saveStoredPrefsToDb(normalized);
  if (normalized.subscribed) {
    const records = buildRecurringReminderRecords(
      serviceSchedule,
      normalized.serviceIds,
      normalized.leadMinutes,
      normalized.ringSound ?? true,
    );
    void replaceRecurringReminders(records);
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Storage unavailable; IndexedDB still holds the record
  }
}

export function clearReminderPrefs(): void {
  void clearAllRemindersDb();
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function hasAlertFired(alertKey: string): boolean {
  try {
    const raw = window.localStorage.getItem(DEDUPE_KEY);
    if (!raw) return false;
    const list = JSON.parse(raw) as string[];
    return list.includes(alertKey);
  } catch {
    return false;
  }
}

export async function hasAlertFiredAsync(alertKey: string): Promise<boolean> {
  const dbKeys = await getFiredKeysFromDb();
  if (dbKeys.includes(alertKey)) return true;
  return hasAlertFired(alertKey);
}

export function markAlertFired(alertKey: string): void {
  void markFiredKeyInDb(alertKey);
  try {
    const raw = window.localStorage.getItem(DEDUPE_KEY);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    const next = [...new Set([...list, alertKey])].slice(-80);
    window.localStorage.setItem(DEDUPE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

export async function registerSiteServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    // Register Periodic Background Sync as a best-effort extra where supported
    const withPeriodic = reg as ServiceWorkerRegistration & {
      periodicSync?: {
        register: (tag: string, options: { minInterval: number }) => Promise<void>;
      };
    };
    if (withPeriodic.periodicSync?.register) {
      try {
        await withPeriodic.periodicSync.register('vhwi-service-alert-check', {
          minInterval: 15 * 60 * 1000,
        });
      } catch {
        // Permission or browser policy declined periodic sync; best-effort only
      }
    }
    return reg;
  } catch {
    return null;
  }
}

async function ensureOneSignalLoaded(): Promise<OneSignalInstance | null> {
  if (!isPushProviderConfigured()) return null;
  const win = window as unknown as OneSignalWindow;

  if (!oneSignalInitialized) {
    oneSignalInitialized = true;
    win.OneSignalDeferred = win.OneSignalDeferred || [];
    const script = document.createElement('script');
    script.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
    script.defer = true;
    document.head.appendChild(script);
  }

  return new Promise((resolve) => {
    const timeout = window.setTimeout(() => resolve(null), 8000);
    win.OneSignalDeferred = win.OneSignalDeferred || [];
    win.OneSignalDeferred.push(async (oneSignal) => {
      try {
        await oneSignal.init({
          appId: siteConfig.notifications.pushAppId.trim(),
          serviceWorkerPath: 'sw.js',
          serviceWorkerParam: { scope: '/' },
          notifyButton: { enable: false },
          allowLocalhostAsSecureOrigin: true,
        });
        window.clearTimeout(timeout);
        resolve(oneSignal);
      } catch {
        window.clearTimeout(timeout);
        resolve(null);
      }
    });
  });
}

export async function subscribeToSiteAlerts(
  serviceIds: string[],
  leadMinutes: LeadOffsetMinutes,
  allServiceIds: string[],
  ringSound = true,
): Promise<{
  ok: boolean;
  providerConnected: boolean;
  permission: 'default' | 'granted' | 'denied' | 'unsupported';
  reason?: string;
}> {
  // Ask for notification permission ONLY from this explicit user gesture after consent is checked
  if (!isPushProviderConfigured()) {
    const currentPerm = getBrowserNotificationPermission();
    let finalPerm = currentPerm;
    if (currentPerm === 'default') {
      try {
        finalPerm = await Notification.requestPermission();
      } catch {
        finalPerm = 'denied';
      }
    }
    if (finalPerm === 'granted') {
      const prefs: ReminderPreferences = {
        subscribed: true,
        consentAccepted: true,
        providerConnected: false,
        serviceIds,
        leadMinutes,
        ringSound,
        updatedAt: new Date().toISOString(),
      };
      saveReminderPrefs(prefs);
      void registerSiteServiceWorker();
      return {
        ok: true,
        providerConnected: false,
        permission: 'granted',
        reason: 'local-only',
      };
    }
    return {
      ok: false,
      providerConnected: false,
      permission: finalPerm,
      reason: 'provider-not-configured',
    };
  }

  const oneSignal = await ensureOneSignalLoaded();
  if (!oneSignal) {
    return {
      ok: false,
      providerConnected: false,
      permission: getBrowserNotificationPermission(),
      reason: 'sdk-load-failed',
    };
  }

  await oneSignal.Notifications.requestPermission();
  const permission = getBrowserNotificationPermission();
  if (permission !== 'granted') {
    return { ok: false, providerConnected: true, permission };
  }

  await oneSignal.User.PushSubscription.optIn();

  const tags: Record<string, string> = { lead: String(leadMinutes) };
  for (const id of allServiceIds) {
    tags[`service_${id}`] = serviceIds.includes(id) ? 'true' : 'false';
  }
  await oneSignal.User.addTags(tags);

  saveReminderPrefs({
    subscribed: true,
    consentAccepted: true,
    providerConnected: true,
    serviceIds,
    leadMinutes,
    ringSound,
    updatedAt: new Date().toISOString(),
  });

  return { ok: true, providerConnected: true, permission: 'granted' };
}

export async function unsubscribeFromSiteAlerts(
  allServiceIds: string[],
): Promise<void> {
  if (isPushProviderConfigured()) {
    const oneSignal = await ensureOneSignalLoaded();
    if (oneSignal) {
      try {
        await oneSignal.User.removeTags([
          'lead',
          ...allServiceIds.map((id) => `service_${id}`),
        ]);
        await oneSignal.User.PushSubscription.optOut();
      } catch {
        // Ignore remote opt-out error; still clear local state
      }
    }
  }
  clearReminderPrefs();
}

export function formatLeadLabel(minutes: LeadOffsetMinutes): string {
  if (minutes === 0) return 'at service time';
  if (minutes === 15) return '15 min before';
  return '1 hour before';
}

export async function showServiceNotification(
  serviceName: string,
  leadMinutes: LeadOffsetMinutes,
  isLiveNow: boolean,
  tag = 'vhwi-service-alert',
): Promise<'shown' | 'denied' | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }

  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }
  if (permission !== 'granted') {
    return 'denied';
  }

  const timing = isLiveNow ? 'Live now' : formatLeadLabel(leadMinutes);
  const title = `${siteConfig.name} — ${serviceName}`;
  const body = isLiveNow
    ? 'Service is starting. Join Live inside our app.'
    : `Reminder (${timing}): Tap to join live or view service details.`;

  const richOptions = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag,
    renotify: true,
    requireInteraction: true,
    vibrate: VIBRATE_PATTERN,
    actions: [
      { action: 'join-live', title: 'Join Live' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
    data: { url: '/#live' },
  } as NotificationOptions;

  try {
    const reg = await registerSiteServiceWorker();
    if (reg && 'showNotification' in reg) {
      await reg.showNotification(title, richOptions);
      return 'shown';
    }
  } catch {
    // Fallback to window Notification below
  }

  try {
    const note = new Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag,
      requireInteraction: true,
    });
    note.onclick = () => {
      window.focus();
      const target = document.getElementById('live');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      note.close();
    };
    return 'shown';
  } catch {
    return 'unsupported';
  }
}

export async function sendLocalTestNotification(
  serviceName?: string,
  leadMinutes: LeadOffsetMinutes = siteConfig.notifications.defaultOffsetMinutes,
  isLiveNow = false,
): Promise<'shown' | 'denied' | 'unsupported'> {
  return showServiceNotification(
    serviceName || 'Upcoming Worship Service',
    leadMinutes,
    isLiveNow,
    'vhwi-test-alert',
  );
}
