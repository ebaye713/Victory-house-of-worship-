import { serviceSchedule, type ServiceScheduleItem } from '../data/content';
import { isPlaceholderValue, siteConfig } from '../data/siteConfig';

export interface LiveStatusInfo {
  isLive: boolean;
  source: 'override-true' | 'override-false' | 'schedule' | 'none';
  activeService: ServiceScheduleItem | null;
  nextService: ServiceScheduleItem | null;
  nextServiceStartMs: number | null;
  hasRealSchedule: boolean;
}

export function getEmbedSource(): {
  kind: 'override-video' | 'channel' | 'unconfigured';
  embedUrl: string | null;
  externalFallbackUrl: string | null;
  videoIdForChat: string | null;
} {
  const overrideId = siteConfig.live.manualOverrideVideoId.trim();
  const channelId = siteConfig.live.youtubeChannelId.trim();

  if (overrideId && !isPlaceholderValue(overrideId)) {
    const safeId = encodeURIComponent(overrideId);
    return {
      kind: 'override-video',
      embedUrl: `https://www.youtube-nocookie.com/embed/${safeId}?autoplay=0&rel=0&modestbranding=1&playsinline=1`,
      externalFallbackUrl: `https://www.youtube.com/watch?v=${safeId}`,
      videoIdForChat: overrideId,
    };
  }

  if (channelId && !isPlaceholderValue(channelId)) {
    const safeChannel = encodeURIComponent(channelId);
    return {
      kind: 'channel',
      embedUrl: `https://www.youtube-nocookie.com/embed/live_stream?channel=${safeChannel}&autoplay=0&rel=0&modestbranding=1&playsinline=1`,
      externalFallbackUrl: `https://www.youtube.com/channel/${safeChannel}/live`,
      videoIdForChat: null,
    };
  }

  return {
    kind: 'unconfigured',
    embedUrl: null,
    externalFallbackUrl: null,
    videoIdForChat: null,
  };
}

export function hasConfiguredLiveChat(videoIdForChat: string | null): boolean {
  return Boolean(siteConfig.live.chatEnabled && videoIdForChat);
}

export function getLiveChatUrl(videoId: string): string {
  const domain =
    typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  return `https://www.youtube.com/live_chat?v=${encodeURIComponent(
    videoId,
  )}&embed_domain=${encodeURIComponent(domain)}`;
}

function getNextWindowDates(
  service: ServiceScheduleItem,
  nowMs: number,
): { startMs: number; endMs: number } | null {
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

  // Approximate Nigeria WAT (UTC+1, no DST) cleanly without external libs
  const LAGOS_OFFSET_MS = 60 * 60 * 1000;
  const lagosNow = new Date(nowMs + LAGOS_OFFSET_MS);
  const currentDay = lagosNow.getUTCDay();

  let dayDiff = service.dayOfWeek - currentDay;
  if (dayDiff < 0) dayDiff += 7;

  const startUtcCandidate =
    Date.UTC(
      lagosNow.getUTCFullYear(),
      lagosNow.getUTCMonth(),
      lagosNow.getUTCDate() + dayDiff,
      hours,
      mins,
      0,
    ) - LAGOS_OFFSET_MS;

  const endUtcCandidate = startUtcCandidate + service.durationMinutes * 60 * 1000;

  if (nowMs >= startUtcCandidate && nowMs <= endUtcCandidate) {
    return { startMs: startUtcCandidate, endMs: endUtcCandidate };
  }

  if (endUtcCandidate < nowMs) {
    const nextWeekStart = startUtcCandidate + 7 * 24 * 60 * 60 * 1000;
    return {
      startMs: nextWeekStart,
      endMs: nextWeekStart + service.durationMinutes * 60 * 1000,
    };
  }

  return { startMs: startUtcCandidate, endMs: endUtcCandidate };
}

export function hasRealServiceTimes(): boolean {
  return serviceSchedule.some(
    (s) =>
      s.dayOfWeek !== null &&
      Boolean(s.startTime24) &&
      s.durationMinutes !== null &&
      s.durationMinutes > 0,
  );
}

export function computeLiveStatus(nowMs: number = Date.now()): LiveStatusInfo {
  const realSchedule = hasRealServiceTimes();
  let activeService: ServiceScheduleItem | null = null;
  let nextService: ServiceScheduleItem | null = null;
  let nextServiceStartMs: number | null = null;

  if (realSchedule) {
    for (const svc of serviceSchedule) {
      const win = getNextWindowDates(svc, nowMs);
      if (!win) continue;
      if (nowMs >= win.startMs && nowMs <= win.endMs) {
        activeService = svc;
        break;
      }
      if (nextServiceStartMs === null || win.startMs < nextServiceStartMs) {
        nextServiceStartMs = win.startMs;
        nextService = svc;
      }
    }
  }

  if (siteConfig.live.isLiveOverride === true) {
    return {
      isLive: true,
      source: 'override-true',
      activeService: activeService ?? serviceSchedule[0] ?? null,
      nextService,
      nextServiceStartMs,
      hasRealSchedule: realSchedule,
    };
  }

  if (siteConfig.live.isLiveOverride === false) {
    return {
      isLive: false,
      source: 'override-false',
      activeService: null,
      nextService,
      nextServiceStartMs,
      hasRealSchedule: realSchedule,
    };
  }

  if (activeService) {
    return {
      isLive: true,
      source: 'schedule',
      activeService,
      nextService,
      nextServiceStartMs,
      hasRealSchedule: realSchedule,
    };
  }

  return {
    isLive: false,
    source: realSchedule ? 'schedule' : 'none',
    activeService: null,
    nextService,
    nextServiceStartMs,
    hasRealSchedule: realSchedule,
  };
}

export function formatCountdown(targetMs: number, nowMs: number = Date.now()): string {
  const diff = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }
  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
  }
  return `${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
}
