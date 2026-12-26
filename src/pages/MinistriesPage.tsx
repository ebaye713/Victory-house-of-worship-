import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { ministriesList, type MinistryItem } from '../data/content';
import { buildWhatsAppUrl, siteConfig } from '../data/siteConfig';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { PageHero } from '../components/layout/PageHero';
import { EDITORIAL_EASE } from '../components/motion/MotionPrimitives';
import { ChurchImage } from '../components/ui/ChurchImage';
import { PlaceholderText } from '../components/ui/PlaceholderText';

export default function MinistriesPage() {
  useDocumentMeta({
    title: 'Ministries',
    description:
      'Explore Youth, Children, Choir & Worship, Men, and Women ministries at Victory House of Worship International in Ikom.',
  });

  const [activeId, setActiveId] = useState<MinistryItem['id']>('youth');
  const active =
    ministriesList.find((m) => m.id === activeId) ?? ministriesList[0];

  return (
    <>
      <PageHero
        eyebrow="Community & Service"
        title="Our"
        accentWord="Ministries"
        subtitle="Places for every generation to belong, grow in Scripture, and serve together in love."
        imageKey="aboutWorship"
      />

      <section className="bg-[#F7F5F0] px-5 py-24 text-[#0F141F] md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div
            role="tablist"
            aria-label="Ministries"
            className="flex flex-wrap gap-2 border-b border-[#0F141F]/10 pb-6"
          >
            {ministriesList.map((item) => {
              const isSelected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(item.id)}
                  className={`relative min-h-[44px] rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                    isSelected ? 'text-[#E2C685]' : 'text-[#4B5262] hover:text-[#0F141F]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="ministries-page-tab"
                      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 rounded-full bg-[#070B14]"
                    />
                  )}
                  <span className="relative z-10">{item.name}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              className="mt-12 grid items-center gap-12 lg:grid-cols-12"
            >
              <div className="lg:col-span-6">
                <ChurchImage
                  imageKey={active.imageKey}
                  aspectClass="aspect-[4/3]"
                  roundedClass="rounded-[2rem]"
                />
              </div>
              <div className="lg:col-span-6">
                <span className="outlined-numeral text-6xl text-[#9E7E41]/35">
                  {active.index}
                </span>
                <h2 className="mt-2 font-serif text-4xl font-medium">
                  {active.name}
                </h2>
                <p className="mt-2 text-sm font-semibold text-[#9E7E41]">
                  <PlaceholderText tone="light">{active.headline}</PlaceholderText>
                </p>
                <p className="mt-4 text-base leading-relaxed text-[#4B5262]">
                  <PlaceholderText tone="light">{active.description}</PlaceholderText>
                </p>
                <p className="mt-4 text-xs text-[#4B5262]">
                  <PlaceholderText tone="light">
                    {active.meetingTimePlaceholder}
                  </PlaceholderText>{' '}
                  ·{' '}
                  <PlaceholderText tone="light">
                    {active.leaderPlaceholder}
                  </PlaceholderText>
                </p>
                <ul className="mt-5 space-y-2 text-sm text-[#4B5262]">
                  {active.focusAreas.map((area) => (
                    <li key={area} className="flex items-center gap-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#C9A45C]" />
                      <PlaceholderText tone="light">{area}</PlaceholderText>
                    </li>
                  ))}
                </ul>
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${siteConfig.name}, I would like to join or learn more about the ${active.name}.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#070B14] px-7 py-3 text-sm font-semibold text-[#E2C685] hover:bg-[#121C33]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Join or Enquire</span>
                </a>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
