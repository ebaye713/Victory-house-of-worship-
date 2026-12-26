import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin } from 'lucide-react';
import {
  eventsCatalog,
  type ChurchEventItem,
  type EventCategory,
} from '../../data/content';
import { useAppState } from '../../context/AppStateContext';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { formatCountdown } from '../../lib/liveUtils';
import {
  DriftingSectionWord,
  RollingDigits,
  SectionTopRule,
  SplitText,
} from '../motion/KineticText';
import { Reveal } from '../motion/MotionPrimitives';
import { EventModal } from '../ui/DetailModals';
import { PlaceholderText } from '../ui/PlaceholderText';

const EVENT_CATS: EventCategory[] = [
  'All',
  'Worship',
  'Conferences',
  'Outreach',
  'Youth',
];

export function EventsSection() {
  const { nowMs } = useAppState();
  const reduced = useReducedMotionPref();
  const [cat, setCat] = useState<EventCategory>('All');
  const [activeEvent, setActiveEvent] = useState<ChurchEventItem | null>(null);

  const filtered = useMemo(
    () =>
      cat === 'All'
        ? eventsCatalog
        : eventsCatalog.filter((e) => e.category === cat),
    [cat],
  );

  return (
    <section
      id="events"
      className="relative overflow-hidden bg-white px-5 py-24 text-[#0F141F] md:px-10 md:py-32"
    >
      <SectionTopRule tone="light" className="absolute left-0 right-0 top-0" />
      <DriftingSectionWord
        word="Calendar"
        tone="light"
        className="absolute -top-4 left-0 right-0"
      />

      <div className="relative z-10 mx-auto max-w-[1200px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7E41]">
              Upcoming Gatherings
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium md:text-6xl">
              <SplitText text="Church Events" />
            </h2>
          </Reveal>

          <div className="flex flex-wrap gap-1.5">
            {EVENT_CATS.map((item) => {
              const active = cat === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCat(item)}
                  className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#070B14] text-[#E2C685]'
                      : 'border border-[#0F141F]/16 text-[#4B5262] hover:border-[#9E7E41]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {filtered.map((ev, idx) => {
            const targetMs = ev.isoStartDate ? Date.parse(ev.isoStartDate) : NaN;
            const hasCountdown = Number.isFinite(targetMs) && targetMs > nowMs;

            return (
              <Reveal key={ev.id} delay={idx * 0.06}>
                <button
                  type="button"
                  onClick={() => setActiveEvent(ev)}
                  className="group flex h-full w-full flex-col gap-5 rounded-3xl border border-[#0F141F]/10 bg-[#F7F5F0] p-6 text-left transition-colors hover:border-[#9E7E41] sm:flex-row sm:items-start sm:p-7"
                >
                  {/* Date block drops with slight overshoot */}
                  <motion.div
                    initial={reduced ? { opacity: 1 } : { y: -24, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 16,
                      delay: idx * 0.07,
                    }}
                    className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#070B14] text-center text-[#E2C685]"
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-[#C9A45C]">
                      {ev.monthLabel}
                    </span>
                    <span className="font-serif text-2xl font-medium tabular-nums">
                      <RollingDigits value={ev.dayLabel} />
                    </span>
                  </motion.div>

                  <div className="flex flex-1 flex-col">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9E7E41]">
                      {ev.category}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-bold leading-snug group-hover:text-[#9E7E41]">
                      <PlaceholderText tone="light">{ev.title}</PlaceholderText>
                    </h3>
                    <div className="mt-3 space-y-1.5 text-xs text-[#4B5262]">
                      <p className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-[#9E7E41]" />
                        <PlaceholderText tone="light">{ev.datePlaceholder}</PlaceholderText> ·{' '}
                        <PlaceholderText tone="light">{ev.timePlaceholder}</PlaceholderText>
                      </p>
                      <p className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9E7E41]" />
                        <PlaceholderText tone="light">{ev.venue}</PlaceholderText>
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#0F141F]/10 pt-3">
                      <span className="text-xs font-semibold tabular-nums text-[#0F141F]">
                        {hasCountdown ? (
                          <RollingDigits value={formatCountdown(targetMs, nowMs)} />
                        ) : (
                          'Upcoming'
                        )}
                      </span>
                      <span className="text-xs font-semibold text-[#9E7E41]">
                        Details &rarr;
                      </span>
                    </div>
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>

      <EventModal eventItem={activeEvent} onClose={() => setActiveEvent(null)} />
    </section>
  );
}
