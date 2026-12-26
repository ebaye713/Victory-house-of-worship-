import { motion } from 'framer-motion';
import { churchImages, type ImageKey } from '../../data/images';
import { EDITORIAL_EASE, GoldRule } from '../motion/MotionPrimitives';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  accentWord?: string;
  subtitle: string;
  imageKey: ImageKey;
}

export function PageHero({
  eyebrow,
  title,
  accentWord,
  subtitle,
  imageKey,
}: PageHeroProps) {
  const reduced = useReducedMotionPref();
  const asset = churchImages[imageKey];

  return (
    <section className="relative overflow-hidden bg-[#070B14] px-5 pb-16 pt-32 text-[#F7F5F0] md:px-10 md:pb-24 md:pt-40">
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <img
          src={asset.src}
          alt=""
          loading="eager"
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover ${asset.objectPosition ?? 'object-center'} opacity-75`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070B14]/68 via-[#070B14]/44 to-[#070B14]/92" />
        <div className="film-grain absolute inset-0 opacity-30" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">
        <motion.p
          initial={{ opacity: 0, y: reduced ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
          className="text-xs font-semibold uppercase tracking-[0.24em] text-[#C9A45C]"
        >
          {eyebrow}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: reduced ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.08, ease: EDITORIAL_EASE }}
          className="mt-4 max-w-4xl font-display text-[clamp(2.4rem,6vw,5rem)] font-extrabold leading-[1.02] tracking-tight"
        >
          {title}{' '}
          {accentWord && (
            <span className="font-serif font-medium italic text-[#E2C685]">
              {accentWord}
            </span>
          )}
        </motion.h1>
        <GoldRule className="mt-6 w-20" />
        <motion.p
          initial={{ opacity: 0, y: reduced ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.18, ease: EDITORIAL_EASE }}
          className="mt-5 max-w-2xl text-base leading-relaxed text-[#A8B0C2] md:text-lg"
        >
          {subtitle}
        </motion.p>
      </div>
    </section>
  );
}
