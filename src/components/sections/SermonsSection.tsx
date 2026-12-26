import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { sermonsCatalog } from '../../data/content';
import { churchImages } from '../../data/images';
import { buildWhatsAppUrl, siteConfig } from '../../data/siteConfig';
import { LineReveal, SectionTopRule } from '../motion/KineticText';
import { Reveal } from '../motion/MotionPrimitives';

export function SermonsSection() {
  const allSermonsWhatsApp = buildWhatsAppUrl(
    `Hello ${siteConfig.name}, I would love to receive past worship videos and sermon recordings.`,
  );

  return (
    <section
      id="sermons"
      className="relative overflow-hidden bg-[#F7F5F0] px-5 py-16 text-[#0F141F] md:px-10 md:py-24"
    >
      <SectionTopRule tone="light" className="absolute left-0 right-0 top-0" />

      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7E41]">
              Past Videos &amp; Sermons
            </p>
            <LineReveal tone="light" className="mt-2">
              <h2 className="font-serif text-4xl font-medium md:text-5xl">
                Recent Messages
              </h2>
            </LineReveal>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4B5262]">
              Missed a service or want to revisit a message? Request any past sermon
              video or audio directly from our church on WhatsApp.
            </p>
          </div>

          <a
            href={allSermonsWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-full bg-[#070B14] px-6 py-2.5 text-xs font-bold text-[#E2C685] transition-colors hover:bg-[#121C33]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Past Sermons on WhatsApp</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {sermonsCatalog.map((sermon, idx) => {
            const img = churchImages[sermon.imageKey];
            const msgUrl = buildWhatsAppUrl(
              `Hello ${siteConfig.name}, please send me the past sermon: "${sermon.title}" by ${sermon.speaker}.`,
            );
            return (
              <Reveal key={sermon.id} delay={idx * 0.05}>
                <a
                  href={msgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full gap-4 overflow-hidden rounded-3xl border border-[#0F141F]/10 bg-white p-4 transition-colors hover:border-[#9E7E41]/60 sm:items-center sm:p-5"
                >
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#0D1424] sm:h-28 sm:w-28">
                    <img
                      src={img.src}
                      alt={sermon.title}
                      loading="lazy"
                      width={224}
                      height={224}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                        img.objectPosition ?? 'object-center'
                      }`}
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9E7E41]">
                      {sermon.category} · {sermon.scripturePlaceholder}
                    </p>
                    <h3 className="mt-1 font-display text-base font-bold leading-snug text-[#0F141F] group-hover:text-[#9E7E41]">
                      {sermon.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#4B5262]">{sermon.speaker}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F141F] group-hover:text-[#9E7E41]">
                      <MessageCircle className="h-3.5 w-3.5 text-[#9E7E41]" aria-hidden="true" />
                      <span>Open on WhatsApp</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </div>
                </a>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
