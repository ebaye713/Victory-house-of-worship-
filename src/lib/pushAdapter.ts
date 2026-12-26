import { siteConfig } from '../data/siteConfig';

/**
 * Web Push Provider Adapter (OneSignal default)
 *
 * HOW CLOSED-BROWSER SITE PUSH WORKS:
 * 1. A static frontend cannot wake a closed browser on its own.
 * 2. When `siteConfig.notifications.pushProvider === 'onesignal'` and `pushAppId`
 *    is set to your PUBLIC OneSignal App ID (never REST API keys!), this adapter
 *    loads OneSignal's Web SDK v16 dynamically on user interaction.
 * 3. Chosen services and lead time (15, 60, 1440 minutes) are saved as OneSignal
 *    user tags: e.g. `service_sunday-worship=true`, `lead=60`.
 * 4. From the OneSignal dashboard, church admins schedule recurring notifications
 *    targeting those tagged segments, linking to `/live`.
 * 5. When no provider is configured yet, this adapter honestly reports
 *    `isProviderConfigured() === false` and supports local in-site notifications
 *    and immediate test alerts via the browser Notification API / service worker.
 */

export type LeadOffsetMinutes = 15 | 60 | 1440;

export interface ReminderPreferences {
  subscribed: boolean;
  providerConnected: boolean;
  serviceIds: string[];
  leadMinutes: LeadOffsetMinutes;
  updatedAt: string;
}

const STORAGE_KEY = 'vhwi_service_reminders_v1';
const DEDUPE_KEY = 'vhwi_fired_alerts_v1';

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

export function saveReminderPrefs(prefs: ReminderPreferences): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Storage unavailable (private mode or blocked); fail gracefully
  }
}

export function clearReminderPrefs(): void {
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

export function markAlertFired(alertKey: string): void {
  try {
    const raw = window.localStorage.getItem(DEDUPE_KEY);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    const next = [...new Set([...list, alertKey])].slice(-30);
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
    return await navigator.serviceWorker.register('/sw.js', { scope: '/' });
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
): Promise<{
  ok: boolean;
  providerConnected: boolean;
  permission: 'default' | 'granted' | 'denied' | 'unsupported';
  reason?: string;
}> {
  if (!isPushProviderConfigured()) {
    return {
      ok: false,
      providerConnected: false,
      permission: getBrowserNotificationPermission(),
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
    providerConnected: true,
    serviceIds,
    leadMinutes,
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

export async function sendLocalTestNotification(
  serviceName?: string,
  leadMinutes: LeadOffsetMinutes = siteConfig.notifications.defaultOffsetMinutes,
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

  const label = serviceName || siteConfig.name;
  const title = siteConfig.notifications.titleTemplate
    .replace('[SERVICE NAME]', label)
    .replace('{minutes}', String(leadMinutes));
  const body = siteConfig.notifications.bodyTemplate;

  const reg = await registerSiteServiceWorker();
  if (reg && 'showNotification' in reg) {
    await reg.showNotification(title, {
      body,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: 'vhwi-test-alert',
      data: { url: '/live' },
    });
    return 'shown';
  }

  new Notification(title, {
    body,
    icon: '/pwa-192x192.png',
    tag: 'vhwi-test-alert',
  });
  return 'shown';
}
