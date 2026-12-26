import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Play, X } from 'lucide-react';
import { isPlaceholderValue } from '../../data/siteConfig';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { PlaceholderText } from './PlaceholderText';

export interface VideoPayload {
  title: string;
  subtitle?: string;
  youtubeId?: string;
}

interface VideoModalProps {
  video: VideoPayload | null;
  onClose: () => void;
}

export function VideoModal({ video, onClose }: VideoModalProps) {
  const [started, setStarted] = useState(false);

  useEffect(() => {
    setStarted(false);
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [video, onClose]);

  const validId = Boolean(video?.youtubeId && !isPlaceholderValue(video.youtubeId));

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/82 p-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={video.title}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[#C9A45C]/30 bg-[#0D1424]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div className="min-w-0">
                <h3 className="truncate font-display text-base font-bold text-[#F7F5F0] md:text-lg">
                  <PlaceholderText>{video.title}</PlaceholderText>
                </h3>
                {video.subtitle && (
                  <p className="truncate text-xs text-[#A8B0C2]">{video.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                aria-label="Close video modal"
                onClick={onClose}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/80 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative aspect-[16/9] w-full bg-[#070B14]">
              {validId && video.youtubeId ? (
                started ? (
                  <iframe
                    title={video.title}
                    src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(
                      video.youtubeId,
                    )}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setStarted(true)}
                    className="flex h-full w-full flex-col items-center justify-center gap-4 text-[#F7F5F0]"
                  >
                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#C9A45C] text-[#070B14] transition-transform hover:scale-105">
                      <Play className="h-8 w-8 translate-x-0.5 fill-current" />
                    </span>
                    <span className="text-sm font-semibold">Tap to play video</span>
                  </button>
                )
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <p className="font-serif text-2xl text-[#E2C685]">
                    Video coming soon
                  </p>
                  <p className="mt-2 max-w-md text-sm text-[#A8B0C2]">
                    No YouTube video ID has been added for this sermon yet. Once the
                    church media team supplies it in <code className="text-[#E2C685]">content.ts</code>,
                    it will play right here without leaving the site.
                  </p>
                  <a
                    href="https://www.youtube.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#C9A45C]/40 px-4 py-2 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
                  >
                    <span>Visit YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
