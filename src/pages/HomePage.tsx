import { useEffect, useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  MapPin,
  Phone,
  Play,
  Radio,
} from 'lucide-react';
import {
  eventsCatalog,
  ministriesList,
  scriptures,
  sermonsCatalog,
  serviceSchedule,
} from '../data/content';
import { churchImages, type ImageKey } from '../data/images';
import { siteConfig } from '../data/siteConfig';
import { useAppState } from '../context/AppStateContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useReducedMotionPref } from '../hooks/useReducedMotionPref';
import { formatCountdown } from '../lib/liveUtils';
import { DustParticles } from '../components/motion/DustParticles';
import {
  EDITORIAL_EASE,
  GoldRule,
  Magnetic,
  Marquee,
  MaskReveal,
  Parallax,
  Reveal,
  SpotlightCard,
} from '../components/motion/MotionPrimitives';
import { NotifyButton } from '../components/reminders/NotifyButton';
import { ChurchImage } from '../components/ui/ChurchImage';
import { PlaceholderText } from '../components/ui/PlaceholderText';
import { VideoModal, type VideoPayload } from '../components/ui/VideoModal';

const HERO_SLIDES: ImageKey[] = [
  'heroSanctuary',
  'prayerMonochrome',
  'saxophoneWorship',
  'eventsAuditorium',
];

const GALLERY_SETS: ImageKey[][] = [
  ['eventsAuditorium', 'aboutWorship', 'communityWelcome', 'bassMinistry'],
  ['prayerPortrait', 'sermonWord', 'leadMinisterPortrait'],
  ['prayerMonochrome', 'saxophoneWorship', 'choirMinistry', 'heroSanctuary'],
];

