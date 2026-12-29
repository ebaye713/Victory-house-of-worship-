/**
 * IndexedDB storage for service reminders & alert dedupe state.
 * Shared with /sw.js ("vhwi-reminders-db" v1) so offline checks read the same data.
 */

import type { LeadOffsetMinutes, ReminderPreferences } from './pushAdapter';

export const REMINDERS_DB_NAME = 'vhwi-reminders-db';
export const REMINDERS_DB_VERSION = 1;
const STORE_REMINDERS = 'reminders';
const STORE_META = 'meta';

export interface StoredReminderRecord {
  id: string;
  serviceId: string;
  title: string;
  dayOfWeek: number | null;
  startTime24: string | null;
  durationMinutes: number | null;
  leadMinutes: LeadOffsetMinutes;
  timezone: 'Africa/Lagos';
  nextTriggerMs: number;
  serviceStartMs: number;
  occurrenceKey: string;
  ringSound: boolean;
  isTest?: boolean;
  isSnooze?: boolean;
  updatedAt: string;
}

function isIdbAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIdbAvailable()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(REMINDERS_DB_NAME, REMINDERS_DB_VERSION);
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
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function getAllStoredReminders(): Promise<StoredReminderRecord[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_REMINDERS, 'readonly');
      const req = tx.objectStore(STORE_REMINDERS).getAll();
      req.onsuccess = () => resolve((req.result as StoredReminderRecord[]) || []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function putStoredReminder(record: StoredReminderRecord): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_REMINDERS, 'readwrite');
      tx.objectStore(STORE_REMINDERS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore storage failures gracefully
  }
}

export async function deleteStoredReminder(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_REMINDERS, 'readwrite');
      tx.objectStore(STORE_REMINDERS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}

export async function replaceRecurringReminders(
  records: StoredReminderRecord[],
): Promise<void> {
  try {
    const existing = await getAllStoredReminders();
    const ephemeral = existing.filter((r) => r.isTest || r.isSnooze);
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_REMINDERS, 'readwrite');
      const store = tx.objectStore(STORE_REMINDERS);
      store.clear();
      for (const item of [...records, ...ephemeral]) {
        store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}

export async function clearAllRemindersDb(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction([STORE_REMINDERS, STORE_META], 'readwrite');
      tx.objectStore(STORE_REMINDERS).clear();
      tx.objectStore(STORE_META).delete('prefs');
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}

export async function getStoredPrefsFromDb(): Promise<ReminderPreferences | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get('prefs');
      req.onsuccess = () => {
        const result = req.result as { key: string; value: ReminderPreferences } | undefined;
        resolve(result?.value ?? null);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveStoredPrefsToDb(prefs: ReminderPreferences): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_META, 'readwrite');
      tx.objectStore(STORE_META).put({ key: 'prefs', value: prefs });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}

export async function getFiredKeysFromDb(): Promise<string[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_META, 'readonly');
      const req = tx.objectStore(STORE_META).get('firedKeys');
      req.onsuccess = () => {
        const result = req.result as { key: string; value: string[] } | undefined;
        resolve(result?.value ?? []);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function markFiredKeyInDb(key: string): Promise<void> {
  try {
    const existing = await getFiredKeysFromDb();
    if (existing.includes(key)) return;
    const next = [...existing, key].slice(-80);
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_META, 'readwrite');
      tx.objectStore(STORE_META).put({ key: 'firedKeys', value: next });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}
