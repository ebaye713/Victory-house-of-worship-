import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, Sparkles } from 'lucide-react';
import { beliefsList, scriptures } from '../../data/content';
import { historyData } from '../../data/history';
import { useLowPowerOrMobile } from '../../hooks/useLowPower';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { SectionTopRule, SplitText } from '../motion/KineticText';
import { EDITORIAL_EASE, Reveal } from '../motion/MotionPrimitives';
import { Accordion } from '../ui/Accordion';

type StatementKey = 'vision' | 'mission';

interface StatementItem {
  key: StatementKey;
  index: string;
  label: string;
  watermark: string;
  eyebrow: string;
  text: string;
  summary: string;
  accentClass: string;
  scriptureRef: string;
}

const STATEMENTS: StatementItem[] = [
  {
    key: 'vision',
    index: '01',
    label: 'Our Vision',
    watermark: 'VISION',
    eyebrow: 'Where God Is Leading Us',
    text: historyData.vision,
    summary: 'A welcoming sanctuary of hope, worship, and renewal for Ikom and beyond.',
    accentClass: 'text-[#F7F5F0]',
    scriptureRef: scriptures.john1v5.reference,
  },
  {
    key: 'mission',
    index: '02',
    label: 'Our Mission',
    watermark: 'MISSION',
    eyebrow: 'How We Live It Daily',
    text: historyData.mission,
    summary: 'Loving God wholeheartedly, strengthening families, and serving with grace.',
    accentClass: 'text-[#E2C685]',
    scriptureRef: scriptures.matthew11v28.reference,
  },
];

const AUTO_SWITCH_MS = 7500;

/**
 * Splits a statement into individually masked words that rise cleanly in sequence
 * with an antique-gold luminous settling animation.
 */
function LuminousStatement({
  text,
  accentClass,
  reduced,
}: {
  text: string;
  accentClass: string;
  reduced: boolean;
}) {
  const words = text.split(' ');

  if (reduced) {
    return (
      <p
        className={`font-serif text-[1.85rem] font-medium leading-[1.22] tracking-[-0.01em] sm:text-4xl md:text-[2.85rem] ${accentClass}`}
      >
        &ldquo;{text}&rdquo;
      </p>
    );
  }

  return (
    <p
      className={`font-serif text-[1.85rem] font-medium leading-[1.22] tracking-[-0.01em] sm:text-4xl md:text-[2.85rem] ${accentClass}`}
    >
      <span className="mr-1 inline-block text-[#C9A45C]" aria-hidden="true">
        &ldquo;
      </span>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden pb-[0.14em] align-bottom"
        >
          <motion.span
            className="inline-block"
            initial={{ y: '108%', opacity: 0, filter: 'blur(4px)' }}
            animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: '-85%', opacity: 0, filter: 'blur(3px)' }}
            transition={{
              duration: 0.62,
              delay: idx * 0.028,
              ease: EDITORIAL_EASE,
            }}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
      <motion.span
        className="ml-1 inline-block text-[#C9A45C]"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35, delay: words.length * 0.025 }}
        aria-hidden="true"
      >
        &rdquo;
      </motion.span>
    </p>
  );
}

