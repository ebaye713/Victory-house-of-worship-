import { beliefsList, historyMilestones, scriptures } from '../data/content';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { PageHero } from '../components/layout/PageHero';
import {
  GoldRule,
  MaskReveal,
  Reveal,
} from '../components/motion/MotionPrimitives';
import { Accordion } from '../components/ui/Accordion';
import { ChurchImage } from '../components/ui/ChurchImage';
import { PlaceholderText } from '../components/ui/PlaceholderText';

export default function AboutPage() {
  useDocumentMeta({
    title: 'About Us',
    description:
      'Learn about the vision, mission, history, and core beliefs of Victory House of Worship International in Ikom, Cross River State, Nigeria.',
  });

  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Vision, Mission &"
        accentWord="Story"
        subtitle="Victory House of Worship International at No. 2, off Abicco Junction, by Hunter, Ikom, Cross River State, Nigeria."
        imageKey="prayerMonochrome"
      />

      <section className="bg-[#F7F5F0] px-5 py-24 text-[#0F141F] md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <MaskReveal>
                <ChurchImage
                  imageKey="prayerPortrait"
                  aspectClass="aspect-[3/4]"
                  roundedClass="rounded-t-[200px] rounded-b-[2rem]"
                />
              </MaskReveal>
            </div>
            <div className="space-y-8 lg:col-span-7">
              <Reveal>
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7E41]">
                  Vision
                </h2>
                <p className="mt-3 font-serif text-3xl font-medium md:text-4xl">
                  <PlaceholderText tone="light">
                    [CHURCH VISION STATEMENT - TO BE SUPPLIED]
                  </PlaceholderText>
                </p>
              </Reveal>
              <GoldRule tone="light" className="w-16" />
              <Reveal delay={0.08}>
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7E41]">
                  Mission
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#4B5262] md:text-lg">
                  <PlaceholderText tone="light">
                    [CHURCH MISSION STATEMENT - TO BE SUPPLIED BY LEADERSHIP]
                  </PlaceholderText>
                </p>
              </Reveal>
              <blockquote className="rounded-3xl border border-[#9E7E41]/25 bg-white p-7">
                <p className="font-serif text-2xl italic text-[#0F141F]">
                  “{scriptures.psalm100v4.text}”
                </p>
                <footer className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                  {scriptures.psalm100v4.reference}
                </footer>
              </blockquote>
            </div>
          </div>

          <div className="mt-24">
            <h2 className="font-serif text-4xl font-medium">Our History</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {historyMilestones.map((m) => (
                <div
                  key={m.index}
                  className="rounded-3xl border border-[#0F141F]/10 bg-white p-8"
                >
                  <span className="outlined-numeral text-5xl text-[#9E7E41]/35">
                    {m.index}
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                    <PlaceholderText tone="light">{m.yearPlaceholder}</PlaceholderText>
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold">
                    <PlaceholderText tone="light">{m.title}</PlaceholderText>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5262]">
                    <PlaceholderText tone="light">{m.detail}</PlaceholderText>
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-24 max-w-4xl">
            <h2 className="font-serif text-4xl font-medium">Core Beliefs</h2>
            <div className="mt-8">
              <Accordion
                tone="light"
                items={beliefsList.map((b) => ({
                  id: b.id,
                  title: b.title,
                  content: (
                    <div className="space-y-2">
                      <p>
                        <PlaceholderText tone="light">{b.summary}</PlaceholderText>
                      </p>
                      <p className="text-xs font-semibold text-[#9E7E41]">
                        <PlaceholderText tone="light">
                          {b.scripturePlaceholder}
                        </PlaceholderText>
                      </p>
                    </div>
                  ),
                }))}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
