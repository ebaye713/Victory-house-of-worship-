import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUp, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { scriptures } from '../../data/content';
import { buildWhatsAppUrl, siteConfig } from '../../data/siteConfig';
import { useAppState } from '../../context/AppStateContext';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { TypeWriter } from '../motion/KineticText';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { PWAInstallButton } from '../ui/PWAInstallButton';

/**
 * Footer Finale:
 * - Thin gold vertical pen line draws downward from the top center.
 * - Columns unfold outward left and right via clip-path masks, line by line.
 * - Huge church-name wordmark rises letter by letter with a gold shimmer.
 * - Exact Numbers 6:24-26 blessing types out with a blinking gold caret.
 * - "Designed by Ebastech" fades in last, discreetly.
 * - Back-to-top scrolls smoothly up while briefly retracting the gold pen line.
 */
export function Footer() {
  const { scrollToSection } = useAppState();
  const reduced = useReducedMotionPref();
  const footerRef = useRef<HTMLElement>(null);
  const inView = useInView(footerRef, { once: true, amount: 0.18 });
  const [retracting, setRetracting] = useState(false);

  const handleBackToTop = () => {
    setRetracting(true);
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    window.setTimeout(() => setRetracting(false), 950);
  };

  const wordmark = 'VICTORY HOUSE';

  return (
    <footer
      ref={footerRef}
      id="footer"
      className="relative overflow-hidden bg-[#05080F] px-5 pb-12 pt-24 text-[#F7F5F0] md:px-10 md:pt-28"
    >
      {/* Thin vertical gold pen line drawing downward from the center */}
      <motion.div
        aria-hidden="true"
        initial={reduced ? { scaleY: 1 } : { scaleY: 0 }}
        animate={{
          scaleY: retracting ? 0 : inView || reduced ? 1 : 0,
        }}
        transition={{ duration: retracting ? 0.5 : 1.05, ease: EDITORIAL_EASE }}
        className="pointer-events-none absolute left-1/2 top-0 hidden h-[68%] w-[1.5px] -translate-x-1/2 origin-top bg-gradient-to-b from-[#E2C685] via-[#C9A45C]/65 to-transparent md:block"
      />

      <div className="relative z-10 mx-auto max-w-[1200px]">
        {/* Two columns projected outward left and right from the center pen line */}
        <div className="grid gap-12 md:grid-cols-2 md:gap-20">
          {/* Left column mask opens right-to-left */}
          <motion.div
            initial={
              reduced
                ? { opacity: 1 }
                : { clipPath: 'inset(0% 0% 0% 100%)', opacity: 0.2 }
            }
            animate={
              inView || reduced
                ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
                : { clipPath: 'inset(0% 0% 0% 100%)', opacity: 0.2 }
            }
            transition={{ duration: 0.9, delay: 0.25, ease: EDITORIAL_EASE }}
            className="space-y-4 md:text-right"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
              Explore Sections
            </p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-[#A8B0C2] md:justify-items-end">
              {siteConfig.footerNav.map((item) => (
                <li key={item.sectionId}>
                  <a
                    href={`#${item.sectionId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(item.sectionId);
                    }}
                    className="inline-flex min-h-[34px] items-center transition-colors hover:text-[#E2C685]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Right column mask opens left-to-right */}
          <motion.div
            initial={
              reduced
                ? { opacity: 1 }
                : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.2 }
            }
            animate={
              inView || reduced
                ? { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
                : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.2 }
            }
            transition={{ duration: 0.9, delay: 0.35, ease: EDITORIAL_EASE }}
            className="space-y-4"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
              Visit &amp; Reach Us
            </p>
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-[#F7F5F0]/88">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A45C]" />
              <span>{siteConfig.address}</span>
            </p>
            <a
              href={siteConfig.phoneHref}
              className="flex items-center gap-2.5 text-sm font-semibold tabular-nums text-[#E2C685] hover:text-white"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#C9A45C]" />
              <span>{siteConfig.phoneDisplay}</span>
            </a>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <a
                href={siteConfig.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#C9A45C]/45 px-4 py-1.5 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C] hover:text-[#070B14]"
              >
                <span>Directions</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={buildWhatsAppUrl(
                  `Hello ${siteConfig.name}, I would love to connect.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-white/18 px-4 py-1.5 text-xs font-semibold text-white/85 hover:border-[#C9A45C]/50"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
              <PWAInstallButton />
            </div>

            {siteConfig.socials.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {siteConfig.socials.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#A8B0C2] hover:text-[#E2C685]"
                  >
                    {soc.label}
                  </a>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Exact Scripture Blessing typed out with gold caret */}
        <div className="mt-16 text-center">
          <p className="mx-auto max-w-2xl font-serif text-lg italic leading-relaxed text-[#E2C685]/90 md:text-xl">
            &ldquo;
            <TypeWriter
              text={scriptures.numbers6v24.text}
              speedMs={18}
              startWhenVisible
              showCaret
            />
            &rdquo;
          </p>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]/75">
            {scriptures.numbers6v24.reference}
          </p>
        </div>

        {/* Huge church-name wordmark rising letter by letter with one gold shimmer */}
        <div
          className="mt-12 overflow-hidden border-y border-[#C9A45C]/15 py-6 text-center"
          aria-label={siteConfig.name}
        >
          <p className="flex flex-wrap justify-center font-display text-[clamp(2.2rem,8.4vw,6.8rem)] font-extrabold leading-none tracking-[0.06em]">
            {wordmark.split('').map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                aria-hidden="true"
                className="inline-block overflow-hidden"
              >
                <motion.span
                  initial={reduced ? { opacity: 1 } : { y: '110%', opacity: 0.1 }}
                  animate={
                    inView || reduced
                      ? { y: '0%', opacity: 1 }
                      : { y: '110%', opacity: 0.1 }
                  }
                  transition={{
                    duration: 0.72,
                    delay: 0.35 + idx * 0.032,
                    ease: EDITORIAL_EASE,
                  }}
                  className="shimmer-gold-once inline-block"
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </motion.span>
              </span>
            ))}
          </p>
          <p className="mt-2 text-xs uppercase tracking-[0.34em] text-[#A8B0C2]">
            of Worship International
          </p>
        </div>

        {/* Bottom bar: copyright, Back to top, discreet Ebastech credit */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 text-xs text-[#A8B0C2] sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.name}
          </p>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C9A45C]/35 px-4 py-1.5 text-xs font-semibold text-[#E2C685] transition-colors hover:bg-[#C9A45C] hover:text-[#070B14]"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>Back to top</span>
          </button>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: inView || reduced ? 0.65 : 0 }}
            transition={{ duration: 0.8, delay: 1.0 }}
            className="text-[11px] tracking-wider"
          >
            {siteConfig.designerCredit}
          </motion.p>
        </div>
      </div>
    </footer>
  );
}
