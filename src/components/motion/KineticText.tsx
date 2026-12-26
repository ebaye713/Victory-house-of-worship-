import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useElementScrollProgress } from '../../hooks/useElementScrollProgress';
import { useLowPowerOrMobile } from '../../hooks/useLowPower';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { EDITORIAL_EASE } from './MotionPrimitives';

/* 1. SplitText: character mask rise for headlines (aria-label on parent, aria-hidden on spans) */
interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  trigger?: 'inView' | 'mount';
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

export function SplitText({
  text,
  className = '',
  delay = 0,
  stagger = 0.028,
  trigger = 'inView',
  as = 'span',
}: SplitTextProps) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.28 });
  const shouldShow = reduced || trigger === 'mount' || inView;

  const words = useMemo(() => text.split(' '), [text]);
  const Tag = as;

  if (reduced) {
    return (
      <Tag className={className} aria-label={text}>
        {text}
      </Tag>
    );
  }

  let charCursor = 0;

  return (
    <Tag ref={ref as never} className={className} aria-label={text}>
      {words.map((word, wIdx) => (
        <span
          key={`${word}-${wIdx}`}
          className="inline-block whitespace-nowrap align-baseline"
          aria-hidden="true"
        >
          {word.split('').map((ch, cIdx) => {
            const idx = charCursor++;
            return (
              <span
                key={`${ch}-${cIdx}`}
                className="inline-block overflow-hidden align-baseline pb-[0.06em]"
              >
                <motion.span
                  className="inline-block will-change-transform"
                  initial={{ y: '108%', opacity: 0.01 }}
                  animate={
                    shouldShow
                      ? { y: '0%', opacity: 1 }
                      : { y: '108%', opacity: 0.01 }
                  }
                  transition={{
                    duration: 0.68,
                    delay: delay + idx * stagger,
                    ease: EDITORIAL_EASE,
                  }}
                >
                  {ch}
                </motion.span>
              </span>
            );
          })}
          {wIdx < words.length - 1 && (
            <span className="inline-block w-[0.26em]">&nbsp;</span>
          )}
        </span>
      ))}
    </Tag>
  );
}

/* 2. LineReveal: gold vertical bar sweeps across and unveils each line */
interface LineRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  tone?: 'dark' | 'light';
}

export function LineReveal({
  children,
  className = '',
  delay = 0,
  tone = 'dark',
}: LineRevealProps) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        initial={{ clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.2 }}
        animate={
          inView
            ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
            : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.2 }
        }
        transition={{ duration: 0.82, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
      <motion.span
        aria-hidden="true"
        initial={{ left: '0%', opacity: 1, scaleY: 0.7 }}
        animate={
          inView
            ? { left: '100%', opacity: [1, 1, 0], scaleY: 1 }
            : { left: '0%', opacity: 0, scaleY: 0.7 }
        }
        transition={{ duration: 0.85, delay, ease: EDITORIAL_EASE }}
        className={`pointer-events-none absolute bottom-0 top-0 w-[2px] ${
          tone === 'dark' ? 'bg-[#E2C685]' : 'bg-[#9E7E41]'
        }`}
      />
    </div>
  );
}

/* 3. ScrubToRead: words brighten progressively as the visitor scrolls through the section */
interface ScrubToReadProps {
  text: string;
  className?: string;
}

export function ScrubToRead({ text, className = '' }: ScrubToReadProps) {
  const reduced = useReducedMotionPref();
  const simplified = useLowPowerOrMobile();
  const containerRef = useRef<HTMLParagraphElement>(null);
  const progress = useElementScrollProgress(
    containerRef,
    'scrub',
    !reduced && !simplified,
  );
  const words = useMemo(() => text.split(' '), [text]);

  if (reduced || simplified) {
    return <p className={className}>{text}</p>;
  }

  return (
    <p ref={containerRef} className={className} aria-label={text}>
      {words.map((word, idx) => {
        const start = idx / words.length;
        const end = Math.min(1, start + 1.3 / words.length);
        return (
          <ScrubWord
            key={`${word}-${idx}`}
            word={word}
            range={[start, end]}
            progress={progress}
          />
        );
      })}
    </p>
  );
}

