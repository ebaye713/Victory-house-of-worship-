import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Radio, X } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { useAppState } from '../../context/AppStateContext';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { BrandMark } from '../motion/BrandMark';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { NotifyButton } from '../reminders/NotifyButton';

const SPY_IDS = [
  'hero',
  'live',
  'story',
  'vision',
  'leadership',
  'services',
  'sermons',
  'branches',
  'ministries',
  'giving',
  'contact',
];

export function Navbar() {
  const { liveStatus, scrollToSection } = useAppState();
  const reduced = useReducedMotionPref();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('hero');

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      if (y > 220 && y > lastY + 8 && !menuOpen) {
        setHidden(true);
      } else if (y < lastY - 6 || y < 120) {
        setHidden(false);
      }
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [menuOpen]);

  // IntersectionObserver scroll-spy
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -50% 0px', threshold: [0.1, 0.25, 0.5] },
    );

    for (const id of SPY_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const handleNav = (id: string) => {
    setMenuOpen(false);
    setActiveId(id);
    scrollToSection(id);
  };

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-[60] transition-all duration-300 ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled
            ? 'border-b border-[#C9A45C]/18 bg-[#070B14]/88 py-2.5 backdrop-blur-xl'
            : 'bg-gradient-to-b from-[#070B14]/82 to-transparent py-4'
        }`}
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 md:px-10">
          {/* Brand wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleNav('hero');
            }}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[#F7F5F0]"
          >
            <BrandMark className="h-8 w-8 shrink-0 text-[#C9A45C]" />
            <span className="font-serif text-lg font-medium tracking-wide sm:text-xl">
              {siteConfig.shortName}
            </span>
          </a>

          {/* Single-page desktop navigation with gliding gold underline */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-5 lg:flex xl:gap-6"
          >
            {siteConfig.headerNav.map((item) => {
              const active = activeId === item.sectionId;
              return (
                <a
                  key={item.sectionId}
                  href={`#${item.sectionId}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.sectionId);
                  }}
                  className={`relative whitespace-nowrap shrink-0 py-1.5 text-[13px] font-medium transition-colors ${
                    active ? 'text-[#E2C685]' : 'text-[#F7F5F0]/80 hover:text-white'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-gold-underline"
                      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C9A45C]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <NotifyButton compact />

            <a
              href="#giving"
              onClick={(e) => {
                e.preventDefault();
                handleNav('giving');
              }}
              className="hidden min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#C9A45C]/55 bg-[#0D1424]/55 px-4 py-2 text-xs font-semibold text-[#E2C685] transition-colors hover:border-[#E2C685] hover:bg-[#C9A45C]/15 sm:inline-flex"
            >
              <Heart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Give</span>
            </a>

            <a
              href="#live"
              onClick={(e) => {
                e.preventDefault();
                handleNav('live');
              }}
              className="hidden min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-[#C9A45C] px-4 py-2 text-xs font-bold text-[#070B14] transition-colors hover:bg-[#E2C685] sm:inline-flex"
            >
              {liveStatus.isLive && (
                <span className="relative flex h-2 w-2">
                  {!reduced && (
                    <span className="live-dot-pulse absolute inset-0 rounded-full bg-red-600" />
                  )}
                  <span className="relative h-2 w-2 rounded-full bg-red-600" />
                </span>
              )}
              <Radio className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{liveStatus.isLive ? 'Live Now' : 'Watch Live'}</span>
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C9A45C]/35 text-[#E2C685] lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[58] flex flex-col bg-[#070B14]/98 px-6 pb-10 pt-24 text-[#F7F5F0] backdrop-blur-xl lg:hidden"
          >
            <nav
              aria-label="Mobile"
              className="flex flex-1 flex-col gap-1 overflow-y-auto"
            >
              {siteConfig.footerNav.map((item) => {
                const active = activeId === item.sectionId;
                return (
                  <a
                    key={item.sectionId}
                    href={`#${item.sectionId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav(item.sectionId);
                    }}
                    className={`flex min-h-[46px] items-center justify-between border-b border-white/8 font-serif text-2xl transition-colors ${
                      active ? 'text-[#E2C685]' : 'text-[#F7F5F0]/85 hover:text-[#E2C685]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-[#C9A45C]" />}
                  </a>
                );
              })}
            </nav>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#live"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('live');
                }}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#C9A45C] px-5 py-2.5 text-sm font-bold text-[#070B14]"
              >
                <Radio className="h-4 w-4" aria-hidden="true" />
                <span>{liveStatus.isLive ? 'Join Live' : 'Watch Live'}</span>
              </a>
              <a
                href="#giving"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('giving');
                }}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border border-[#C9A45C]/55 px-5 py-2.5 text-sm font-semibold text-[#E2C685]"
              >
                <Heart className="h-4 w-4" aria-hidden="true" />
                <span>Give &amp; Support</span>
              </a>
              <NotifyButton className="w-full" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
