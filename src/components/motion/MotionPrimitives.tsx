import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useElementScrollProgress } from '../../hooks/useElementScrollProgress';
import { useLowPowerOrMobile } from '../../hooks/useLowPower';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

export function Reveal({
  children,
  delay = 0,
  className = '',
  y = 22,
}: RevealProps) {
  const reduced = useReducedMotionPref();

  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: reduced ? 0.3 : 0.72, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface MaskRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function MaskReveal({
  children,
  delay = 0,
  className = '',
}: MaskRevealProps) {
  const reduced = useReducedMotionPref();

  return (
    <motion.div
      initial={
        reduced
          ? { opacity: 0 }
          : { opacity: 0.2, clipPath: 'inset(12% 0% 12% 0% round 28px)' }
      }
      whileInView={
        reduced
          ? { opacity: 1 }
          : { opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 28px)' }
      }
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: reduced ? 0.35 : 0.85, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ParallaxProps {
  children: ReactNode;
  offset?: number;
  className?: string;
}

export function Parallax({
  children,
  offset = 36,
  className = '',
}: ParallaxProps) {
  const reduced = useReducedMotionPref();
  const simplified = useLowPowerOrMobile();
  const ref = useRef<HTMLDivElement>(null);
  const progress = useElementScrollProgress(
    ref,
    'enter-exit',
    !reduced && !simplified,
  );
  const y = useTransform(progress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={reduced || simplified ? undefined : { y }}>
        {children}
      </motion.div>
    </div>
  );
}

interface GoldRuleProps {
  className?: string;
  tone?: 'dark' | 'light';
}

export function GoldRule({ className = '', tone = 'dark' }: GoldRuleProps) {
  const reduced = useReducedMotionPref();
  const color = tone === 'dark' ? 'bg-[#C9A45C]/65' : 'bg-[#9E7E41]/60';

  return (
    <motion.div
      aria-hidden="true"
      initial={reduced ? { opacity: 0 } : { scaleX: 0 }}
      whileInView={reduced ? { opacity: 1 } : { scaleX: 1 }}
      viewport={{ once: true, amount: 0.5 }}
      transition={{ duration: 0.85, ease: EDITORIAL_EASE }}
      className={`h-px origin-left ${color} ${className}`}
    />
  );
}

interface MagneticProps {
  children: ReactNode;
  className?: string;
  strength?: number;
}

export function Magnetic({
  children,
  className = '',
  strength = 0.24,
}: MagneticProps) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 18 });
  const springY = useSpring(y, { stiffness: 220, damping: 18 });

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={reduced ? undefined : { x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  variant?: 'dark' | 'light';
}

export function SpotlightCard({
  children,
  className = '',
  variant = 'dark',
}: SpotlightCardProps) {
  const reduced = useReducedMotionPref();
  const simplified = useLowPowerOrMobile();
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduced || simplified || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setPos({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const surface =
    variant === 'dark'
      ? 'border border-[#C9A45C]/18 bg-[#0D1424]/78 backdrop-blur-xl text-[#F7F5F0] hover:border-[#C9A45C]/45'
      : 'border border-[#0F141F]/10 bg-white text-[#0F141F] hover:border-[#C9A45C]/55';

  const glowColor =
    variant === 'dark'
      ? 'rgba(201, 164, 92, 0.16)'
      : 'rgba(201, 164, 92, 0.14)';

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setPos((prev) => ({ ...prev, active: false }))}
      className={`group relative overflow-hidden rounded-3xl transition-transform duration-300 ${
        reduced || simplified ? '' : 'hover:-translate-y-1'
      } ${surface} ${className}`}
    >
      {!reduced && !simplified && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(380px circle at ${pos.x}% ${pos.y}%, ${glowColor}, transparent 68%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

interface CountUpProps {
  to: number;
  suffix?: string;
  className?: string;
}

export function CountUp({ to, suffix = '', className = '' }: CountUpProps) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [val, setVal] = useState(reduced ? to : 0);

  useEffect(() => {
    if (reduced) {
      setVal(to);
      return;
    }
    if (!inView) return;
    const duration = 900;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * to));
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, reduced]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {val}
      {suffix}
    </span>
  );
}

interface MarqueeProps {
  items: string[];
  className?: string;
}

export function Marquee({ items, className = '' }: MarqueeProps) {
  const reduced = useReducedMotionPref();
  const doubled = [...items, ...items];

  return (
    <div
      className={`marquee-wrapper overflow-hidden border-y border-[#C9A45C]/20 bg-[#0B111E] py-5 ${className}`}
      aria-hidden="true"
    >
      <div className={reduced ? 'flex flex-wrap justify-center gap-8 px-4' : 'marquee-track'}>
        {(reduced ? items : doubled).map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex shrink-0 items-center">
            <span className="px-7 font-serif text-2xl italic tracking-wide text-[#E2C685]/90 md:text-3xl">
              {item}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#C9A45C]/65" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed left-0 right-0 top-0 z-[70] h-[2px] origin-left bg-gradient-to-r from-[#9E7E41] via-[#E2C685] to-[#C9A45C]"
    />
  );
}
