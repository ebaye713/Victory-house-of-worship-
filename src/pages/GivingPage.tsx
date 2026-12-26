import { ShieldCheck } from 'lucide-react';
import { givingChannels, givingFaqs, scriptures } from '../data/content';
import { siteConfig } from '../data/siteConfig';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { PageHero } from '../components/layout/PageHero';
import { SpotlightCard } from '../components/motion/MotionPrimitives';
import { Accordion } from '../components/ui/Accordion';
import { CopyButton } from '../components/ui/CopyButton';
import { PlaceholderText } from '../components/ui/PlaceholderText';

export default function GivingPage() {
  useDocumentMeta({
    title: 'Giving',
    description:
      'Tithes, offerings, and diaspora giving information for Victory House of Worship International. Always verify bank details on +234 803 689 9774.',
  });

  return (
    <>
      <PageHero
        eyebrow="Stewardship & Generosity"
        title="Partner in"
        accentWord="Giving"
        subtitle={`“${scriptures.corinthians9v7.text}” — ${scriptures.corinthians9v7.reference}`}
        imageKey="prayerPortrait"
      />

      <section className="bg-[#F7F5F0] px-5 py-24 text-[#0F141F] md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-2">
            {givingChannels.map((channel) => (
              <SpotlightCard key={channel.id} variant="light" className="p-8">
                <h2 className="font-serif text-3xl font-medium">
                  {channel.title}
                </h2>
                <p className="mt-1.5 text-sm text-[#4B5262]">{channel.subtitle}</p>
                <div className="mt-6 divide-y divide-[#0F141F]/10">
                  {channel.fields.map((field) => (
                    <div
                      key={field.id}
                      className="flex flex-col items-start justify-between gap-3 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                          {field.label}
                        </p>
                        <p className="mt-1 break-words font-mono text-sm">
                          <PlaceholderText tone="light">
                            {field.valuePlaceholder}
                          </PlaceholderText>
                        </p>
                      </div>
                      <CopyButton
                        value={field.valuePlaceholder}
                        label={field.label}
                        tone="light"
                      />
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            ))}
          </div>

          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#9E7E41]/30 bg-white p-5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#9E7E41]" />
            <p className="text-sm text-[#4B5262]">
              For your protection, always verify bank details directly on{' '}
              <a
                href={siteConfig.phoneHref}
                className="font-semibold text-[#0F141F] underline"
              >
                {siteConfig.phoneDisplay}
              </a>{' '}
              before making any transfer.
            </p>
          </div>

          <div className="mt-16 max-w-4xl">
            <h2 className="font-serif text-3xl font-medium">Giving Questions</h2>
            <div className="mt-6">
              <Accordion
                tone="light"
                items={givingFaqs.map((f) => ({
                  id: f.id,
                  title: f.question,
                  content: <p>{f.answer}</p>,
                }))}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
