import { ArrowRight, Clock, User } from 'lucide-react';
import { useState } from 'react';
import { ministriesList, type MinistryItem } from '../../data/content';
import { churchImages } from '../../data/images';
import { SectionTopRule, SplitText } from '../motion/KineticText';
import { Reveal } from '../motion/MotionPrimitives';
import { MinistrySignupModal } from '../ui/DetailModals';

export function MinistriesSection() {
  const [signupMinistry, setSignupMinistry] = useState<MinistryItem | null>(null);

  return (
    <section
      id="ministries"
      className="relative overflow-hidden bg-[#F7F5F0] px-5 py-16 text-[#0F141F] md:px-10 md:py-24"
    >
      <SectionTopRule tone="light" className="absolute left-0 right-0 top-0" />

      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7E41]">
            Belong &amp; Serve
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium md:text-5xl">
            <SplitText text="Church Ministries" />
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-6">
          {ministriesList.map((item, idx) => {
            const img = churchImages[item.imageKey];
            const spanClass = idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3';
            return (
              <Reveal key={item.id} delay={idx * 0.05} className={`${spanClass} h-full`}>
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#0F141F]/10 bg-white transition-colors hover:border-[#9E7E41]/60">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0D1424]">
                    <img
                      src={img.src}
                      alt={item.name}
                      loading="lazy"
                      width={800}
                      height={450}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                        img.objectPosition ?? 'object-center'
                      }`}
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-[#070B14]/75 px-3 py-1 font-serif text-xs tabular-nums text-[#E2C685] backdrop-blur-md">
                      {item.index}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    <h3 className="font-serif text-2xl font-medium text-[#0F141F]">
                      {item.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4B5262]">
                      {item.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#4B5262]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#9E7E41]" aria-hidden="true" />
                        <span>{item.meetingTimePlaceholder}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-[#9E7E41]" aria-hidden="true" />
                        <span>{item.leaderPlaceholder}</span>
                      </span>
                    </div>

                    <div className="mt-auto pt-5">
                      <button
                        type="button"
                        onClick={() => setSignupMinistry(item)}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#070B14] px-5 py-2 text-xs font-semibold text-[#E2C685] transition-colors hover:bg-[#121C33]"
                      >
                        <span>Join {item.name}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>

      <MinistrySignupModal
        ministry={signupMinistry}
        onClose={() => setSignupMinistry(null)}
      />
    </section>
  );
}