function ScrubWord({
  word,
  range,
  progress,
}: {
  word: string;
  range: [number, number];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return (
    <motion.span
      style={{ opacity }}
      aria-hidden="true"
      className="mr-[0.26em] inline-block will-change-transform"
    >
      {word}
    </motion.span>
  );
}

/* 4. OutlineToFill: outlined headline fills with gold as it enters view */
interface OutlineToFillProps {
  text: string;
  className?: string;
}

export function OutlineToFill({ text, className = '' }: OutlineToFillProps) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  if (reduced) {
    return <span className={`text-[#E2C685] ${className}`}>{text}</span>;
  }

  return (
    <span ref={ref} className={`relative inline-block ${className}`} aria-label={text}>
      <span
        aria-hidden="true"
        className="block text-transparent [-webkit-text-stroke:1.2px_#C9A45C]"
      >
        {text}
      </span>
      <motion.span
        aria-hidden="true"
        initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
        animate={
          inView
            ? { clipPath: 'inset(0% 0% 0% 0%)' }
            : { clipPath: 'inset(0% 100% 0% 0%)' }
        }
        transition={{ duration: 1.05, ease: EDITORIAL_EASE }}
        className="absolute inset-0 block text-[#E2C685]"
      >
        {text}
      </motion.span>
    </span>
  );
}

/* 5. ScrambleText: dates, labels, and numbers decode into place */
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

interface ScrambleTextProps {
  text: string;
  className?: string;
  durationMs?: number;
}

export function ScrambleText({
  text,
  className = '',
  durationMs = 680,
}: ScrambleTextProps) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (reduced || !inView) {
      setDisplay(text);
      return;
    }
    let raf = 0;
    const start = performance.now();

    const frame = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      const revealed = Math.floor(p * text.length);
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ' || ch === '·' || ch === '[' || ch === ']' || ch === '-' || i < revealed) {
          out += ch;
        } else {
          out += SCRAMBLE_CHARS[(i * 7 + Math.floor(now / 38)) % SCRAMBLE_CHARS.length];
        }
      }
      setDisplay(out);
      if (p < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        setDisplay(text);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [inView, text, durationMs, reduced]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}

/* 6. TypeWriter: quotes & hero eyebrow type out with blinking gold caret */
interface TypeWriterProps {
  text: string;
  className?: string;
  speedMs?: number;
  startWhenVisible?: boolean;
  showCaret?: boolean;
  restartKey?: string | number;
}

export function TypeWriter({
  text,
  className = '',
  speedMs = 28,
  startWhenVisible = false,
  showCaret = true,
  restartKey,
}: TypeWriterProps) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const active = !startWhenVisible || inView;
  const [count, setCount] = useState(reduced ? text.length : 0);

  useEffect(() => {
    if (reduced) {
      setCount(text.length);
      return;
    }
    if (!active) return;
    setCount(0);
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 1;
      setCount(idx);
      if (idx >= text.length) window.clearInterval(timer);
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [text, speedMs, active, reduced, restartKey]);

  return (
    <span ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">
        {text.slice(0, count)}
        {showCaret && !reduced && <span className="gold-caret" aria-hidden="true" />}
      </span>
    </span>
  );
}

