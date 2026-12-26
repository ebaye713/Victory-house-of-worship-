import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ExternalLink,
  HeartHandshake,
  Maximize2,
  MessageSquare,
  Moon,
  Phone,
  Play,
  Radio,
  Share2,
  Sun,
} from 'lucide-react';
import { sermonsCatalog, serviceSchedule } from '../data/content';
import { churchImages } from '../data/images';
import { buildWhatsAppUrl, isPlaceholderValue, siteConfig } from '../data/siteConfig';
import { useAppState } from '../context/AppStateContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';
import { canExportCalendar, downloadServiceIcs } from '../lib/calendarUtils';
import {
  formatCountdown,
  getEmbedSource,
  getLiveChatUrl,
  hasConfiguredLiveChat,
} from '../lib/liveUtils';
import { NotifyButton } from '../components/reminders/NotifyButton';
import { ChurchImage } from '../components/ui/ChurchImage';
import { PlaceholderText } from '../components/ui/PlaceholderText';
import { useToast } from '../components/ui/Toast';

export default function LivePage() {
  useDocumentMeta({
    title: 'Watch Live',
    description:
      'Watch Victory House of Worship International live right on our website. Turn on service reminders, share the stream, or explore past sermons.',
  });

  const { liveStatus, nowMs } = useAppState();
  const reduced = useReducedMotionPref();
  const { showToast } = useToast();

  const playerWrapRef = useRef<HTMLDivElement>(null);
  const [playerActivated, setPlayerActivated] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeFailed, setIframeFailed] = useState(false);
  const [theatreMode, setTheatreMode] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const embed = getEmbedSource();
  const chatAvailable = hasConfiguredLiveChat(embed.videoIdForChat);
  const nextServiceForCalendar =
    liveStatus.nextService ?? serviceSchedule.find((s) => canExportCalendar(s)) ?? null;
  const canCalendar = canExportCalendar(nextServiceForCalendar);

  const activeTitle =
    liveStatus.activeService?.title &&
    !isPlaceholderValue(liveStatus.activeService.title)
      ? liveStatus.activeService.title
      : '[LIVE SERVICE TITLE - TO BE SUPPLIED]';

  const handleFullscreen = () => {
    const el = playerWrapRef.current;
    if (el && el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    const shareData = {
      title: `Watch Live — ${siteConfig.name}`,
      text: `Join us live at ${siteConfig.name}.`,
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(url);
        showToast('Stream link copied to clipboard.');
      }
    } catch {
      // User cancelled share or clipboard blocked
    }
  };

  const handleAddCalendar = () => {
    if (!nextServiceForCalendar) return;
    if (downloadServiceIcs(nextServiceForCalendar, 60)) {
      showToast('Calendar reminder (.ics) downloaded.');
    }
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${
        theatreMode ? 'bg-[#030509]' : 'bg-[#070B14]'
      } px-5 pb-24 pt-28 text-[#F7F5F0] md:px-10 md:pt-32`}
    >
      {/* Subtle gold glow behind theatre player */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className={`absolute left-1/2 top-44 h-[460px] w-[820px] -translate-x-1/2 rounded-full bg-[#C9A45C]/12 blur-[120px] transition-opacity duration-500 ${
            theatreMode ? 'opacity-45' : 'opacity-100'
          }`}
        />
        <div className="film-grain absolute inset-0 opacity-40" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Live status header bar (announced with aria-live) */}
        <div
          className={`mb-7 flex flex-col justify-between gap-4 transition-opacity duration-500 sm:flex-row sm:items-end ${
            theatreMode ? 'opacity-45 hover:opacity-100' : 'opacity-100'
          }`}
        >
          <div>
            <p
              aria-live="polite"
              className="inline-flex items-center gap-2 rounded-full border border-[#C9A45C]/35 bg-[#0D1424]/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#E2C685]"
            >
              {liveStatus.isLive ? (
                <>
                  <span className="relative flex h-2.5 w-2.5">
                    {!reduced && (
                      <span className="live-dot-pulse absolute inset-0 rounded-full bg-red-500" />
                    )}
                    <span className="relative h-2.5 w-2.5 rounded-full bg-red-500" />
                  </span>
                  <span>Live Now · Join Service</span>
                </>
              ) : (
                <>
                  <Radio className="h-3.5 w-3.5 text-[#C9A45C]" aria-hidden="true" />
                  <span>
                    {liveStatus.nextServiceStartMs
                      ? `Next service in ${formatCountdown(liveStatus.nextServiceStartMs, nowMs)}`
                      : 'On-Site Live Theatre'}
                  </span>
                </>
              )}
            </p>
            <h1 className="mt-4 font-serif text-4xl font-medium md:text-6xl">
              Watch <span className="italic text-[#E2C685]">Live</span>
            </h1>
            <p className="mt-2 text-sm text-[#A8B0C2]">
              If the stream has not started yet, please check back shortly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setTheatreMode((t) => !t)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/20 bg-[#0D1424]/80 px-4 py-2 text-xs font-semibold text-white/90 hover:border-[#C9A45C]"
            >
              {theatreMode ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#E2C685]" aria-hidden="true" />
                  <span>Exit Theatre Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#E2C685]" aria-hidden="true" />
                  <span>Theatre Mode</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/20 bg-[#0D1424]/80 px-4 py-2 text-xs font-semibold text-white/90 hover:border-[#C9A45C]"
            >
              <Maximize2 className="h-3.5 w-3.5 text-[#E2C685]" aria-hidden="true" />
              <span>Fullscreen</span>
            </button>
          </div>
        </div>

        {/* Theatre Player Grid */}
        <div
          className={`grid gap-6 ${
            chatAvailable && chatOpen ? 'lg:grid-cols-12' : 'grid-cols-1'
          }`}
        >
          <div className={chatAvailable && chatOpen ? 'lg:col-span-8' : ''}>
            <div
              ref={playerWrapRef}
              className="relative aspect-[16/9] w-full overflow-hidden rounded-[2rem] border border-[#C9A45C]/30 bg-[#05080F]"
            >
              {embed.kind === 'unconfigured' ? (
                /* Honest unconfigured placeholder state */
                <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <img
                    src={churchImages.heroSanctuary.src}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover opacity-68 grayscale-[18%]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/80 via-[#070B14]/44 to-[#070B14]/56" />
                  <div className="relative z-10 max-w-lg">
                    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C9A45C]/60 bg-[#0D1424]/75 text-[#E2C685]">
                      <Radio className="h-7 w-7" aria-hidden="true" />
                    </span>
                    <h2 className="mt-5 font-serif text-3xl font-medium text-[#F7F5F0]">
                      Live streaming coming soon
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#A8B0C2]">
                      Our YouTube Channel ID has not been connected yet in{' '}
                      <code className="text-[#E2C685]">siteConfig.ts</code>. Once supplied,
                      every broadcast will play right inside this theatre with no redirect.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      <NotifyButton />
                      <Link
                        to="/services"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 px-5 py-2 text-xs font-semibold text-white hover:border-[#C9A45C]"
                      >
                        <span>View Service Schedule</span>
                      </Link>
                      <a
                        href={buildWhatsAppUrl(
                          `Hello ${siteConfig.name}, I would like information about your live stream.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/25 px-5 py-2 text-xs font-semibold text-white hover:border-[#C9A45C]"
                      >
                        <span>Contact Church</span>
                      </a>
                    </div>
                  </div>
                </div>
              ) : iframeFailed ? (
                /* Error fallback with secondary "Open on YouTube" ONLY on error */
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <p className="font-serif text-2xl text-[#E2C685]">
                    Unable to load the embedded player
                  </p>
                  <p className="mt-2 max-w-md text-sm text-[#A8B0C2]">
                    If the stream has not started yet, please check back shortly — or open
                    the broadcast directly on YouTube.
                  </p>
                  {embed.externalFallbackUrl && (
                    <a
                      href={embed.externalFallbackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C9A45C] px-6 py-2.5 text-xs font-bold text-[#070B14] hover:bg-[#E2C685]"
                    >
                      <span>Open on YouTube</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ) : !playerActivated ? (
                /* Click-to-play facade so page loads fast with zero layout shift */
                <button
                  type="button"
                  onClick={() => setPlayerActivated(true)}
                  aria-label="Start live stream player"
                  className="group relative flex h-full w-full items-center justify-center"
                >
                  <img
                    src={churchImages.heroSanctuary.src}
                    alt=""
                    loading="eager"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/72 via-[#070B14]/20 to-transparent" />
                  <div className="relative z-10 flex flex-col items-center">
                    <span className="relative flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#E2C685] bg-[#070B14]/65 text-[#E2C685] backdrop-blur-md transition-transform group-hover:scale-110">
                      {!reduced && (
                        <span
                          aria-hidden="true"
                          className="play-pulse-ring absolute inset-0 rounded-full border border-[#E2C685]/70"
                        />
                      )}
                      <Play className="h-9 w-9 translate-x-0.5 fill-current" />
                    </span>
                    <span className="mt-5 rounded-full border border-[#C9A45C]/40 bg-[#0D1424]/75 px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#E2C685] backdrop-blur-md">
                      Tap to watch live
                    </span>
                  </div>
                </button>
              ) : (
                <>
                  {!iframeLoaded && (
                    <div className="absolute inset-0 animate-pulse bg-[#0D1424]" />
                  )}
                  <iframe
                    title={`${siteConfig.name} Live Stream`}
                    src={embed.embedUrl ?? undefined}
                    loading="lazy"
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    onLoad={() => setIframeLoaded(true)}
                    onError={() => setIframeFailed(true)}
                    className="relative z-10 h-full w-full border-0"
                  />
                </>
              )}
            </div>
          </div>

          {chatAvailable && chatOpen && embed.videoIdForChat && (
            <div className="lg:col-span-4">
              <div className="h-[460px] overflow-hidden rounded-3xl border border-[#C9A45C]/25 bg-[#0D1424] lg:h-full">
                <iframe
                  title="Live worship chat"
                  src={getLiveChatUrl(embed.videoIdForChat)}
                  className="h-full w-full border-0"
                />
              </div>
            </div>
          )}
        </div>

        {/* Actions bar directly below the player */}
        <div
          className={`mt-7 flex flex-col justify-between gap-6 rounded-3xl border border-[#C9A45C]/22 bg-[#0D1424]/78 p-6 backdrop-blur-xl transition-opacity duration-500 lg:flex-row lg:items-center ${
            theatreMode ? 'opacity-45 hover:opacity-100' : 'opacity-100'
          }`}
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
              Current / Upcoming Gathering
            </p>
            <h2 className="mt-1 font-display text-xl font-bold md:text-2xl">
              <PlaceholderText>{activeTitle}</PlaceholderText>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <NotifyButton />

            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/90 hover:border-[#C9A45C]"
            >
              <Share2 className="h-3.5 w-3.5 text-[#C9A45C]" aria-hidden="true" />
              <span>Share this stream</span>
            </button>

            {canCalendar && (
              <button
                type="button"
                onClick={handleAddCalendar}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/90 hover:border-[#C9A45C]"
              >
                <Calendar className="h-3.5 w-3.5 text-[#C9A45C]" aria-hidden="true" />
                <span>Add to calendar</span>
              </button>
            )}

            {chatAvailable && (
              <button
                type="button"
                onClick={() => setChatOpen((o) => !o)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C9A45C]/45 px-4 py-2 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
              >
                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{chatOpen ? 'Hide Chat' : 'Live Chat'}</span>
              </button>
            )}

            <Link
              to="/giving"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C9A45C] px-5 py-2 text-xs font-bold text-[#070B14] hover:bg-[#E2C685]"
            >
              <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Give</span>
            </Link>

            <a
              href={buildWhatsAppUrl(
                `Hello ${siteConfig.name}, I am watching online and would like to submit a prayer request.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/90 hover:border-[#C9A45C]"
            >
              <span>Prayer Request</span>
            </a>

            <a
              href={siteConfig.phoneHref}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold tabular-nums text-white/90 hover:border-[#C9A45C]"
            >
              <Phone className="h-3.5 w-3.5 text-[#C9A45C]" aria-hidden="true" />
              <span>Call the church</span>
            </a>
          </div>
        </div>

        {/* Past services linking ON-SITE to /sermons */}
        <div
          className={`mt-20 transition-opacity duration-500 ${
            theatreMode ? 'opacity-30 hover:opacity-100' : 'opacity-100'
          }`}
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
                On-Site Library
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium md:text-4xl">
                Past Services &amp; Messages
              </h2>
            </div>
            <Link
              to="/sermons"
              className="inline-flex min-h-[42px] items-center gap-2 text-xs font-semibold text-[#E2C685] hover:underline"
            >
              <span>Browse all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {sermonsCatalog.map((s) => (
              <Link
                key={s.id}
                to="/sermons"
                className="group overflow-hidden rounded-3xl border border-white/12 bg-[#0D1424]/70 transition-colors hover:border-[#C9A45C]/45"
              >
                <ChurchImage imageKey={s.imageKey} roundedClass="rounded-none" />
                <div className="p-5">
                  <p className="text-[11px] uppercase tracking-wider text-[#C9A45C]">
                    {s.category}
                  </p>
                  <h3 className="mt-1 line-clamp-2 font-display text-sm font-bold text-[#F7F5F0]">
                    <PlaceholderText>{s.title}</PlaceholderText>
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
