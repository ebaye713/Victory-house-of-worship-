import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { historyData } from '../../data/history';
import { scriptures } from '../../data/content';
import { SectionTopRule, SplitText } from '../motion/KineticText';
import { EDITORIAL_EASE, MaskReveal } from '../motion/MotionPrimitives';
import { ChurchImage } from '../ui/ChurchImage';

/**
 * Our Story / Journey — Compact intro with click-to-reveal chapters.
 */
export function StorySection() {
  const [showJourney, setShowJourney] = useState(false);

  return (
    <section
      id="story"
      className="relative bg-[#F7F5F0] px-5 py-14 text-[#0F141F] md:px-10 md:py-20"
    >
      <SectionTopRule tone="light" className="absolute left-0 right-0 top-0" />

      <div className="mx-auto max-w-[1200px]">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Arched sanctuary photo */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:mx-0">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 -right-3 left-3 top-3 rounded-t-[180px] rounded-b-[2rem] border border-[#C9A45C]/60"
              />
              <MaskReveal className="relative z-10">
                <ChurchImage
                  imageKey="aboutWorship"
                  aspectClass="aspect-[4/5]"
                  roundedClass="rounded-t-[180px] rounded-b-[2rem]"
                />
              </MaskReveal>
            </div>
          </div>

          {/* Right: Intro + click-to-reveal journey chapters */}
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7E41]">
              Our Story &amp; Journey
            </p>
            <h2 className="mt-2 font-serif text-4xl font-medium leading-tight md:text-5xl">
              <SplitText text="Built on Faith, Prayer & Welcome" />
            </h2>
            <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-[#4B5262] md:text-base">
              Victory House of Worship International was established to spread the Gospel
              of Jesus Christ, raise believers in faith, and build a welcoming worship
              community in Ikom and beyond.
            </p>

            <div className="mt-6">
              <button
                type="button"
                aria-expanded={showJourney}
                onClick={() => setShowJourney((prev) => !prev)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#9E7E41]/55 bg-white px-6 py-3 text-sm font-semibold text-[#0F141F] transition-colors hover:bg-[#070B14] hover:text-[#E2C685]"
              >
                <span>{showJourney ? 'Hide Our Journey' : 'Read Our Journey'}</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#9E7E41] transition-transform duration-300 ${
                    showJourney ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <AnimatePresence initial={false}>
              {showJourney && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
                  className="overflow-hidden"
                >
                  <div className="mt-7 space-y-5">
                    {historyData.chapters.map((chapter) => (
                      <div
                        key={chapter.index}
                        className="flex gap-4 border-l-2 border-[#C9A45C]/50 pl-5"
                      >
                        <span className="shrink-0 font-serif text-lg tabular-nums text-[#9E7E41]">
                          {chapter.index}
                        </span>
                        <div>
                          <h3 className="font-display text-base font-bold text-[#0F141F]">
                            {chapter.label}
                          </h3>
                          <p className="mt-1.5 max-w-[65ch] text-sm leading-relaxed text-[#4B5262]">
                            {chapter.body}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <blockquote className="mt-8 border-t border-[#9E7E41]/25 pt-5">
              <p className="font-serif text-lg italic text-[#0F141F] md:text-xl">
                &ldquo;{scriptures.psalm122v1.text}&rdquo;
              </p>
              <footer className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                {scriptures.psalm122v1.reference}
              </footer>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
