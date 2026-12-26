import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AppStateProvider } from './context/AppStateContext';
import { Layout } from './components/layout/Layout';
import { EDITORIAL_EASE } from './components/motion/MotionPrimitives';
import { ToastProvider } from './components/ui/Toast';

const HomePage = lazy(() => import('./pages/HomePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const LeadershipPage = lazy(() => import('./pages/LeadershipPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const LivePage = lazy(() => import('./pages/LivePage'));
const SermonsPage = lazy(() => import('./pages/SermonsPage'));
const EventsPage = lazy(() => import('./pages/EventsPage'));
const MinistriesPage = lazy(() => import('./pages/MinistriesPage'));
const GivingPage = lazy(() => import('./pages/GivingPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#070B14] px-6 text-[#C9A45C]">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#C9A45C]/25 border-t-[#C9A45C]" />
    </div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
      >
        <Suspense fallback={<RouteFallback />}>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/leadership" element={<LeadershipPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/live" element={<LivePage />} />
            <Route path="/sermons" element={<SermonsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/ministries" element={<MinistriesPage />} />
            <Route path="/giving" element={<GivingPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AppStateProvider>
          <BrowserRouter>
            <Layout>
              <AnimatedRoutes />
            </Layout>
          </BrowserRouter>
        </AppStateProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
