import type { ServiceScheduleItem } from '../data/content';
import { siteConfig } from '../data/siteConfig';

const ICS_DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIcsUtc(date: Date): string {
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    '00Z'
  );
}

function getFirstOccurrence(service: ServiceScheduleItem): {
  start: Date;
  end: Date;
} | null {
  if (
    service.dayOfWeek === null ||
    !service.startTime24 ||
    !service.durationMinutes
  ) {
    return null;
  }
  const [hStr, mStr] = service.startTime24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;

  const LAGOS_OFFSET_MS = 60 * 60 * 1000;
  const lagosNow = new Date(Date.now() + LAGOS_OFFSET_MS);
  let diff = service.dayOfWeek - lagosNow.getUTCDay();
  if (diff < 0) diff += 7;

  let startMs =
    Date.UTC(
      lagosNow.getUTCFullYear(),
      lagosNow.getUTCMonth(),
      lagosNow.getUTCDate() + diff,
      h,
      m,
      0,
    ) - LAGOS_OFFSET_MS;

  if (startMs < Date.now()) {
    startMs += 7 * 24 * 60 * 60 * 1000;
  }

  return {
    start: new Date(startMs),
    end: new Date(startMs + service.durationMinutes * 60 * 1000),
  };
}

export function canExportCalendar(service: ServiceScheduleItem | null): boolean {
  return Boolean(service && getFirstOccurrence(service));
}

export function downloadServiceIcs(
  service: ServiceScheduleItem,
  alarmMinutes: number = 60,
): boolean {
  const occurrence = getFirstOccurrence(service);
  if (!occurrence || service.dayOfWeek === null) return false;

  const rruleDay = ICS_DAYS[service.dayOfWeek];
  const uid = `${service.id}@victoryhouseikom.local`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Victory House of Worship International//Service Reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatIcsUtc(new Date())}`,
    `DTSTART:${formatIcsUtc(occurrence.start)}`,
    `DTEND:${formatIcsUtc(occurrence.end)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${rruleDay}`,
    `SUMMARY:${service.title} — ${siteConfig.name}`,
    `DESCRIPTION:Join us in person at ${siteConfig.address} or watch live on our website.`,
    `LOCATION:${siteConfig.address}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `TRIGGER:-PT${alarmMinutes}M`,
    `DESCRIPTION:${service.title} starts in ${alarmMinutes} minutes`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${service.id}-reminder.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}

export function buildGoogleCalendarUrl(
  service: ServiceScheduleItem,
): string | null {
  const occurrence = getFirstOccurrence(service);
  if (!occurrence || service.dayOfWeek === null) return null;

  const rruleDay = ICS_DAYS[service.dayOfWeek];
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${service.title} — ${siteConfig.name}`,
    dates: `${formatIcsUtc(occurrence.start)}/${formatIcsUtc(occurrence.end)}`,
    details: `Join us in person or watch live on our website.`,
    location: siteConfig.address,
    recur: `RRULE:FREQ=WEEKLY;BYDAY=${rruleDay}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
