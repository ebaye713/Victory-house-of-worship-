/**
 * Bundled chime audio controller for in-app service ringing alerts.
 * Unlocks playback cleanly on user gesture ("Turn on alerts" / "Test ring")
 * and loops /service-chime.wav for up to 30 seconds with repeating vibration.
 */

const CHIME_URL = '/service-chime.wav';
const MAX_RING_DURATION_MS = 30_000;
const VIBRATE_PATTERN = [400, 180, 400, 180, 600];

let sharedAudio: HTMLAudioElement | null = null;
let ringTimeoutId: number | null = null;
let vibrateIntervalId: number | null = null;

function getAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio(CHIME_URL);
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

/**
 * Unlock HTMLAudioElement playback inside a direct user click/tap gesture.
 */
export async function unlockChimeAudio(): Promise<boolean> {
  const audio = getAudioElement();
  if (!audio) return false;
  try {
    const prevMuted = audio.muted;
    const prevVolume = audio.volume;
    audio.muted = true;
    audio.volume = 0.01;
    audio.currentTime = 0;
    await audio.play();
    audio.pause();
    audio.currentTime = 0;
    audio.muted = prevMuted;
    audio.volume = prevVolume;
    return true;
  } catch {
    return false;
  }
}

export function stopRinging(): void {
  if (ringTimeoutId !== null) {
    window.clearTimeout(ringTimeoutId);
    ringTimeoutId = null;
  }
  if (vibrateIntervalId !== null) {
    window.clearInterval(vibrateIntervalId);
    vibrateIntervalId = null;
  }
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(0);
    } catch {
      // Ignore vibration errors
    }
  }
  if (sharedAudio) {
    sharedAudio.pause();
    sharedAudio.loop = false;
    sharedAudio.currentTime = 0;
  }
}

export function startRingingLoop(options?: {
  soundEnabled?: boolean;
  onAutoStop?: () => void;
}): void {
  stopRinging();

  const soundEnabled = options?.soundEnabled ?? true;

  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(VIBRATE_PATTERN);
      vibrateIntervalId = window.setInterval(() => {
        try {
          navigator.vibrate(VIBRATE_PATTERN);
        } catch {
          // Ignore
        }
      }, 2400);
    } catch {
      // Ignore
    }
  }

  if (soundEnabled) {
    const audio = getAudioElement();
    if (audio) {
      audio.muted = false;
      audio.volume = 0.85;
      audio.loop = true;
      audio.currentTime = 0;
      void audio.play().catch(() => undefined);
    }
  }

  ringTimeoutId = window.setTimeout(() => {
    stopRinging();
    options?.onAutoStop?.();
  }, MAX_RING_DURATION_MS);
}

export async function playSingleChimeTest(): Promise<boolean> {
  stopRinging();
  const audio = getAudioElement();
  if (!audio) return false;
  try {
    audio.muted = false;
    audio.volume = 0.85;
    audio.loop = false;
    audio.currentTime = 0;
    await audio.play();
    return true;
  } catch {
    return false;
  }
}
