import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calendar, MapPin, MessageCircle, X } from 'lucide-react';
import {
  eventsCatalog,
  type ChurchEventItem,
  type EventCategory,
} from '../data/content';
import { buildWhatsAppUrl, siteConfig } from '../data/siteConfig';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { PageHero } from '../components/layout/PageHero';
import { EDITORIAL_EASE } from '../components/motion/MotionPrimitives';
import { ChurchImage } from '../components/ui/ChurchImage';
import { PlaceholderText } from '../components/ui/PlaceholderText';

const CATEGORIES: EventCategory[] = [
  'All',
  'Worship',
  'Conferences',
  'Outreach',
  'Youth',
];

export default function EventsPage() {
  useDocumentMeta({
    title: 'Events',
    description:
      'Upcoming gatherings, worship nights, conferences, and outreaches at Victory House of Worship International in Ikom.',
  });

  const [category, setCategory] = useState<EventCategory>('All');
  const [selected, setSelected] = useState<ChurchEventItem | null>(null);

  const items = useMemo(
    () =>
      eventsCatalog.filter(
        (ev) => category === 'All' || ev.category === category,
      ),
    [category],
  );

  return (
    <>
      <PageHero
        eyebrow="Church Calendar"
        title="Upcoming"
        accentWord="Events"
        subtitle="Special gatherings, conferences, community outreaches, and youth fellowships hosted by Victory House of Worship International."
        imageKey="choirMinistry"
      />

      <section className="bg-[#F7F5F0] px-5 py-24 text-[#0F141F] md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[44px] rounded-full border px-5 py-2 text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'border-[#070B14] bg-[#070B14] text-[#E2C685]'
                    : 'border-[#0F141F]/18 bg-white text-[#4B5262] hover:border-[#9E7E41]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <motion.div layout className="mt-10 grid gap-7 md:grid-cols-2">
            {items.map((ev) => (
              <motion.article
                layout
                key={ev.id}
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#0F141F]/10 bg-white"
              >
                <ChurchImage imageKey={ev.imageKey} roundedClass="rounded-none" />
                <div className="flex flex-1 flex-col p-7">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                    {ev.category}
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold">
                    <PlaceholderText tone="light">{ev.title}</PlaceholderText>
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#4B5262]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#9E7E41]" />
                      <PlaceholderText tone="light">{ev.datePlaceholder}</PlaceholderText> ·{' '}
                      <PlaceholderText tone="light">{ev.timePlaceholder}</PlaceholderText>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#9E7E41]" />
                      <PlaceholderText tone="light">{ev.venue}</PlaceholderText>
                    </span>
                  </div>
                  <p className="mt-3 flex-1 text-sm text-[#4B5262]">
                    <PlaceholderText tone="light">{ev.description}</PlaceholderText>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelected(ev)}
                    className="mt-6 inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-[#070B14] px-6 py-2 text-xs font-semibold text-[#E2C685] hover:bg-[#121C33]"
                  >
                    <span>Details / RSVP</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/78 p-4 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selected.title}
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-3xl border border-[#C9A45C]/30 bg-[#0D1424] p-7 text-[#F7F5F0]"
            >
              <button
                type="button"
                aria-label="Close event modal"
                onClick={() => setSelected(null)}
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C9A45C]">
                {selected.category}
              </p>
              <h3 className="mt-2 pr-8 font-serif text-3xl font-medium">
                <PlaceholderText>{selected.title}</PlaceholderText>
              </h3>
              <p className="mt-3 text-sm text-[#A8B0C2]">
                <PlaceholderText>{selected.datePlaceholder}</PlaceholderText> ·{' '}
                <PlaceholderText>{selected.timePlaceholder}</PlaceholderText>
              </p>
              <p className="mt-1 text-xs text-[#A8B0C2]">
                <PlaceholderText>{selected.venue}</PlaceholderText>
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#F7F5F0]/85">
                <PlaceholderText>{selected.description}</PlaceholderText>
              </p>
              <a
                href={buildWhatsAppUrl(
                  `Hello ${siteConfig.name}, I would like to RSVP or ask about "${selected.title}".`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#C9A45C] px-6 py-2.5 text-sm font-bold text-[#070B14] hover:bg-[#E2C685]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>RSVP via WhatsApp</span>
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
