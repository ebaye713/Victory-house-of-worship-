import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';

export interface AccordionEntry {
  id: string;
  title: string;
  content: ReactNode;
}

interface AccordionProps {
  items: AccordionEntry[];
  tone?: 'dark' | 'light';
  defaultOpenFirst?: boolean;
}

export function Accordion({
  items,
  tone = 'light',
  defaultOpenFirst = false,
}: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(
    defaultOpenFirst ? (items[0]?.id ?? null) : null,
  );

  const border = tone === 'dark' ? 'border-[#C9A45C]/20' : 'border-[#0F141F]/12';
  const titleColor = tone === 'dark' ? 'text-[#F7F5F0]' : 'text-[#0F141F]';
  const bodyColor = tone === 'dark' ? 'text-[#A8B0C2]' : 'text-[#4B5262]';
  const iconColor = tone === 'dark' ? 'text-[#C9A45C]' : 'text-[#9E7E41]';

  return (
    <div className={`divide-y ${border} border-y`}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex min-h-[60px] w-full items-center justify-between gap-4 py-5 text-left"
            >
              <span className={`font-display text-base font-semibold md:text-lg ${titleColor}`}>
                {item.title}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 transition-transform duration-300 ${iconColor} ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                  className="overflow-hidden"
                >
                  <div className={`pb-6 text-sm leading-relaxed md:text-base ${bodyColor}`}>
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
