import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { CustomCursor } from '../motion/CustomCursor';
import { ScrollProgressBar } from '../motion/MotionPrimitives';
import { Preloader } from '../motion/Preloader';
import { InSiteAlertBanner } from '../reminders/InSiteAlertBanner';
import { ReminderModal } from '../reminders/ReminderModal';
import { OfflineIndicator } from '../ui/OfflineIndicator';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { SubscribeSection } from './SubscribeSection';

export function Layout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const reduced = useReducedMotionPref();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    let raf = 0;
    const tick = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [reduced]);

  return (
    <div className="min-h-screen bg-[#070B14] text-[#F7F5F0]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-[#C9A45C] focus:px-5 focus:py-2.5 focus:text-xs focus:font-bold focus:text-[#070B14]"
      >
        Skip to content
      </a>

      <Preloader />
      <CustomCursor />
      <ScrollProgressBar />
      <Navbar />
      <InSiteAlertBanner />

      <main id="main-content">{children}</main>

      <SubscribeSection />
      <Footer />
      <ReminderModal />
      <OfflineIndicator />
    </div>
  );
}
