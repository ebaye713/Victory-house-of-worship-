import { useState } from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';
import {
  eventsCatalog,
  serviceSchedule,
  type ChurchEventItem,
} from '../../data/content';
import { siteConfig } from '../../data/siteConfig';
import { canExportCalendar, downloadServiceIcs } from '../../lib/calendarUtils';
import {
  RollingDigits,
  SectionTopRule,
  SplitText,
} from '../motion/KineticText';
import { Reveal } from '../motion/MotionPrimitives';
import { NotifyButton } from '../reminders/NotifyButton';
import { EventModal } from '../ui/DetailModals';
import { useToast } from '../ui/Toast';

export function ServicesSection() {
  const { showToast } = useToast();
  const [activeEvent, setActiveEvent] = useState<ChurchEventItem | null>(null);

  return (
    <section
      id="services"
      className="relative overflow-hidden bg-[#070B14] px-5 py-16 text-[#F7F5F0] md:px-10 md:py-24"
    >
      <SectionTopRule tone="dark" className="absolute left-0 right-0 top-0" />

      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
            Weekly Gatherings &amp; Calendar
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium md:text-5xl">
            <SplitText text="Services & Service Calendar" />
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A8B0C2]">
            Everyone is welcome at Victory House of Worship International. Come as you
            are, experience God&apos;s presence, connect with our church family, and grow
            in faith at {siteConfig.address}.
          </p>
        </Reveal>

        {/* Weekly service schedule cards */}
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {serviceSchedule.map((svc, idx) => {
            const hasCalendar = canExportCalendar(svc);
            const boardTime = svc.startTime24 ?? '09:00';
            return (
              <Reveal key={svc.id} delay={idx * 0.06} className="h-full">
                <article className="flex h-full flex-col rounded-3xl border border-[#C9A45C]/22 bg-[#0D1424]/90 p-6 md:p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C9A45C]">
                    {svc.day}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[#F7F5F0]">
                    {svc.title}
                  </h3>

                  <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#C9A45C]/25 bg-[#070B14] px-4 py-2.5 text-[#E2C685]">
                    <Clock className="h-4 w-4 shrink-0 text-[#C9A45C]" aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="font-mono text-lg font-semibold tracking-wider">
                        <RollingDigits value={boardTime} />
                      </div>
                      <p className="truncate text-[11px] text-[#A8B0C2]">
                        {svc.timePlaceholder}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 flex-1 text-sm leading-relaxed text-[#A8B0C2]">
                    {svc.description}
                  </p>
                  <p className="mt-3 flex items-start gap-2 text-xs text-[#A8B0C2]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A45C]" />
                    <span>{svc.note}</span>
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <NotifyButton serviceId={svc.id} />
                    {hasCalendar && (
                      <button
                        type="button"
                        onClick={() => {
                          if (downloadServiceIcs(svc, 15)) {
                            showToast('Calendar reminder (.ics) downloaded.');
                          }
                        }}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/18 px-4 py-2 text-xs font-semibold text-white/85 hover:border-[#C9A45C]"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Add .ics</span>
                      </button>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Filled Monthly / Upcoming Service Calendar */}
        <div className="mt-12 rounded-3xl border border-[#C9A45C]/22 bg-[#0D1424]/75 p-6 md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                Special Gatherings
              </p>
              <h3 className="mt-1 font-serif text-2xl font-medium text-[#F7F5F0] md:text-3xl">
                Upcoming Church Calendar
              </h3>
            </div>
            <p className="text-xs text-[#A8B0C2]">
              Youth: Saturdays 4:00 PM · Men: 1st Sat 8:00 AM · Women: 2nd Sat 10:00 AM
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {eventsCatalog.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setActiveEvent(ev)}
                className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-[#070B14]/75 p-4 text-left transition-colors hover:border-[#C9A45C]/55"
              >
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-[#C9A45C]/35 bg-[#0D1424] text-[#E2C685]">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-[#C9A45C]">
                    {ev.monthLabel}
                  </span>
                  <span className="font-serif text-xl font-medium tabular-nums">
                    {ev.dayLabel}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C9A45C]">
                    {ev.category} · {ev.timePlaceholder}
                  </p>
                  <h4 className="mt-1 truncate font-display text-sm font-bold text-[#F7F5F0] group-hover:text-[#E2C685]">
                    {ev.title}
                  </h4>
                  <p className="mt-1 line-clamp-1 text-xs text-[#A8B0C2]">
                    {ev.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <EventModal eventItem={activeEvent} onClose={() => setActiveEvent(null)} />
    </section>
  );
}
