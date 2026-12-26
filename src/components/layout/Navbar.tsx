import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Radio, X } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';
import { useAppState } from '../../context/AppStateContext';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { BrandMark } from '../motion/BrandMark';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { NotifyButton } from '../reminders/NotifyButton';
import { PWAInstallButton } from '../ui/PWAInstallButton';

export function Navbar() {
  const { pathname } = useLocation();
  const { liveStatus } = useAppState();
  const reduced = useReducedMotionPref();

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y > 260 && y > lastY + 8) {
        setHidden(true);
      } else if (y < lastY - 8 || y < 120) {
        setHidden(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-[60] transition-all duration-300 ${
          hidden && !menuOpen ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled
            ? 'border-b border-[#C9A45C]/18 bg-[#070B14]/88 backdrop-blur-xl'
            : 'bg-gradient-to-b from-[#070B14]/80 via-[#070B14]/35 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 md:px-10">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-3 text-[#F7F5F0] transition-opacity hover:opacity-85"
          >
            <BrandMark className="h-9 w-9 text-[#C9A45C]" />
            <div className="hidden leading-tight sm:block">
              <p className="font-display text-sm font-bold tracking-tight">
                {siteConfig.shortName}
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A45C]">
                Ikom, Nigeria
              </p>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {siteConfig.headerNav.map((item) => {
              const active =
                item.to === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap transition-colors ${
                    active ? 'text-[#E2C685]' : 'text-[#F7F5F0]/80 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="nav-gold-underline"
                      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                      className="absolute bottom-0.5 left-3 right-3 h-[2px] rounded-full bg-[#C9A45C]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/live"
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-wide whitespace-nowrap transition-colors ${
                liveStatus.isLive
                  ? 'bg-red-600 text-white hover:bg-red-500'
                  : 'bg-[#C9A45C] text-[#070B14] hover:bg-[#E2C685]'
              }`}
            >
              {liveStatus.isLive ? (
                <span className="relative flex h-2.5 w-2.5">
                  {!reduced && (
                    <span className="live-dot-pulse absolute inset-0 rounded-full bg-white" />
                  )}
                  <span className="relative h-2.5 w-2.5 rounded-full bg-white" />
                </span>
              ) : (
                <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{liveStatus.isLive ? 'Live Now' : 'Watch Live'}</span>
            </Link>

            <div className="hidden md:block">
              <NotifyButton />
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C9A45C]/35 bg-[#0D1424]/70 text-[#F7F5F0] lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[58] flex flex-col justify-between overflow-y-auto bg-[#070B14]/98 px-6 pb-10 pt-28 backdrop-blur-xl lg:hidden"
          >
            <nav className="flex flex-col gap-2">
              {siteConfig.footerNav.map((item, idx) => {
                const active =
                  item.to === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.to);
                return (
                  <motion.div
                    key={item.to}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: reduced ? 0 : idx * 0.04,
                      ease: EDITORIAL_EASE,
                    }}
                  >
                    <Link
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      className={`block border-b border-white/8 py-2.5 font-serif text-3xl transition-colors ${
                        active ? 'italic text-[#E2C685]' : 'text-[#F7F5F0] hover:text-[#C9A45C]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <NotifyButton className="flex-1" />
              <PWAInstallButton />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