export function VisionSection() {
  const reduced = useReducedMotionPref();
  const simplified = useLowPowerOrMobile();
  const [activeKey, setActiveKey] = useState<StatementKey>('vision');
  const [isPaused, setIsPaused] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 35, visible: false });
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeIndex = activeKey === 'vision' ? 0 : 1;
  const current = STATEMENTS[activeIndex];

  useEffect(() => {
    if (reduced || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveKey((prev) => (prev === 'vision' ? 'mission' : 'vision'));
    }, AUTO_SWITCH_MS);
    return () => window.clearInterval(timer);
  }, [reduced, isPaused, activeKey]);

  const handleSelect = (key: StatementKey) => {
    setActiveKey(key);
    setIsPaused(true);
  };

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    if (simplified || reduced || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y, visible: true });
  };

  return (
    <section
      id="vision"
      className="relative overflow-hidden bg-[#0D1424] px-5 py-16 text-[#F7F5F0] md:px-10 md:py-24"
    >
      <SectionTopRule tone="dark" className="absolute left-0 right-0 top-0" />

      <div className="mx-auto max-w-[1200px]">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                Vision · Mission · Beliefs
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium md:text-5xl">
                <SplitText text="What Guides Us" />
              </h2>
            </div>

            {/* Interactive Shared-Element Switcher */}
            <div
              role="tablist"
              aria-label="Switch between Vision and Mission"
              className="inline-flex w-fit items-center rounded-full border border-[#C9A45C]/30 bg-[#070B14]/85 p-1"
            >
              {STATEMENTS.map((item) => {
                const selected = item.key === activeKey;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`statement-panel-${item.key}`}
                    onClick={() => handleSelect(item.key)}
                    className={`relative min-h-[42px] rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                      selected ? 'text-[#070B14]' : 'text-[#A8B0C2] hover:text-[#F7F5F0]'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="vision-mission-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#C9A45C]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      {item.key === 'vision' ? (
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{item.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Illuminated Sanctuary Statement Stage */}
        <div
          ref={stageRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            setIsPaused(false);
            setSpotlight((prev) => ({ ...prev, visible: false }));
          }}
          onMouseMove={handlePointerMove}
          className="relative mt-9 overflow-hidden rounded-[2rem] border border-[#C9A45C]/28 bg-[#070B14] px-6 py-12 sm:px-10 md:px-16 md:py-16"
        >
          {/* Ambient Counter-Rotating Sacred Geometry Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-[380px] w-[380px] opacity-35 md:-right-16 md:-top-20 md:h-[480px] md:w-[480px]"
          >
            <motion.svg
              viewBox="0 0 200 200"
              className="h-full w-full text-[#C9A45C]"
              animate={reduced || simplified ? undefined : { rotate: 360 }}
              transition={{ duration: 72, repeat: Infinity, ease: 'linear' }}
            >
              <circle
                cx="100"
                cy="100"
                r="92"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.35"
                strokeDasharray="2 5"
              />
              <circle
                cx="100"
                cy="100"
                r="72"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.4"
                opacity="0.7"
              />
              <line x1="100" y1="6" x2="100" y2="194" stroke="currentColor" strokeWidth="0.25" opacity="0.45" />
              <line x1="6" y1="100" x2="194" y2="100" stroke="currentColor" strokeWidth="0.25" opacity="0.45" />
            </motion.svg>
            <motion.svg
              viewBox="0 0 200 200"
              className="absolute inset-0 h-full w-full text-[#E2C685]"
              animate={reduced || simplified ? undefined : { rotate: -360 }}
              transition={{ duration: 96, repeat: Infinity, ease: 'linear' }}
            >
              <polygon
                points="100,28 172,100 100,172 28,100"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.35"
                opacity="0.45"
              />
            </motion.svg>
          </div>

          {/* Soft pointer-tracking golden aura (desktop only) */}
          {!simplified && !reduced && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                opacity: spotlight.visible ? 1 : 0.45,
                background: `radial-gradient(460px circle at ${spotlight.x}% ${spotlight.y}%, rgba(201, 164, 92, 0.14), transparent 70%)`,
              }}
            />
          )}

          {/* Architectural corner ticks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-5 top-5 h-6 w-6 border-l border-t border-[#C9A45C]/60"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 right-5 h-6 w-6 border-b border-r border-[#C9A45C]/60"
          />

          {/* Parallax Giant Background Watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-3 flex select-none justify-center overflow-hidden md:bottom-2"
          >
            <AnimatePresence mode="wait">
              <motion.span
                key={current.watermark}
                initial={{ opacity: 0, x: activeKey === 'vision' ? -38 : 38 }}
                animate={{ opacity: 0.055, x: 0 }}
                exit={{ opacity: 0, x: activeKey === 'vision' ? 38 : -38 }}
                transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
                className="font-serif text-[4.5rem] font-semibold tracking-[0.28em] text-[#C9A45C] sm:text-[7rem] md:text-[9.5rem]"
              >
                {current.watermark}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* Active Statement Content */}
          <div
            id={`statement-panel-${current.key}`}
            role="tabpanel"
            className="relative z-10 mx-auto max-w-4xl text-center"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={current.key}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="flex min-h-[210px] flex-col items-center justify-center md:min-h-[240px]"
              >
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                  className="mb-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C9A45C]"
                >
                  <span className="font-serif text-sm tracking-normal text-[#E2C685]">
                    {current.index}
                  </span>
                  <span className="h-[1px] w-7 bg-[#C9A45C]/60" aria-hidden="true" />
                  <span>{current.eyebrow}</span>
                </motion.div>

                <LuminousStatement
                  text={current.text}
                  accentClass={current.accentClass}
                  reduced={reduced}
                />

                {/* Center-outward self-drawing gold rule */}
                <motion.div
                  aria-hidden="true"
                  className="mt-8 h-[1px] w-36 bg-gradient-to-r from-transparent via-[#C9A45C] to-transparent"
                  initial={{ scaleX: 0, opacity: 0 }}
                  animate={{ scaleX: 1, opacity: 1 }}
                  transition={{ duration: 0.75, delay: 0.25, ease: EDITORIAL_EASE }}
                />

                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.32 }}
                  className="mt-3 text-xs font-medium uppercase tracking-[0.2em] text-[#A8B0C2]"
                >
                  {current.label} · {current.scriptureRef}
                </motion.p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Subtle Auto-Advance Progress Hairline */}
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/8" aria-hidden="true">
            {!reduced && !isPaused && (
              <motion.div
                key={`${activeKey}-bar`}
                className="h-full origin-left bg-gradient-to-r from-[#9E7E41] via-[#E2C685] to-[#C9A45C]"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: AUTO_SWITCH_MS / 1000, ease: 'linear' }}
              />
            )}
          </div>
        </div>

        {/* Dual Selector Cards below stage so visitors can read & jump directly */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {STATEMENTS.map((item) => {
            const selected = item.key === activeKey;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelect(item.key)}
                className={`group relative overflow-hidden rounded-2xl border p-5 text-left transition-colors md:px-6 ${
                  selected
                    ? 'border-[#C9A45C]/65 bg-[#070B14]'
                    : 'border-white/10 bg-[#070B14]/45 hover:border-[#C9A45C]/40'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="vision-card-accent"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute bottom-0 left-0 top-0 w-[3px] bg-[#C9A45C]"
                    aria-hidden="true"
                  />
                )}
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
                    {item.index} · {item.label}
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full transition-colors ${
                      selected ? 'bg-[#E2C685]' : 'bg-white/20 group-hover:bg-[#C9A45C]/60'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    selected ? 'text-[#F7F5F0]' : 'text-[#A8B0C2]'
                  }`}
                >
                  {item.summary}
                </p>
              </button>
            );
          })}
        </div>

        {/* Core Beliefs accordion (collapsed by default) */}
        <div className="mt-12">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
            Core Beliefs
          </p>
          <div className="mt-4">
            <Accordion
              tone="dark"
              items={beliefsList.map((belief) => ({
                id: belief.id,
                title: belief.title,
                content: (
                  <div className="space-y-1.5">
                    <p>{belief.summary}</p>
                    <p className="text-xs text-[#C9A45C]">{belief.scripturePlaceholder}</p>
                  </div>
                ),
              }))}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
