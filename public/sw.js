/* eslint-disable no-restricted-globals */
/**
 * Victory House of Worship International — Service Worker
 *
 * 1. Precaches the app shell (including icons and chime audio) and caches images
 *    and Google Fonts so the site opens reliably offline.
 * 2. Reads saved reminders from IndexedDB ("vhwi-reminders-db") so offline
 *    background checks and periodic sync can fire due notifications with dedupe.
 * 3. Displays rich browser notifications with requireInteraction, vibrate,
 *    renotify, tag, icon, badge, and "Join Live" / "Dismiss" actions.
 */

const CACHE_NAME = 'vhwi-shell-v6';
const IMAGE_CACHE = 'vhwi-images-v1';
const FONT_CACHE = 'vhwi-fonts-v1';

const APP_SHELL = [
  '/',
  '/manifest.webmanifest',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/service-chime.wav',
];

const DB_NAME = 'vhwi-reminders-db';
const DB_VERSION = 1;
const STORE_REMINDERS = 'reminders';
const STORE_META = 'meta';
const LATE_GRACE_MS = 5 * 60 * 1000;
const VIBRATE_PATTERN = [400, 180, 400, 180, 600];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => undefined),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const validCaches = new Set([CACHE_NAME, IMAGE_CACHE, FONT_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => !validCaches.has(key)).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Cache Google Fonts stylesheets & font files for offline rendering
  if (
    url.origin === 'https://fonts.googleapis.com' ||
    url.origin === 'https://fonts.gstatic.com'
  ) {
    event.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(request).then(
          (cached) =>
            cached ||
            fetch(request)
              .then((response) => {
                if (response && (response.ok || response.type === 'opaque')) {
                  cache.put(request, response.clone()).catch(() => undefined);
                }
                return response;
              })
              .catch(() => cached || new Response('', { status: 503 })),
        ),
      ),
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Never intercept Vite dev server internals
  if (
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/node_modules/') ||
    url.pathname.includes('/.vite/') ||
    url.searchParams.has('t') ||
    url.searchParams.has('v')
  ) {
    return;
  }

  // Network-first for HTML navigations, scripts, and styles so updates ship immediately
  if (
    request.mode === 'navigate' ||
    request.destination === 'script' ||
    request.destination === 'style' ||
    url.pathname.endsWith('.js') ||
    url.pathname.endsWith('.css')
  ) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, copy))
              .catch(() => undefined);
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then(
              (cached) =>
                cached ||
                (request.mode === 'navigate'
                  ? caches
                      .match('/')
                      .then((home) => home || new Response('', { status: 503 }))
                  : new Response('', { status: 503 })),
            ),
        ),
    );
    return;
  }

  // Cache-first for images in dedicated image cache
  if (
    request.destination === 'image' ||
    /\.(png|jpe?g|webp|gif|svg|ico)$/i.test(url.pathname)
  ) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then((cache) =>
        cache.match(request).then(
          (cached) =>
            cached ||
            fetch(request)
              .then((response) => {
                if (response && (response.ok || response.type === 'opaque')) {
                  cache.put(request, response.clone()).catch(() => undefined);
                }
                return response;
              })
              .catch(() => cached || new Response('', { status: 503 })),
        ),
      ),
    );
    return;
  }

  // Cache-first for shell assets (manifest, audio chime, etc.)
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request)
          .then((response) => {
            if (response.ok && response.type === 'basic') {
              const copy = response.clone();
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, copy))
                .catch(() => undefined);
            }
            return response;
          })
          .catch(() => cached || new Response('', { status: 503 })),
    ),
  );
});

/* ---------------- IndexedDB helpers inside Service Worker ---------------- */

function openRemindersDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_REMINDERS)) {
        db.createObjectStore(STORE_REMINDERS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readAllReminders() {
  const db = await openRemindersDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_REMINDERS, 'readonly');
    const store = tx.objectStore(STORE_REMINDERS);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function readFiredKeys() {
  const db = await openRemindersDb();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_META, 'readonly');
    const req = tx.objectStore(STORE_META).get('firedKeys');
    req.onsuccess = () => resolve((req.result && req.result.value) || []);
    req.onerror = () => resolve([]);
  });
}

async function writeFiredKeys(keys) {
  const db = await openRemindersDb();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_META, 'readwrite');
    tx.objectStore(STORE_META).put({ key: 'firedKeys', value: keys.slice(-80) });
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

async function checkDueRemindersFromDb() {
  try {
    const [reminders, firedList] = await Promise.all([
      readAllReminders(),
      readFiredKeys(),
    ]);
    if (!reminders.length) return;

    const now = Date.now();
    const firedSet = new Set(firedList);
    let changed = false;

    for (const r of reminders) {
      if (!r || typeof r.nextTriggerMs !== 'number' || !r.occurrenceKey) continue;
      if (firedSet.has(r.occurrenceKey)) continue;

      const lateness = now - r.nextTriggerMs;
      if (lateness >= 0 && lateness < LATE_GRACE_MS) {
        firedSet.add(r.occurrenceKey);
        changed = true;

        const body =
          r.leadMinutes === 0
            ? 'Service is starting now. Tap to Join Live.'
            : `Reminder (${r.leadMinutes} min before): Tap to open Live.`;

        await self.registration.showNotification(
          `Victory House — ${r.title || 'Worship Service'}`,
          {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag: r.occurrenceKey,
            renotify: true,
            requireInteraction: true,
            vibrate: VIBRATE_PATTERN,
            actions: [
              { action: 'join-live', title: 'Join Live' },
              { action: 'dismiss', title: 'Dismiss' },
            ],
            data: { url: '/#live', serviceId: r.serviceId, title: r.title },
          },
        );
      }
    }

    if (changed) {
      await writeFiredKeys(Array.from(firedSet));
    }
  } catch {
    // Fail silently if IndexedDB is unavailable in worker context
  }
}

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'vhwi-service-alert-check') {
    event.waitUntil(checkDueRemindersFromDb());
  }
});

self.addEventListener('sync', (event) => {
  if (event.tag === 'vhwi-service-alert-check') {
    event.waitUntil(checkDueRemindersFromDb());
  }
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'CHECK_REMINDERS') {
    event.waitUntil(checkDueRemindersFromDb());
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;

  const targetUrl =
    event.action === 'join-live'
      ? '/#live'
      : (event.notification.data && event.notification.data.url) || '/#live';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({ type: 'OPEN_LIVE_SECTION' });
          if ('navigate' in client) {
            return client.navigate(targetUrl).catch(() => client);
          }
          return client;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    }),
  );
});

self.addEventListener('push', (event) => {
  if (!event.data) return;
  let payload = {};
  try {
    payload = event.data.json();
  } catch {
    payload = { body: event.data.text() };
  }

  const title = payload.title || 'Victory House of Worship International';
  const options = {
    body: payload.body || 'Service is starting. Join Live inside our app.',
    icon: payload.icon || '/pwa-192x192.png',
    badge: payload.badge || '/pwa-192x192.png',
    tag: payload.tag || 'vhwi-service-alert',
    renotify: true,
    requireInteraction: true,
    vibrate: VIBRATE_PATTERN,
    actions: [
      { action: 'join-live', title: 'Join Live' },
      { action: 'dismiss', title: 'Dismiss' },
    ],
    data: { url: payload.url || '/#live' },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});
