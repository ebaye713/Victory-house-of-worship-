import { Link } from 'react-router-dom';
import { Calendar, Radio } from 'lucide-react';
import { serviceSchedule } from '../data/content';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { canExportCalendar, downloadServiceIcs } from '../lib/calendarUtils';
import { PageHero } from '../components/layout/PageHero';
import { GoldRule, Reveal, SpotlightCard } from '../components/motion/MotionPrimitives';
import { NotifyButton } from '../components/reminders/NotifyButton';
import { MapEmbed } from '../components/ui/MapEmbed';
import { PlaceholderText } from '../components/ui/PlaceholderText';
import { useToast } from '../components/ui/Toast';

export default function ServicesPage() {
  useDocumentMeta({
    title: 'Services & Times',
    description:
      'Service schedule, reminders, live streaming, and directions for Victory House of Worship International, No. 2, off Abicco Junction, by Hunter, Ikom.',
  });

  const { showToast } = useToast();

  return (
    <>
      <PageHero
        eyebrow="Weekly Gatherings"
        title="Services &"
        accentWord="Times"
        subtitle="No. 2, off Abicco Junction, by Hunter, Ikom, Cross River State, Nigeria. Tap Notify Me beside any gathering to turn on reminders."
        imageKey="eventsAuditorium"
      />

      <section className="bg-[#F7F5F0] px-5 py-24 text-[#0F141F] md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-7 md:grid-cols-3">
            {serviceSchedule.map((service, idx) => (
              <Reveal key={service.id} delay={idx * 0.08} className="h-full">
                <SpotlightCard variant="light" className="flex h-full flex-col p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7E41]">
                    <PlaceholderText tone="light">{service.day}</PlaceholderText>
                  </p>
                  <h2 className="mt-3 font-display text-2xl font-bold leading-snug">
                    <PlaceholderText tone="light">{service.title}</PlaceholderText>
                  </h2>
                  <p className="mt-2 text-sm font-semibold text-[#4B5262]">
                    <PlaceholderText tone="light">
                      {service.timePlaceholder}
                    </PlaceholderText>
                  </p>
                  <GoldRule tone="light" className="my-5 w-12" />
                  <p className="flex-1 text-sm leading-relaxed text-[#4B5262]">
                    <PlaceholderText tone="light">
                      {service.description}
                    </PlaceholderText>
                  </p>
                  <p className="mt-4 text-xs text-[#4B5262]/80">{service.note}</p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    <NotifyButton tone="light" serviceId={service.id} />
                    {canExportCalendar(service) && (
                      <button
                        type="button"
                        onClick={() => {
                          if (downloadServiceIcs(service, 60)) {
                            showToast('Calendar reminder (.ics) downloaded.');
                          }
                        }}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#0F141F]/18 px-4 py-2 text-xs font-semibold hover:border-[#9E7E41]"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>.ics</span>
                      </button>
                    )}
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#9E7E41]/30 bg-white p-7">
            <div>
              <h2 className="font-serif text-2xl font-medium">Joining from afar?</h2>
              <p className="mt-1 text-sm text-[#4B5262]">
                Watch every broadcast right on our site without leaving for YouTube.
              </p>
            </div>
            <Link
              to="/live"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#070B14] px-6 py-2.5 text-sm font-semibold text-[#E2C685] hover:bg-[#121C33]"
            >
              <Radio className="h-4 w-4" aria-hidden="true" />
              <span>Open Watch Live</span>
            </Link>
          </div>

          <div className="mt-14">
            <MapEmbed tone="light" />
          </div>
        </div>
      </section>
    </>
  );
}
