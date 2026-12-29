import { useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Maximize2,
  Minimize2,
  Play,
  Radio,
  Share2,
  WifiOff,
} from 'lucide-react';
import { churchImages } from '../../data/images';
import { siteConfig } from '../../data/siteConfig';
import { useAppState } from '../../context/AppStateContext';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import {
  formatCountdown,
  getEmbedSource,
  getLiveChatUrl,
  hasConfiguredLiveChat,
} from '../../lib/liveUtils';
import {
  DriftingSectionWord,
  LineReveal,
  SectionTopRule,
} from '../motion/KineticText';
import { Reveal } from '../motion/MotionPrimitives';
import { NotifyButton } from '../reminders/NotifyButton';
import { useToast } from '../ui/Toast';

export function LiveSection() {
  const { liveStatus, liveTriggeredByAlert, nowMs } = useAppState();
  const isOnline = useOnlineStatus();
  const { showToast } = useToast();
  const [playerActive, setPlayerActive] = useState(false);
  const [theatreMode, setTheatreMode] = useState(false);
  const [iframeFailed, setIframeFailed] = useState(false);

  const isLiveNow = liveStatus.isLive || liveTriggeredByAlert;
  const embed = getEmbedSource();
  const showChat = isOnline && hasConfiguredLiveChat(embed.videoIdForChat);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/#live`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${siteConfig.name} — Watch Live`,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      showToast('Live stream link copied.');
    } catch {
      showToast('Unable to share link in this browser.', 'info');
    }
  };

  return (
    <section
      id="live"
      className="relative overflow-hidden bg-[#0A101D] px-5 py-24 text-[#F7F5F0] md:px-10 md:py-32"
    >
      <SectionTopRule tone="dark" className="absolute left-0 right-0 top-0" />
      <DriftingSectionWord
        word="Broadcast"
        className="absolute -top-6 left-0 right-0"
      />

      <div
        className={`relative z-10 mx-auto transition-all duration-500 ${
          theatreMode ? 'max-w-[96rem]' : 'max-w-[1200px]'
        }`}
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
              {isLiveNow ? (
                <span className="relative flex h-2.5 w-2.5">
                  <span className="live-dot-pulse absolute inset-0 rounded-full bg-red-500" />
                  <span className="relative h-2.5 w-2.5 rounded-full bg-red-500" />
                </span>
              ) : (
                <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isLiveNow ? 'Live now' : 'Online Sanctuary'}</span>
            </p>
            <LineReveal className="mt-3">
              <h2 className="font-serif text-4xl font-medium leading-tight md:text-6xl">
                Watch <span className="italic text-[#E2C685]">Live</span> Inside Our Site
              </h2>
            </LineReveal>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A8B0C2]">
              {!isOnline
                ? 'Streaming needs internet. Reconnect to watch the live broadcast.'
                : isLiveNow
                  ? 'Our worship service is live right now. Worship together with our church family.'
                  : liveStatus.nextServiceStartMs
                    ? `Next service begins in ${formatCountdown(liveStatus.nextServiceStartMs, nowMs)}. Join us in person in Ikom or online.`
                    : 'Join our worship services online from anywhere in the world.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <NotifyButton />
            <button
              type="button"
              onClick={() => setTheatreMode((v) => !v)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C9A45C]/40 px-4 py-2 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
            >
              {theatreMode ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>Standard View</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Theatre Mode</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/18 px-4 py-2 text-xs font-semibold text-white/85 hover:border-[#C9A45C]/50"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
          </div>
        </div>

        <Reveal className="mt-10">
          <div className={`grid gap-6 ${showChat ? 'lg:grid-cols-12' : ''}`}>
            <div
              className={`relative overflow-hidden rounded-[2rem] border border-[#C9A45C]/28 bg-[#070B14] ${
                showChat ? 'lg:col-span-8' : ''
              }`}
            >
              <div className="relative aspect-[16/9] w-full">
                {!isOnline ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#070B14] p-8 text-center">
                    <WifiOff className="h-10 w-10 text-[#E2C685]" aria-hidden="true" />
                    <h3 className="mt-4 font-serif text-2xl text-[#F7F5F0]">
                      Streaming needs internet
                    </h3>
                    <p className="mt-2 max-w-md text-sm text-[#A8B0C2]">
                      Connect to mobile data or Wi-Fi to watch the live broadcast. Saved
                      pages and service info remain available offline.
                    </p>
                  </div>
                ) : embed.kind === 'unconfigured' ? (
                  <div className="relative flex h-full w-full flex-col items-center justify-center p-8 text-center">
                    <img
                      src={churchImages.heroSanctuary.src}
                      alt="Victory House worship stage"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/92 via-[#070B14]/65 to-[#070B14]/78" />
                    <div className="relative z-10 max-w-lg">
                      <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#E2C685]/70 bg-[#0D1424]/70 text-[#E2C685] backdrop-blur-md">
                        <Play className="h-8 w-8 translate-x-0.5 fill-current" aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 font-serif text-3xl font-medium text-[#F7F5F0] md:text-4xl">
                        Watch Live
                      </h3>
                      <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#E2C685]">
                        Sundays · 9:00 AM WAT
                      </p>
                      <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <NotifyButton />
                      </div>
                    </div>
                  </div>
                ) : iframeFailed ? (
                  <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                    <AlertTriangle className="h-10 w-10 text-[#E2C685]" />
                    <h3 className="mt-4 font-serif text-2xl text-[#F7F5F0]">
                      Embedded player could not load
                    </h3>
                    <p className="mt-2 max-w-md text-sm text-[#A8B0C2]">
                      Your network or browser blocked the embedded stream player.
                    </p>
                    {embed.externalFallbackUrl && (
                      <a
                        href={embed.externalFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#C9A45C] px-6 py-2 text-xs font-bold text-[#070B14] hover:bg-[#E2C685]"
                      >
                        <span>Open on YouTube</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                ) : playerActive && embed.embedUrl ? (
                  <iframe
                    title="Victory House of Worship International Live Stream"
                    src={embed.embedUrl}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                    allowFullScreen
                    onError={() => setIframeFailed(true)}
                    className="h-full w-full border-0"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayerActive(true)}
                    className="group relative flex h-full w-full flex-col items-center justify-center text-center"
                  >
                    <img
                      src={churchImages.eventsAuditorium.src}
                      alt="Victory House auditorium worship"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/88 via-[#070B14]/38 to-[#070B14]/45" />
                    <span className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border border-[#E2C685] bg-[#070B14]/65 text-[#E2C685] backdrop-blur-md transition-transform group-hover:scale-110">
                      <span
                        aria-hidden="true"
                        className="play-pulse-ring absolute inset-0 rounded-full border border-[#E2C685]/60"
                      />
                      <Play className="h-8 w-8 translate-x-0.5 fill-current" />
                    </span>
                    <span className="relative z-10 mt-4 text-sm font-semibold tracking-wide text-[#F7F5F0]">
                      Tap to load live player
                    </span>
                  </button>
                )}
              </div>
            </div>

            {showChat && embed.videoIdForChat && (
              <div className="overflow-hidden rounded-[2rem] border border-[#C9A45C]/25 bg-[#070B14] lg:col-span-4">
                <iframe
                  title="Live Service Chat"
                  src={getLiveChatUrl(embed.videoIdForChat)}
                  loading="lazy"
                  className="h-[420px] w-full border-0 lg:h-full"
                />
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