export default function HomePage() {
  useDocumentMeta({
    title: 'Welcome Home',
    description:
      'Victory House of Worship International at No. 2, off Abicco Junction, by Hunter, Ikom, Cross River State, Nigeria. Watch live services, receive alerts, hear sermons, and plan your visit.',
  });

  const { liveStatus, nowMs } = useAppState();
  const reduced = useReducedMotionPref();
  const [heroIdx, setHeroIdx] = useState(0);
  const [galleryTick, setGalleryTick] = useState(0);
  const [activeVideo, setActiveVideo] = useState<VideoPayload | null>(null);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const parallaxX = useSpring(px, { stiffness: 120, damping: 24 });
  const parallaxY = useSpring(py, { stiffness: 120, damping: 24 });

  useEffect(() => {
    if (reduced) return;
    const hTimer = window.setInterval(
      () => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length),
      6200,
    );
    const gTimer = window.setInterval(() => setGalleryTick((t) => t + 1), 4600);
    return () => {
      window.clearInterval(hTimer);
      window.clearInterval(gTimer);
    };
  }, [reduced]);

  const handleHeroMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (reduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    px.set(nx * -18);
    py.set(ny * -12);
  };

  const currentHeroKey = HERO_SLIDES[heroIdx];
  const currentHeroAsset = churchImages[currentHeroKey];
  const featuredSermons = sermonsCatalog.slice(0, 2);

  return (
    <>
      {/* 1. IMMERSIVE MIDNIGHT-GOLD HERO */}
      <section
        onMouseMove={handleHeroMouseMove}
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#070B14] pt-24 text-[#F7F5F0]"
      >
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <motion.div
            style={reduced ? undefined : { x: parallaxX, y: parallaxY }}
            className="absolute -inset-6"
          >
            <AnimatePresence mode="sync">
              <motion.img
                key={currentHeroKey}
                src={currentHeroAsset.src}
                alt=""
                loading="eager"
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 0.92, scale: reduced ? 1 : 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.25, ease: EDITORIAL_EASE }}
                className={`absolute inset-0 h-full w-full object-cover ${
                  currentHeroAsset.objectPosition ?? 'object-center'
                } ${reduced ? '' : 'ken-burns-active'}`}
              />
            </AnimatePresence>
          </motion.div>

          {/* Lighter midnight gradient + warm light rays so photography shines clearly */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#070B14]/55 via-[#070B14]/22 to-[#070B14]/82" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070B14]/62 via-[#070B14]/18 to-transparent" />
          <div className="absolute left-1/4 top-0 h-[55%] w-[45%] rotate-12 bg-gradient-to-b from-[#C9A45C]/18 via-[#E2C685]/6 to-transparent blur-3xl" />
          <DustParticles className="absolute inset-0 opacity-70" />
          <div className="film-grain absolute inset-0 opacity-28" />
        </div>

        <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-5 py-14 md:px-10">
          <motion.p
            initial={{ opacity: 0, y: reduced ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease: EDITORIAL_EASE }}
            className="text-xs font-semibold uppercase tracking-[0.26em] text-[#C9A45C]"
          >
            {siteConfig.cityRegion}, {siteConfig.country}
          </motion.p>

          <h1 className="mt-5 max-w-5xl font-display text-[clamp(2.75rem,7.8vw,6.4rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-[#F7F5F0]">
            <span className="block overflow-hidden">
              <motion.span
                className="block"
                initial={reduced ? { opacity: 0 } : { y: '108%' }}
                animate={reduced ? { opacity: 1 } : { y: '0%' }}
                transition={{ duration: 0.78, delay: 0.22, ease: EDITORIAL_EASE }}
              >
                A Sanctuary of
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                className="block"
                initial={reduced ? { opacity: 0 } : { y: '108%' }}
                animate={reduced ? { opacity: 1 } : { y: '0%' }}
                transition={{ duration: 0.78, delay: 0.36, ease: EDITORIAL_EASE }}
              >
                Faith &amp;{' '}
                <span className="shimmer-gold-once font-serif font-medium italic">
                  Victory
                </span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: reduced ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.56, ease: EDITORIAL_EASE }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#F7F5F0]/86 md:text-lg"
          >
            Welcome to {siteConfig.name}. Worship with us in Ikom, watch live right on
            this site from anywhere in the world, and never miss a gathering.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: reduced ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.72, ease: EDITORIAL_EASE }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <Magnetic>
              <Link
                to="/live"
                className="group inline-flex min-h-[50px] items-center gap-2.5 rounded-full bg-[#C9A45C] px-7 py-3 text-sm font-bold text-[#070B14] transition-colors hover:bg-[#E2C685]"
              >
                <Radio className="h-4 w-4" aria-hidden="true" />
                <span>{liveStatus.isLive ? 'Join Live Service' : 'Watch Live'}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </Magnetic>

            <Link
              to="/services"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-[#F7F5F0]/35 bg-[#0D1424]/45 px-6 py-3 text-sm font-semibold text-[#F7F5F0] backdrop-blur-md transition-colors hover:border-[#C9A45C] hover:text-[#E2C685]"
            >
              <span>Plan Your Visit</span>
            </Link>

            <NotifyButton />
          </motion.div>
        </div>

        {/* Rising Glass Live / Next Service Strip + Scroll Cue */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-7 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: reduced ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.88, ease: EDITORIAL_EASE }}
            className="grid grid-cols-1 gap-5 rounded-3xl border border-[#C9A45C]/28 bg-[#0D1424]/72 px-6 py-5 backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4 md:px-8"
          >
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9A45C]">
                {liveStatus.isLive && (
                  <span className="relative flex h-2 w-2">
                    {!reduced && (
                      <span className="live-dot-pulse absolute inset-0 rounded-full bg-red-500" />
                    )}
                    <span className="relative h-2 w-2 rounded-full bg-red-500" />
                  </span>
                )}
                <span>{liveStatus.isLive ? 'Live Now' : 'Next Service'}</span>
              </p>
              <p className="mt-1 text-sm font-medium text-[#F7F5F0]">
                {liveStatus.isLive ? (
                  'Broadcast in progress — join now'
                ) : liveStatus.nextServiceStartMs ? (
                  `Starts in ${formatCountdown(liveStatus.nextServiceStartMs, nowMs)}`
                ) : (
                  <PlaceholderText>[SERVICE TIME - TO BE SUPPLIED]</PlaceholderText>
                )}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9A45C]">
                Sanctuary
              </p>
              <a
                href={siteConfig.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-start gap-1.5 text-sm text-[#F7F5F0]/90 hover:text-[#E2C685]"
              >
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A45C]" aria-hidden="true" />
                <span>No. 2, off Abicco Junction, by Hunter, Ikom</span>
              </a>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9A45C]">
                Call / WhatsApp
              </p>
              <a
                href={siteConfig.phoneHref}
                className="mt-1 inline-flex items-center gap-1.5 text-sm tabular-nums text-[#F7F5F0]/90 hover:text-[#E2C685]"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#C9A45C]" aria-hidden="true" />
                <span>{siteConfig.phoneDisplay}</span>
              </a>
            </div>

            <div className="flex items-center gap-2 lg:justify-end">
              <Link
                to="/live"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C9A45C]/45 px-5 py-2 text-xs font-semibold text-[#E2C685] transition-colors hover:bg-[#C9A45C] hover:text-[#070B14]"
              >
                <span>Open Live Theatre</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>

          <div className="mt-5 flex justify-center">
            <a
              href="#live-banner"
              aria-label="Scroll down"
              className="inline-flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.22em] text-[#C9A45C]/80"
            >
              <span>Scroll</span>
              <motion.span
                animate={reduced ? undefined : { y: [0, 5, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </motion.span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. MARQUEE BAND */}
      <Marquee items={['Worship', 'Word', 'Welcome', 'Victory']} />

      {/* 3. HOME LIVE / NEXT SERVICE CARD */}
      <section
        id="live-banner"
        className="relative bg-[#F7F5F0] px-5 py-20 text-[#0F141F] md:px-10 md:py-24"
      >
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="grid items-center gap-10 rounded-[2rem] border border-[#0F141F]/10 bg-white p-7 md:grid-cols-12 md:p-10">
              <div className="md:col-span-7">
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7E41]">
                  {liveStatus.isLive && (
                    <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                  )}
                  <span>
                    {liveStatus.isLive ? 'We Are Live Now' : 'Online Sanctuary'}
                  </span>
                </p>
                <h2 className="mt-3 font-serif text-3xl font-medium leading-tight md:text-5xl">
                  {liveStatus.isLive
                    ? 'Join the live worship service right here.'
                    : 'Watch live without leaving our website.'}
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#4B5262] md:text-base">
                  {liveStatus.isLive
                    ? 'If the stream has not started yet, please check back shortly.'
                    : liveStatus.nextServiceStartMs
                      ? `Our next service begins in ${formatCountdown(liveStatus.nextServiceStartMs, nowMs)}. Turn on reminders so our site alerts you ahead of time.`
                      : 'Service times will appear here once published. You can still turn on WhatsApp or email reminders today.'}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/live"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#070B14] px-6 py-2.5 text-sm font-semibold text-[#E2C685] hover:bg-[#121C33]"
                  >
                    <Radio className="h-4 w-4" aria-hidden="true" />
                    <span>{liveStatus.isLive ? 'Enter Live Theatre' : 'Go to Watch Live'}</span>
                  </Link>
                  <NotifyButton tone="light" />
                </div>
              </div>

              <div className="md:col-span-5">
                <MaskReveal>
                  <ChurchImage
                    imageKey="heroSanctuary"
                    aspectClass="aspect-[16/10]"
                    roundedClass="rounded-3xl"
                  />
                </MaskReveal>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. WELCOME & ABOUT EDITORIAL (IVORY) */}
      <section className="relative bg-[#F7F5F0] px-5 pb-24 pt-6 text-[#0F141F] md:px-10 md:pb-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Parallax offset={24}>
              <MaskReveal>
                <ChurchImage
                  imageKey="prayerPortrait"
                  aspectClass="aspect-[3/4]"
                  roundedClass="rounded-t-[200px] rounded-b-[2rem]"
                />
              </MaskReveal>
            </Parallax>
          </div>
          <div className="lg:col-span-7">
            <Reveal>
              <span className="outlined-numeral block text-6xl text-[#9E7E41]/30 md:text-7xl">
                01
              </span>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7E41]">
                Welcome to Victory House
              </p>
              <h2 className="mt-3 font-serif text-4xl font-medium leading-[1.08] md:text-6xl">
                Warm hospitality, grounded in <span className="italic">Scripture</span>.
              </h2>
              <GoldRule tone="light" className="mt-6 w-20" />
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#4B5262]">
                Whether you live in Ikom, are visiting Cross River State, or are
                joining from the Nigerian diaspora abroad, you belong in our house.
              </p>
              <blockquote className="mt-7 rounded-3xl border border-[#9E7E41]/25 bg-white p-6">
                <p className="font-serif text-xl italic text-[#0F141F] md:text-2xl">
                  “{scriptures.psalm122v1.text}”
                </p>
                <footer className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                  {scriptures.psalm122v1.reference}
                </footer>
              </blockquote>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#070B14] px-6 py-2.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#121C33]"
                >
                  <span>About Our Church</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/leadership"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#0F141F]/20 px-6 py-2.5 text-sm font-semibold text-[#0F141F] hover:border-[#9E7E41]"
                >
                  <span>Meet Leadership</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. SERMONS & WORSHIP VIDEOS (DARK MIDNIGHT OVER REAL PHOTO) */}
      <section className="relative overflow-hidden bg-[#070B14] px-5 py-24 text-[#F7F5F0] md:px-10 md:py-32">
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
          <img
            src={churchImages.eventsAuditorium.src}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[center_35%] opacity-62 grayscale-[15%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070B14]/72 via-[#070B14]/50 to-[#070B14]/82" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <span className="outlined-numeral block text-6xl text-[#C9A45C]/30">
                02
              </span>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                Word &amp; Worship
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium md:text-6xl">
                Featured <span className="italic text-[#E2C685]">Messages</span>
              </h2>
            </Reveal>
            <Link
              to="/sermons"
              className="inline-flex min-h-[46px] w-fit items-center gap-2 rounded-full border border-[#C9A45C]/50 px-6 py-2.5 text-sm font-semibold text-[#E2C685] hover:bg-[#C9A45C] hover:text-[#070B14]"
            >
              <span>All Sermons &amp; Audio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-2">
            {featuredSermons.map((sermon, idx) => {
              const cardKey: ImageKey = idx === 0 ? 'saxophoneWorship' : 'choirMinistry';
              return (
                <Reveal key={sermon.id} delay={idx * 0.1}>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveVideo({
                        title: sermon.title,
                        subtitle: sermon.speaker,
                        youtubeId: sermon.youtubeId,
                      })
                    }
                    className="group relative block w-full overflow-hidden rounded-[2rem] border border-[#C9A45C]/25 text-left"
                  >
                    <div className="relative aspect-[16/10] w-full">
                      <img
                        src={churchImages[cardKey].src}
                        alt={sermon.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className={`h-full w-full object-cover ${
                          churchImages[cardKey].objectPosition ?? 'object-center'
                        } transition-transform duration-700 group-hover:scale-105`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/90 via-[#070B14]/25 to-transparent" />
                      <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#E2C685] bg-[#070B14]/55 text-[#E2C685] backdrop-blur-md transition-transform group-hover:scale-110">
                        <span
                          aria-hidden="true"
                          className="play-pulse-ring absolute inset-0 rounded-full border border-[#E2C685]/65"
                        />
                        <Play className="h-7 w-7 translate-x-0.5 fill-current" />
                      </span>
                      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                        <p className="text-xs uppercase tracking-[0.18em] text-[#C9A45C]">
                          <PlaceholderText>{sermon.speaker}</PlaceholderText>
                        </p>
                        <h3 className="mt-1.5 font-display text-xl font-bold text-[#F7F5F0] md:text-2xl">
                          <PlaceholderText>{sermon.title}</PlaceholderText>
                        </h3>
                      </div>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. SERVICES PREVIEW & LIVING MOMENTS (IVORY) */}
      <section className="bg-[#F7F5F0] px-5 py-24 text-[#0F141F] md:px-10 md:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Reveal>
              <span className="outlined-numeral block text-6xl text-[#9E7E41]/30">
                03
              </span>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7E41]">
                Weekly Gatherings
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium md:text-6xl">
                Worship <span className="italic">With Us</span>
              </h2>
            </Reveal>
            <Link
              to="/services"
              className="inline-flex min-h-[46px] w-fit items-center gap-2 rounded-full border border-[#0F141F]/20 px-6 py-2.5 text-sm font-semibold hover:border-[#9E7E41]"
            >
              <span>Full Schedule &amp; Map</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {serviceSchedule.map((svc, idx) => (
              <Reveal key={svc.id} delay={idx * 0.08} className="h-full">
                <SpotlightCard variant="light" className="flex h-full flex-col p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9E7E41]">
                    <PlaceholderText tone="light">{svc.day}</PlaceholderText>
                  </p>
                  <h3 className="mt-3 font-display text-xl font-bold">
                    <PlaceholderText tone="light">{svc.title}</PlaceholderText>
                  </h3>
                  <p className="mt-2 text-sm font-semibold text-[#4B5262]">
                    <PlaceholderText tone="light">{svc.timePlaceholder}</PlaceholderText>
                  </p>
                  <GoldRule tone="light" className="my-5 w-12" />
                  <p className="flex-1 text-sm leading-relaxed text-[#4B5262]">
                    <PlaceholderText tone="light">{svc.description}</PlaceholderText>
                  </p>
                  <div className="mt-6">
                    <NotifyButton tone="light" serviceId={svc.id} />
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>

          {/* Living Moments Cycling Gallery (all 11 real church photos!) */}
          <div className="mt-24">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7E41]">
                Inside the House
              </p>
              <h3 className="mt-2 font-serif text-3xl font-medium md:text-5xl">
                Living <span className="italic">Moments</span>
              </h3>
            </Reveal>
            <div className="mt-8 grid gap-6 md:grid-cols-12">
              {GALLERY_SETS.map((set, colIdx) => {
                const key = set[(galleryTick + colIdx) % set.length];
                const colClass = colIdx === 0 ? 'md:col-span-6' : 'md:col-span-3';
                const shape =
                  colIdx === 0
                    ? 'aspect-[4/3] rounded-[2rem]'
                    : colIdx === 1
                      ? 'aspect-[3/4] rounded-t-[160px] rounded-b-3xl'
                      : 'aspect-[3/4] rounded-[2rem]';
                return (
                  <div
                    key={colIdx}
                    className={`relative overflow-hidden bg-[#0D1424] ${colClass} ${shape}`}
                  >
                    <AnimatePresence mode="sync">
                      <motion.img
                        key={key}
                        src={churchImages[key].src}
                        alt={churchImages[key].alt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        initial={{ opacity: 0, scale: 1.06 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.95, ease: EDITORIAL_EASE }}
                        className={`absolute inset-0 h-full w-full object-cover ${
                          churchImages[key].objectPosition ?? 'object-center'
                        }`}
                      />
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ministries & Events Quick Links */}
          <div className="mt-24 grid gap-6 md:grid-cols-2">
            <SpotlightCard variant="light" className="p-8 md:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7E41]">
                Belong &amp; Serve
              </p>
              <h3 className="mt-2 font-serif text-3xl font-medium">
                {ministriesList.length} Vibrant Ministries
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#4B5262]">
                Youth, Children, Choir &amp; Worship, Men&apos;s and Women&apos;s fellowships
                serving our church family and community.
              </p>
              <Link
                to="/ministries"
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#070B14] px-6 py-2 text-xs font-semibold text-[#E2C685] hover:bg-[#121C33]"
              >
                <span>Explore Ministries</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </SpotlightCard>

            <SpotlightCard variant="light" className="p-8 md:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7E41]">
                Church Calendar
              </p>
              <h3 className="mt-2 font-serif text-3xl font-medium">
                {eventsCatalog.length} Upcoming Gatherings
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#4B5262]">
                Special worship nights, conferences, outreaches, and youth fellowships at
                our Ikom sanctuary.
              </p>
              <Link
                to="/events"
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#0F141F]/20 px-6 py-2 text-xs font-semibold hover:border-[#9E7E41]"
              >
                <span>View Events</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </SpotlightCard>
          </div>
        </div>
      </section>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </>
  );
}
