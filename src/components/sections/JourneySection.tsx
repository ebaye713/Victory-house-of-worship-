import { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import { historyData } from '../../data/history';
import { useElementScrollProgress } from '../../hooks/useElementScrollProgress';
import { useLowPowerOrMobile } from '../../hooks/useLowPower';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import {
  DriftingSectionWord,
  ScrambleText,
  SectionTopRule,
  SplitText,
} from '../motion/KineticText';
import { EDITORIAL_EASE, Reveal } from '../motion/MotionPrimitives';
import { PlaceholderText } from '../ui/PlaceholderText';

export function JourneySection() {
  const reduced = useReducedMotionPref();
  const simplified = useLowPowerOrMobile();
  const disablePin = reduced || simplified;
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollYProgress = useElementScrollProgress(trackRef, 'pin', !disablePin);
  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-52%']);
  const lineScaleX = useTransform(scrollYProgress, [0, 1], [0.06, 1]);

  return (
    <section
      id="journey"
      className="relative bg-[#070B14] text-[#F7F5F0]"
    >
      <SectionTopRule tone="dark" />
      <DriftingSectionWord
        word="Milestones"
        className="pointer-events-none absolute left-0 right-0 top-6"
      />

      {!disablePin && (
        <div
          ref={trackRef}
          className="relative hidden lg:block"
          style={{ height: '240vh' }}
        >
          <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden px-10">
            <div className="mx-auto w-full max-w-[1200px]">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                Our Journey
              </p>
              <h2 className="mt-2 font-serif text-5xl font-medium md:text-6xl">
                Key <span className="italic text-[#E2C685]">Dates</span>
              </h2>
              <p className="mt-3 max-w-xl text-sm text-[#A8B0C2]">
                Every season of Victory House marks God&apos;s faithfulness — from humble
                prayer gatherings to a growing church family in Ikom and beyond.
              </p>

              <div className="relative mt-14 h-[2px] w-full bg-[#C9A45C]/18">
                <motion.div
                  style={{ scaleX: lineScaleX }}
                  className="h-full w-full origin-left bg-gradient-to-r from-[#C9A45C] via-[#E2C685] to-[#C9A45C]"
                />
              </div>

              <motion.div
                style={{ x }}
                className="mt-10 flex gap-8 will-change-transform"
              >
                {historyData.timeline.map((item, idx) => (
                  <article
                    key={item.id}
                    className="relative w-[360px] shrink-0 rounded-3xl border border-[#C9A45C]/22 bg-[#0D1424]/85 p-8"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -top-[47px] left-8 h-3.5 w-3.5 rounded-full border-2 border-[#070B14] bg-[#E2C685]"
                    />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
                      0{idx + 1} · {item.category}
                    </p>
                    <p className="mt-2 font-serif text-2xl italic text-[#E2C685]">
                      <ScrambleText text={item.datePlaceholder} />
                    </p>
                    <h3 className="mt-3 font-display text-lg font-bold leading-snug">
                      <SplitText text={item.title} stagger={0.012} />
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A8B0C2]">
                      <PlaceholderText>{item.summary}</PlaceholderText>
                    </p>
                  </article>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      )}

      <div className={`px-5 py-20 md:px-10 md:py-24 ${disablePin ? 'block' : 'lg:hidden'}`}>
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
            Our Journey
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium">
            Key <span className="italic text-[#E2C685]">Dates</span>
          </h2>

          <div className="relative mt-10 pl-7">
            <motion.div
              aria-hidden="true"
              initial={reduced ? { opacity: 1 } : { scaleY: 0 }}
              whileInView={{ scaleY: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
              className="absolute bottom-2 left-2.5 top-2 w-[2px] origin-top bg-gradient-to-b from-[#E2C685] via-[#C9A45C] to-[#C9A45C]/25"
            />
            <div className="space-y-6">
              {historyData.timeline.map((item, idx) => (
                <Reveal key={item.id} delay={idx * 0.06}>
                  <article className="relative rounded-3xl border border-[#C9A45C]/22 bg-[#0D1424]/82 p-6">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[25px] top-7 h-3 w-3 rounded-full border-2 border-[#070B14] bg-[#E2C685]"
                    />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
                      {item.category} · <ScrambleText text={item.datePlaceholder} />
                    </p>
                    <h3 className="mt-2 font-display text-lg font-bold">
                      <PlaceholderText>{item.title}</PlaceholderText>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A8B0C2]">
                      <PlaceholderText>{item.summary}</PlaceholderText>
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
