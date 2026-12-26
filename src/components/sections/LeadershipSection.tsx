import { useState } from 'react';
import { leadershipProfiles, type LeadershipProfile } from '../../data/content';
import { founderProfile } from '../../data/founder';
import {
  SectionTopRule,
  SplitText,
  TypeWriter,
} from '../motion/KineticText';
import { MaskReveal, Reveal, SpotlightCard } from '../motion/MotionPrimitives';
import { ChurchImage } from '../ui/ChurchImage';
import { LeaderModal } from '../ui/DetailModals';
import { PlaceholderText } from '../ui/PlaceholderText';

export function LeadershipSection() {
  const [selected, setSelected] = useState<LeadershipProfile | null>(null);

  return (
    <section
      id="leadership"
      className="relative overflow-hidden bg-white px-5 py-16 text-[#0F141F] md:px-10 md:py-24"
    >
      <SectionTopRule tone="light" className="absolute left-0 right-0 top-0" />

      <div className="relative z-10 mx-auto max-w-[1200px]">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7E41]">
            Founder &amp; Leadership
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium md:text-5xl">
            <SplitText text="Guided by Prayer & Purpose" />
          </h2>
        </Reveal>

        {/* Founder Feature Frame */}
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:mx-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-4 -top-4 bottom-4 right-4 rounded-[2rem] border border-[#C9A45C]/65"
              />
              <MaskReveal className="relative z-10">
                <ChurchImage
                  imageKey={founderProfile.imageKey}
                  aspectClass="aspect-[3/4]"
                  roundedClass="rounded-[2rem]"
                />
              </MaskReveal>
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7E41]">
              Our Founder
            </p>
            <h3 className="mt-2 font-serif text-3xl font-medium md:text-5xl">
              <PlaceholderText tone="light">{founderProfile.name}</PlaceholderText>
            </h3>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#4B5262]">
              <PlaceholderText tone="light">{founderProfile.title}</PlaceholderText>
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4B5262]">
              <PlaceholderText tone="light">{founderProfile.shortBio}</PlaceholderText>
            </p>
            <blockquote className="mt-7 rounded-3xl border border-[#9E7E41]/25 bg-[#F7F5F0] p-6">
              <p className="font-serif text-xl italic text-[#0F141F] md:text-2xl">
                &ldquo;
                <TypeWriter
                  text={founderProfile.pullQuote}
                  speedMs={20}
                  startWhenVisible
                  showCaret
                />
                &rdquo;
              </p>
            </blockquote>
          </div>
        </div>

        {/* Leadership Cards (tap to open Leader Modal) */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {leadershipProfiles.map((leader, idx) => (
            <Reveal key={leader.id} delay={idx * 0.06} className="h-full">
              <button
                type="button"
                onClick={() => setSelected(leader)}
                className="block h-full w-full text-left"
              >
                <SpotlightCard variant="light" className="flex h-full flex-col p-5">
                  <ChurchImage
                    imageKey={leader.imageKey}
                    aspectClass="aspect-[4/3]"
                    roundedClass="rounded-2xl"
                  />
                  <div className="mt-4 flex flex-1 flex-col">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9E7E41]">
                      <PlaceholderText tone="light">{leader.rolePlaceholder}</PlaceholderText>
                    </p>
                    <h4 className="mt-1.5 font-display text-base font-bold">
                      <PlaceholderText tone="light">{leader.namePlaceholder}</PlaceholderText>
                    </h4>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#4B5262]">
                      <PlaceholderText tone="light">{leader.bioPlaceholder}</PlaceholderText>
                    </p>
                    <span className="mt-auto pt-4 text-xs font-semibold text-[#9E7E41]">
                      View profile &rarr;
                    </span>
                  </div>
                </SpotlightCard>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <LeaderModal leader={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
