import { leadershipProfiles } from '../data/content';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { PageHero } from '../components/layout/PageHero';
import { BrandMark } from '../components/motion/BrandMark';
import { Reveal, SpotlightCard } from '../components/motion/MotionPrimitives';
import { ChurchImage } from '../components/ui/ChurchImage';
import { PlaceholderText } from '../components/ui/PlaceholderText';

export default function LeadershipPage() {
  useDocumentMeta({
    title: 'Leadership',
    description:
      'Leadership and pastoral team placeholders for Victory House of Worship International in Ikom, Cross River State, Nigeria.',
  });

  const lead = leadershipProfiles.find((p) => p.featured);
  const team = leadershipProfiles.filter((p) => !p.featured);

  return (
    <>
      <PageHero
        eyebrow="Shepherding & Service"
        title="Our"
        accentWord="Leadership"
        subtitle="Verified pastoral names, titles, and biographies will be published here directly by Victory House of Worship International."
        imageKey="heroSanctuary"
      />

      <section className="bg-[#F7F5F0] px-5 py-24 text-[#0F141F] md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          {lead && (
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <ChurchImage
                  imageKey={lead.imageKey ?? 'leadMinisterPortrait'}
                  aspectClass="aspect-[3/4]"
                  roundedClass="rounded-[2rem]"
                />
              </div>
              <Reveal className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7E41]">
                  <PlaceholderText tone="light">{lead.rolePlaceholder}</PlaceholderText>
                </p>
                <h2 className="mt-3 font-serif text-4xl font-medium md:text-5xl">
                  <PlaceholderText tone="light">{lead.namePlaceholder}</PlaceholderText>
                </h2>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4B5262]">
                  <PlaceholderText tone="light">{lead.bioPlaceholder}</PlaceholderText>
                </p>
              </Reveal>
            </div>
          )}

          <div className="mt-20 grid gap-7 md:grid-cols-3">
            {team.map((member) => (
              <SpotlightCard key={member.id} variant="light" className="p-7">
                {member.imageKey ? (
                  <ChurchImage
                    imageKey={member.imageKey}
                    aspectClass="aspect-[4/3]"
                    roundedClass="rounded-2xl"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-2xl border border-[#0F141F]/10 bg-[#EEEAE1] p-5 text-center">
                    <BrandMark className="h-9 w-9 text-[#9E7E41]" />
                    <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-[#4B5262]">
                      Replace with portrait
                    </p>
                  </div>
                )}
                <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                  <PlaceholderText tone="light">{member.rolePlaceholder}</PlaceholderText>
                </p>
                <h3 className="mt-1.5 font-display text-xl font-bold">
                  <PlaceholderText tone="light">{member.namePlaceholder}</PlaceholderText>
                </h3>
                <p className="mt-2 text-sm text-[#4B5262]">
                  <PlaceholderText tone="light">{member.bioPlaceholder}</PlaceholderText>
                </p>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
