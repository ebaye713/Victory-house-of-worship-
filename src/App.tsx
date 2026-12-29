import { Suspense, lazy, useEffect } from 'react';
import Lenis from 'lenis';
import { MotionConfig } from 'framer-motion';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { useLowPowerOrMobile } from './hooks/useLowPower';
import { useReducedMotionPref } from './hooks/useReducedMotionPref';
import { Navbar } from './components/layout/Navbar';
import { CustomCursor } from './components/motion/CustomCursor';
import { ScrollProgressBar } from './components/motion/MotionPrimitives';
import { Preloader } from './components/motion/Preloader';
import { InSiteAlertBanner } from './components/reminders/InSiteAlertBanner';
import { RingingAlertOverlay } from './components/reminders/RingingAlertOverlay';
import { InstallAppBanner } from './components/ui/InstallAppBanner';
import { LazySection } from './components/ui/LazySection';
import { OfflineIndicator } from './components/ui/OfflineIndicator';
import { ToastProvider } from './components/ui/Toast';
import { HeroSection } from './components/sections/HeroSection';

// Lazy-load below-the-fold sections + Footer + ReminderModal
const LiveSection = lazy(() =>
  import('./components/sections/LiveSection').then((m) => ({ default: m.LiveSection })),
);
const StorySection = lazy(() =>
  import('./components/sections/StorySection').then((m) => ({ default: m.StorySection })),
);
const VisionSection = lazy(() =>
  import('./components/sections/VisionSection').then((m) => ({ default: m.VisionSection })),
);
const LeadershipSection = lazy(() =>
  import('./components/sections/LeadershipSection').then((m) => ({
    default: m.LeadershipSection,
  })),
);
const ServicesSection = lazy(() =>
  import('./components/sections/ServicesSection').then((m) => ({
    default: m.ServicesSection,
  })),
);
const SermonsSection = lazy(() =>
  import('./components/sections/SermonsSection').then((m) => ({ default: m.SermonsSection })),
);
const BranchesSection = lazy(() =>
  import('./components/sections/BranchesSection').then((m) => ({
    default: m.BranchesSection,
  })),
);
const MinistriesSection = lazy(() =>
  import('./components/sections/MinistriesSection').then((m) => ({
    default: m.MinistriesSection,
  })),
);
const GivingSection = lazy(() =>
  import('./components/sections/GivingSection').then((m) => ({ default: m.GivingSection })),
);
const ContactSection = lazy(() =>
  import('./components/sections/ContactSection').then((m) => ({ default: m.ContactSection })),
);
const Footer = lazy(() =>
  import('./components/layout/Footer').then((m) => ({ default: m.Footer })),
);
const ReminderModal = lazy(() =>
  import('./components/reminders/ReminderModal').then((m) => ({
    default: m.ReminderModal,
  })),
);

function LazyReminderModalGate() {
  const { reminderModalOpen } = useAppState();
  if (!reminderModalOpen) return null;
  return (
    <Suspense fallback={null}>
      <ReminderModal />
    </Suspense>
  );
}

function SinglePageShell() {
  const reduced = useReducedMotionPref();
  const simplified = useLowPowerOrMobile();

  useEffect(() => {
    if (reduced || simplified) return;
    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reduced, simplified]);

  return (
    <div className="relative min-h-screen bg-[#070B14] text-[#F7F5F0]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-[#C9A45C] focus:px-5 py-2.5 focus:text-xs focus:font-bold focus:text-[#070B14]"
      >
        Skip to content
      </a>

      <Preloader />
      <ScrollProgressBar />
      <CustomCursor />
      <OfflineIndicator />
      <Navbar />
      <InSiteAlertBanner />

      <main id="main-content">
        <HeroSection />

        <LazySection id="live" tone="dark" minHeightClass="min-h-[460px]">
          <LiveSection />
        </LazySection>

        <LazySection id="story" tone="light" minHeightClass="min-h-[320px]">
          <StorySection />
        </LazySection>

        <LazySection id="vision" tone="dark" minHeightClass="min-h-[420px]">
          <VisionSection />
        </LazySection>

        <LazySection id="leadership" tone="light" minHeightClass="min-h-[420px]">
          <LeadershipSection />
        </LazySection>

        <LazySection id="services" tone="dark" minHeightClass="min-h-[440px]">
          <ServicesSection />
        </LazySection>

        <LazySection id="sermons" tone="light" minHeightClass="min-h-[360px]">
          <SermonsSection />
        </LazySection>

        <LazySection id="branches" tone="dark" minHeightClass="min-h-[200px]">
          <BranchesSection />
        </LazySection>

        <LazySection id="ministries" tone="light" minHeightClass="min-h-[440px]">
          <MinistriesSection />
        </LazySection>

        <LazySection id="giving" tone="dark" minHeightClass="min-h-[260px]">
          <GivingSection />
        </LazySection>

        <LazySection id="contact" tone="light" minHeightClass="min-h-[460px]">
          <ContactSection />
        </LazySection>
      </main>

      <LazySection id="footer" tone="dark" minHeightClass="min-h-[320px]">
        <Footer />
      </LazySection>

      <InstallAppBanner />
      <RingingAlertOverlay />
      <LazyReminderModalGate />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AppStateProvider>
          <SinglePageShell />
        </AppStateProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
