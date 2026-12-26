import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Headphones, Play } from 'lucide-react';
import {
  sermonsCatalog,
  type SermonCategory,
  type SermonItem,
} from '../data/content';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { PageHero } from '../components/layout/PageHero';
import { EDITORIAL_EASE } from '../components/motion/MotionPrimitives';
import { AudioPlayer } from '../components/ui/AudioPlayer';
import { ChurchImage } from '../components/ui/ChurchImage';
import { PlaceholderText } from '../components/ui/PlaceholderText';
import { VideoModal, type VideoPayload } from '../components/ui/VideoModal';

const CATEGORIES: SermonCategory[] = ['All', 'Sunday Word', 'Prayer', 'Series'];

export default function SermonsPage() {
  useDocumentMeta({
    title: 'Sermons',
    description:
      'Watch and listen to sermons and teachings from Victory House of Worship International right on our website.',
  });

  const [category, setCategory] = useState<SermonCategory>('All');
  const [activeVideo, setActiveVideo] = useState<VideoPayload | null>(null);
  const [activeAudio, setActiveAudio] = useState<SermonItem | null>(null);

  const items = useMemo(
    () =>
      sermonsCatalog.filter(
        (s) => category === 'All' || s.category === category,
      ),
    [category],
  );

  return (
    <>
      <PageHero
        eyebrow="Word & Teaching"
        title="Sermons &"
        accentWord="Audio"
        subtitle="Watch video messages through our lazy-loaded youtube-nocookie facade or listen with our accessible audio player — without leaving the site."
        imageKey="saxophoneWorship"
      />

      <section className="bg-[#F7F5F0] px-5 py-24 text-[#0F141F] md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`relative min-h-[44px] rounded-full border px-5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#070B14] bg-[#070B14] text-[#E2C685]'
                      : 'border-[#0F141F]/18 bg-white text-[#4B5262] hover:border-[#9E7E41]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <motion.div
            layout
            className="mt-10 grid gap-7 md:grid-cols-2"
          >
            {items.map((sermon) => (
              <motion.article
                layout
                key={sermon.id}
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#0F141F]/10 bg-white"
              >
                <div className="relative">
                  <ChurchImage
                    imageKey={sermon.imageKey}
                    aspectClass="aspect-[16/10]"
                    roundedClass="rounded-none"
                  />
                  <button
                    type="button"
                    aria-label={`Watch ${sermon.title}`}
                    onClick={() =>
                      setActiveVideo({
                        title: sermon.title,
                        subtitle: sermon.speaker,
                        youtubeId: sermon.youtubeId,
                      })
                    }
                    className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#E2C685] bg-[#070B14]/65 text-[#E2C685] backdrop-blur-md transition-transform hover:scale-110"
                  >
                    <Play className="h-6 w-6 translate-x-0.5 fill-current" />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-7">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                    {sermon.category} ·{' '}
                    <PlaceholderText tone="light">
                      {sermon.datePlaceholder}
                    </PlaceholderText>
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-bold">
                    <PlaceholderText tone="light">{sermon.title}</PlaceholderText>
                  </h2>
                  <p className="mt-1 text-xs text-[#4B5262]">
                    <PlaceholderText tone="light">{sermon.speaker}</PlaceholderText> ·{' '}
                    <PlaceholderText tone="light">
                      {sermon.scripturePlaceholder}
                    </PlaceholderText>
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4B5262]">
                    <PlaceholderText tone="light">{sermon.summary}</PlaceholderText>
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveVideo({
                          title: sermon.title,
                          subtitle: sermon.speaker,
                          youtubeId: sermon.youtubeId,
                        })
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#070B14] px-5 py-2 text-xs font-semibold text-[#E2C685] hover:bg-[#121C33]"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      <span>Watch Video</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveAudio(sermon)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#0F141F]/20 px-5 py-2 text-xs font-semibold hover:border-[#9E7E41]"
                    >
                      <Headphones className="h-3.5 w-3.5" />
                      <span>Listen Audio</span>
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
      {activeAudio && (
        <AudioPlayer sermon={activeAudio} onClose={() => setActiveAudio(null)} />
      )}
    </>
  );
}
