/**
 * Africa/Lagos timezone reminder timestamp calculator and occurrence deduper.
 */

import type { ServiceScheduleItem } from '../data/content';
import type { LeadOffsetMinutes } from './pushAdapter';
import type { StoredReminderRecord } from './remindersDb';

export const CHURCH_TIMEZONE = 'Africa/Lagos' as const;
export const LATE_ALERT_GRACE_MS = 5 * 60 * 1000; // 5 minutes grace window
export const MAX_TIMEOUT_MS = 2_147_483_647; // ~24.8 days (32-bit timer cap)

interface LagosParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  weekday: number; // 0 (Sun) - 6 (Sat)
  hour: number;
  minute: number;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

function getLagosNowParts(nowMs: number): LagosParts {
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: CHURCH_TIMEZONE,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    });
    const parts = fmt.formatToParts(new Date(nowMs));
    const lookup = (type: string) =>
      parts.find((p) => p.type === type)?.value ?? '';
    const hourRaw = Number(lookup('hour'));
    return {
      year: Number(lookup('year')),
      month: Number(lookup('month')),
      day: Number(lookup('day')),
      weekday: WEEKDAY_MAP[lookup('weekday')] ?? new Date(nowMs).getUTCDay(),
      hour: hourRaw === 24 ? 0 : hourRaw,
      minute: Number(lookup('minute')),
    };
  } catch {
    // Fallback to fixed UTC+1 (Africa/Lagos has no DST)
    const lagos = new Date(nowMs + 60 * 60 * 1000);
    return {
      year: lagos.getUTCFullYear(),
      month: lagos.getUTCMonth() + 1,
      day: lagos.getUTCDate(),
      weekday: lagos.getUTCDay(),
      hour: lagos.getUTCHours(),
      minute: lagos.getUTCMinutes(),
    };
  }
}

/**
 * Convert a wall-clock date/time in Africa/Lagos (UTC+1, no DST) into an absolute UTC epoch ms.
 */
function lagosWallToUtcMs(
  year: number,
  month1Based: number,
  day: number,
  hour: number,
  minute: number,
): number {
  const LAGOS_UTC_OFFSET_MS = 60 * 60 * 1000;
  return Date.UTC(year, month1Based - 1, day, hour, minute, 0, 0) - LAGOS_UTC_OFFSET_MS;
}

export function formatOccurrenceKey(
  serviceId: string,
  serviceStartMs: number,
  leadMinutes: LeadOffsetMinutes,
): string {
  const parts = getLagosNowParts(serviceStartMs);
  const dateStr = `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(
    parts.day,
  ).padStart(2, '0')}`;
  return `${serviceId}:${dateStr}:${leadMinutes}`;
}

export function computeNextServiceAlertOccurrence(
  service: ServiceScheduleItem,
  leadMinutes: LeadOffsetMinutes,
  nowMs: number = Date.now(),
): {
  serviceStartMs: number;
  triggerMs: number;
  occurrenceKey: string;
} | null {
  if (
    service.dayOfWeek === null ||
    !service.startTime24 ||
    !service.durationMinutes
  ) {
    return null;
  }

  const [hoursStr, minsStr] = service.startTime24.split(':');
  const hours = Number(hoursStr);
  const mins = Number(minsStr);
  if (Number.isNaN(hours) || Number.isNaN(mins)) return null;

  const nowParts = getLagosNowParts(nowMs);
  let dayDiff = service.dayOfWeek - nowParts.weekday;
  if (dayDiff < 0) dayDiff += 7;

  let serviceStartMs = lagosWallToUtcMs(
    nowParts.year,
    nowParts.month,
    nowParts.day + dayDiff,
    hours,
    mins,
  );
  let triggerMs = serviceStartMs - leadMinutes * 60 * 1000;

  // If this occurrence's alert window is older than the 5-minute late grace period, roll to next week
  if (nowMs - triggerMs >= LATE_ALERT_GRACE_MS) {
    serviceStartMs += 7 * 24 * 60 * 60 * 1000;
    triggerMs = serviceStartMs - leadMinutes * 60 * 1000;
  }

  return {
    serviceStartMs,
    triggerMs,
    occurrenceKey: formatOccurrenceKey(service.id, serviceStartMs, leadMinutes),
  };
}

export function buildRecurringReminderRecords(
  services: ServiceScheduleItem[],
  selectedServiceIds: string[],
  leadMinutes: LeadOffsetMinutes,
  ringSound: boolean,
  nowMs: number = Date.now(),
): StoredReminderRecord[] {
  const out: StoredReminderRecord[] = [];
  for (const svc of services) {
    if (!selectedServiceIds.includes(svc.id)) continue;
    const next = computeNextServiceAlertOccurrence(svc, leadMinutes, nowMs);
    if (!next) continue;
    out.push({
      id: `recurring:${svc.id}`,
      serviceId: svc.id,
      title: svc.title,
      dayOfWeek: svc.dayOfWeek,
      startTime24: svc.startTime24,
      durationMinutes: svc.durationMinutes,
      leadMinutes,
      timezone: CHURCH_TIMEZONE,
      nextTriggerMs: next.triggerMs,
      serviceStartMs: next.serviceStartMs,
      occurrenceKey: next.occurrenceKey,
      ringSound,
      updatedAt: new Date(nowMs).toISOString(),
    });
  }
  return out;
}

export function buildEphemeralReminderRecord(params: {
  kind: 'test' | 'snooze';
  serviceId: string;
  title: string;
  delayMs: number;
  ringSound: boolean;
  leadMinutes?: LeadOffsetMinutes;
}): StoredReminderRecord {
  const now = Date.now();
  const triggerMs = now + params.delayMs;
  const id = `${params.kind}:${params.serviceId}:${now}`;
  return {
    id,
    serviceId: params.serviceId,
    title: params.title,
    dayOfWeek: null,
    startTime24: null,
    durationMinutes: null,
    leadMinutes: params.leadMinutes ?? 0,
    timezone: CHURCH_TIMEZONE,
    nextTriggerMs: triggerMs,
    serviceStartMs: triggerMs,
    occurrenceKey: id,
    ringSound: params.ringSound,
    isTest: params.kind === 'test',
    isSnooze: params.kind === 'snooze',
    updatedAt: new Date(now).toISOString(),
  };
}