/* 7. WordSwap: cycles Worship, Word, Welcome, Victory smoothly */
export function WordSwap({
  words,
  className = '',
  intervalMs = 2800,
}: {
  words: string[];
  className?: string;
  intervalMs?: number;
}) {
  const reduced = useReducedMotionPref();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced || words.length <= 1) return;
    const timer = window.setInterval(
      () => setIndex((prev) => (prev + 1) % words.length),
      intervalMs,
    );
    return () => window.clearInterval(timer);
  }, [words.length, intervalMs, reduced]);

  const current = words[index] ?? '';

  return (
    <span className={`relative inline-block overflow-hidden align-baseline ${className}`}>
      <AnimatePresence mode="wait">
        <motion.span
          key={current}
          initial={reduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
          transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
          className="inline-block"
        >
          {current}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* 8. RollingNumber: odometer / rolling digit display */
export function RollingDigits({
  value,
  className = '',
}: {
  value: string;
  className?: string;
}) {
  const reduced = useReducedMotionPref();

  return (
    <span className={`inline-flex tabular-nums ${className}`} aria-label={value}>
      {value.split('').map((ch, idx) => (
        <span
          key={`${idx}`}
          className="relative inline-block h-[1.15em] overflow-hidden align-baseline"
          aria-hidden="true"
        >
          <AnimatePresence mode="popLayout">
            <motion.span
              key={ch}
              initial={reduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { y: '-100%', opacity: 0 }}
              transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
              className="inline-block"
            >
              {ch}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

/* 9. DriftingSectionWord: giant background typographic word drifting with scroll */
export function DriftingSectionWord({
  word,
  tone = 'dark',
  className = '',
}: {
  word: string;
  tone?: 'dark' | 'light';
  className?: string;
}) {
  const reduced = useReducedMotionPref();
  const simplified = useLowPowerOrMobile();
  const ref = useRef<HTMLDivElement>(null);
  const progress = useElementScrollProgress(
    ref,
    'enter-exit',
    !reduced && !simplified,
  );
  const x = useTransform(progress, [0, 1], ['-6%', '6%']);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <motion.span
        style={reduced || simplified ? undefined : { x }}
        className={`block whitespace-nowrap font-serif text-[clamp(4.5rem,14vw,12rem)] font-medium uppercase leading-none tracking-[0.06em] ${
          tone === 'dark' ? 'text-[#C9A45C]/[0.06]' : 'text-[#070B14]/[0.04]'
        }`}
      >
        {word}
      </motion.span>
    </div>
  );
}

/* 10. SectionTopRule: thin gold line draws across each section top on entry */
export function SectionTopRule({
  tone = 'dark',
  className = '',
}: {
  tone?: 'dark' | 'light';
  className?: string;
}) {
  const reduced = useReducedMotionPref();
  return (
    <motion.div
      aria-hidden="true"
      initial={reduced ? { opacity: 0.5 } : { scaleX: 0 }}
      whileInView={reduced ? { opacity: 1 } : { scaleX: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.0, ease: EDITORIAL_EASE }}
      className={`h-px w-full origin-left ${
        tone === 'dark'
          ? 'bg-gradient-to-r from-[#C9A45C]/0 via-[#C9A45C]/55 to-[#C9A45C]/0'
          : 'bg-gradient-to-r from-[#9E7E41]/0 via-[#9E7E41]/45 to-[#9E7E41]/0'
      } ${className}`}
    />
  );
}

/* 11. EqualiserBars: animated equalizer bars for playing sermon audio */
export function EqualiserBars({ playing }: { playing: boolean }) {
  return (
    <span aria-hidden="true" className="inline-flex h-4 items-end gap-[2.5px]">
      <span
        className={`w-[2.5px] origin-bottom rounded-full bg-[#E2C685] ${
          playing ? 'h-full eq-bar-1' : 'h-1.5 opacity-45'
        }`}
      />
      <span
        className={`w-[2.5px] origin-bottom rounded-full bg-[#C9A45C] ${
          playing ? 'h-full eq-bar-2' : 'h-2.5 opacity-45'
        }`}
      />
      <span
        className={`w-[2.5px] origin-bottom rounded-full bg-[#E2C685] ${
          playing ? 'h-full eq-bar-3' : 'h-1.5 opacity-45'
        }`}
      />
      <span
        className={`w-[2.5px] origin-bottom rounded-full bg-[#C9A45C] ${
          playing ? 'h-full eq-bar-4' : 'h-2 opacity-45'
        }`}
      />
    </span>
  );
}
