import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useLowPowerOrMobile } from '../../hooks/useLowPower';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';

export function CustomCursor() {
  const reduced = useReducedMotionPref();
  const simplified = useLowPowerOrMobile();
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [hidden, setHidden] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const x = useSpring(mouseX, { stiffness: 380, damping: 32, mass: 0.5 });
  const y = useSpring(mouseY, { stiffness: 380, damping: 32, mass: 0.5 });

  useEffect(() => {
    if (reduced || simplified || typeof window === 'undefined') return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    const move = (event: MouseEvent) => {
      mouseX.set(event.clientX);
      mouseY.set(event.clientY);
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const isField = Boolean(target.closest('input, textarea, select, label'));
      setHidden(isField);
      setHovering(Boolean(target.closest('a, button, [role="button"], [role="tab"]')));
    };

    const leave = () => setHidden(true);

    window.addEventListener('mousemove', move, { passive: true });
    document.addEventListener('mouseleave', leave);
    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', move);
      document.removeEventListener('mouseleave', leave);
    };
  }, [reduced, mouseX, mouseY]);

  if (!enabled || reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y, translateX: '-50%', translateY: '-50%' }}
      animate={{
        scale: hovering ? 1.85 : 1,
        opacity: hidden ? 0 : 1,
      }}
      transition={{ duration: 0.2 }}
      className="pointer-events-none fixed left-0 top-0 z-[90] h-7 w-7 rounded-full border border-[#C9A45C]/80 bg-[#C9A45C]/10 backdrop-blur-[1px]"
    />
  );
}
