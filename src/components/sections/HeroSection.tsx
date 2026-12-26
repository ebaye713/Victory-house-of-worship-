import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  Phone,
  Radio,
} from 'lucide-react';
import { heroSlides } from '../../data/content';
import { churchImages } from '../../data/images';
import { siteConfig } from '../../data/siteConfig';
import { useAppState } from '../../context/AppStateContext';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { formatCountdown } from '../../lib/liveUtils';
import { DustParticles } from '../motion/DustParticles';
import {
  RollingDigits,
  SplitText,
  TypeWriter,
} from '../motion/KineticText';
import { EDITORIAL_EASE, Magnetic } from '../motion/MotionPrimitives';
import { NotifyButton } from '../reminders/NotifyButton';

const SLIDE_DURATION_MS = 7000;

export function HeroSection() {
  const { liveStatus, nowMs, scrollToSection } = useAppState();
  const reduced = useReducedMotionPref();

  const [activeIdx, setActiveIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback(
    (next: number) => {
      setActiveIdx((current) => {
        const target = (next + heroSlides.length) % heroSlides.length;
        if (target !== current) setPrevIdx(current);
        return target;
      });
    },
    [],
  );

  // Preload slides 2–4 ONLY after browser idle so LCP focuses on slide 1
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const warmSlides = () => {
      heroSlides.slice(1).forEach((s) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = churchImages[s.imageKey].src;
      });
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(warmSlides, { timeout: 2500 });
      return () => {
        if (typeof win.cancelIdleCallback === 'function') {
          win.cancelIdleCallback(id);
        }
      };
    }
    const tid = window.setTimeout(warmSlides, 1800);
    return () => window.clearTimeout(tid);
  }, []);

  // Pause when browser tab is hidden
  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Autoplay ~7s (disabled under prefers-reduced-motion, hover, or hidden tab)
  useEffect(() => {
    if (reduced || paused || tabHidden) return;
    const timer = window.setInterval(() => {
      goTo(activeIdx + 1);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [activeIdx, goTo, paused, reduced, tabHidden]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') goTo(activeIdx + 1);
    if (e.key === 'ArrowLeft') goTo(activeIdx - 1);
  };

  const slide = heroSlides[activeIdx];
  const prevSlide = prevIdx !== null ? heroSlides[prevIdx] : null;
  const asset = churchImages[slide.imageKey];
  const counterLabel = `${String(activeIdx + 1).padStart(2, '0')} / ${String(
    heroSlides.length,
  ).padStart(2, '0')}`;

  return (
    <section
      id="hero"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        if (Math.abs(delta) > 48) {
          goTo(delta < 0 ? activeIdx + 1 : activeIdx - 1);
        }
        touchStartX.current = null;
      }}
      aria-label="Hero showcase"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#070B14] pt-24 text-[#F7F5F0] focus:outline-none"
    >
      {/* Background clip-path curtain wipe slideshow */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        {/* Outgoing image drifting & scaling behind the wipe */}
        {prevSlide && !reduced && (
          <motion.img
            key={`prev-${prevSlide.id}-${activeIdx}`}
            src={churchImages[prevSlide.imageKey].src}
            alt=""
            referrerPolicy="no-referrer"
            initial={{ scale: 1.04, x: '0%', opacity: 0.9 }}
            animate={{ scale: 1.12, x: '-2.5%', opacity: 0.3 }}
            transition={{ duration: 1.15, ease: EDITORIAL_EASE }}
            className={`absolute inset-0 h-full w-full object-cover ${
              churchImages[prevSlide.imageKey].objectPosition ?? 'object-center'
            }`}
          />
        )}

        {/* Incoming slide unveiled with a clip-path curtain wipe (never crossfade) */}
        <motion.div
          key={`curtain-${slide.id}`}
          initial={
            reduced
              ? { opacity: 0.6 }
              : { clipPath: 'inset(0% 0% 0% 100%)' }
          }
          animate={
            reduced
              ? { opacity: 1 }
              : { clipPath: 'inset(0% 0% 0% 0%)' }
          }
          transition={{ duration: reduced ? 0.35 : 1.05, ease: EDITORIAL_EASE }}
          className="absolute inset-0 overflow-hidden"
        >
          <img
            src={asset.src}
            alt=""
            width={1600}
            height={900}
            loading="eager"
            decoding={activeIdx === 0 ? 'sync' : 'async'}
            fetchPriority={activeIdx === 0 ? 'high' : 'auto'}
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover opacity-90 ${
              asset.objectPosition ?? 'object-center'
            } ${reduced ? '' : `kb-${slide.kbVariant}`}`}
          />
        </motion.div>

        {/* Measured midnight scrims for strong legibility while keeping photos vivid */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#070B14]/65 via-[#070B14]/26 to-[#070B14]/86" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070B14]/72 via-[#070B14]/24 to-transparent" />
        <div className="absolute left-1/4 top-0 h-[55%] w-[45%] rotate-12 bg-gradient-to-b from-[#C9A45C]/18 via-[#E2C685]/6 to-transparent blur-3xl" />
        <DustParticles className="absolute inset-0 opacity-65" />
        <div className="film-grain absolute inset-0 opacity-24" />
      </div>

      {/* Main kinetic keynote content */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[1200px] px-5 py-12 md:px-10">
        <div className="flex items-end justify-between gap-6">
          <div className="max-w-5xl">
            <p className="min-h-[1.4em] text-xs font-semibold uppercase tracking-[0.26em] text-[#E2C685]">
              <TypeWriter
                text={slide.eyebrow}
                speedMs={28}
                restartKey={slide.id}
              />
            </p>

            {/* Old headline exits upward before new SplitText enters */}
            <div className="mt-4 min-h-[clamp(6.4rem,17vw,14rem)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={reduced ? { opacity: 0 } : { y: 0, opacity: 1 }}
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : { y: -38, opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }
                  }
                  transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                >
                  <h1 className="font-display text-[clamp(2.65rem,7.8vw,6.35rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-[#F7F5F0]">
                    <span className="block">
                      <SplitText
                        text={slide.lineOne}
                        trigger="mount"
                        stagger={0.025}
                      />
                    </span>
                    <span className="block">
                      <SplitText
                        text={slide.lineTwoPrefix}
                        trigger="mount"
                        delay={0.18}
                        stagger={0.026}
                      />{' '}
                      <span className="shimmer-gold-once font-serif font-medium italic">
                        {slide.accentWord}
                      </span>
                    </span>
                  </h1>
                </motion.div>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={`cap-${slide.id}`}
                initial={{ opacity: 0, y: reduced ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: reduced ? 0 : -10 }}
                transition={{ duration: 0.55, delay: 0.14, ease: EDITORIAL_EASE }}
                className="mt-5 max-w-xl text-base leading-relaxed text-[#F7F5F0]/86 md:text-lg"
              >
                {slide.caption}
              </motion.p>
            </AnimatePresence>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Magnetic>
                <a
                  href="#live"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('live');
                  }}
                  className="group inline-flex min-h-[50px] items-center gap-2.5 rounded-full bg-[#C9A45C] px-7 py-3 text-sm font-bold text-[#070B14] transition-colors hover:bg-[#E2C685]"
                >
                  <Radio className="h-4 w-4" aria-hidden="true" />
                  <span>{liveStatus.isLive ? 'Join Live Service' : 'Watch Live'}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>
              </Magnetic>

              <a
                href="#services"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('services');
                }}
                className="inline-flex min-h-[50px] items-center rounded-full border border-[#F7F5F0]/35 bg-[#0D1424]/45 px-6 py-3 text-sm font-semibold text-[#F7F5F0] backdrop-blur-md transition-colors hover:border-[#C9A45C] hover:text-[#E2C685]"
              >
                Plan Your Visit
              </a>

              <a
                href="#giving"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('giving');
                }}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-[#C9A45C]/50 bg-[#0D1424]/45 px-6 py-3 text-sm font-semibold text-[#E2C685] backdrop-blur-md transition-colors hover:border-[#E2C685] hover:bg-[#C9A45C]/15"
              >
                <Heart className="h-4 w-4" aria-hidden="true" />
                <span>Give &amp; Support</span>
              </a>

              <NotifyButton />
            </div>
          </div>

          {/* Rolling digit counter & numbered slide dots (desktop side rail) */}
          <div className="hidden flex-col items-end gap-5 md:flex">
            <div className="font-serif text-3xl text-[#E2C685]">
              <RollingDigits value={counterLabel} />
            </div>
            <div className="flex flex-col items-end gap-2">
              {heroSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Go to slide ${idx + 1}: ${s.accentWord}`}
                  className={`flex min-h-[36px] items-center gap-2.5 text-xs font-semibold tabular-nums transition-colors ${
                    idx === activeIdx
                      ? 'text-[#E2C685]'
                      : 'text-[#F7F5F0]/50 hover:text-white'
                  }`}
                >
                  <span>{String(idx + 1).padStart(2, '0')}</span>
                  <span
                    className={`h-px transition-all duration-300 ${
                      idx === activeIdx ? 'w-10 bg-[#E2C685]' : 'w-4 bg-white/35'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() => goTo(activeIdx - 1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#070B14]/45 text-white hover:border-[#C9A45C] hover:text-[#E2C685]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() => goTo(activeIdx + 1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-[#070B14]/45 text-white hover:border-[#C9A45C] hover:text-[#E2C685]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom mobile controls + Live now / Next service strip + progress line */}
      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pb-6 md:px-10">
        {/* Mobile numbered slide switcher */}
        <div className="mb-4 flex items-center justify-between md:hidden">
          <div className="font-serif text-xl text-[#E2C685]">
            <RollingDigits value={counterLabel} />
          </div>
          <div className="flex items-center gap-1.5">
            {heroSlides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => goTo(idx)}
                className={`h-8 min-w-[32px] rounded-full text-[11px] font-semibold tabular-nums transition-colors ${
                  idx === activeIdx
                    ? 'bg-[#C9A45C] text-[#070B14]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Glass Live / Next Service Strip */}
        <div className="grid grid-cols-1 gap-5 rounded-3xl border border-[#C9A45C]/28 bg-[#0D1424]/74 px-6 py-5 backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4 md:px-8">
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
                'Sundays · 9:00 AM WAT'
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
            <NotifyButton />
          </div>
        </div>

        <div className="mt-4 flex justify-center">
          <a
            href="#live"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('live');
            }}
            aria-label="Scroll to Live section"
            className="inline-flex flex-col items-center gap-1 text-[10px] uppercase tracking-[0.22em] text-[#C9A45C]/80"
          >
            <span>Scroll</span>
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Gold progress line along the bottom */}
      {!reduced && (
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 z-20 h-[3px] bg-white/10"
        >
          <motion.div
            key={`${activeIdx}-${paused}-${tabHidden}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: paused || tabHidden ? 0 : 1 }}
            transition={{
              duration: paused || tabHidden ? 0.2 : SLIDE_DURATION_MS / 1000,
              ease: 'linear',
            }}
            className="h-full w-full origin-left bg-gradient-to-r from-[#9E7E41] via-[#E2C685] to-[#C9A45C]"
          />
        </div>
      )}
    </section>
  );
}
