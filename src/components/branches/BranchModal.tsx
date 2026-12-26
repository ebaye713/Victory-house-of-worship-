import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  User,
  X,
} from 'lucide-react';
import {
  buildBranchDirectionsUrl,
  isVerifiedBranchAddress,
  type ChurchBranch,
} from '../../data/branches';
import { buildWhatsAppUrl, isPlaceholderValue } from '../../data/siteConfig';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { ChurchImage } from '../ui/ChurchImage';
import { PlaceholderText } from '../ui/PlaceholderText';

interface BranchModalProps {
  branch: ChurchBranch | null;
  onClose: () => void;
}

export function BranchModal({ branch, onClose }: BranchModalProps) {
  useEffect(() => {
    if (!branch) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [branch, onClose]);

  const phoneDigits = branch ? branch.phone.replace(/[^\d+]/g, '') : '';
  const hasRealPhone = Boolean(branch && !isPlaceholderValue(branch.phone) && phoneDigits);

  return (
    <AnimatePresence>
      {branch && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="branch-modal-title"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[2rem] border border-[#C9A45C]/30 bg-[#0D1424] text-[#F7F5F0]"
          >
            <button
              type="button"
              aria-label="Close branch details"
              onClick={onClose}
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#070B14]/70 text-white backdrop-blur-md hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>

            <ChurchImage
              imageKey={branch.imageKey}
              aspectClass="aspect-[16/8]"
              roundedClass="rounded-none"
            />

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                {branch.isMain && (
                  <span className="rounded-full bg-[#C9A45C] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#070B14]">
                    Main Church
                  </span>
                )}
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C9A45C]">
                  <PlaceholderText>{branch.townCity}</PlaceholderText>
                </span>
              </div>

              <h3
                id="branch-modal-title"
                className="mt-2 font-serif text-3xl font-medium text-[#F7F5F0]"
              >
                <PlaceholderText>{branch.name}</PlaceholderText>
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#A8B0C2]">
                <PlaceholderText>{branch.description}</PlaceholderText>
              </p>

              <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-[#070B14]/65 p-5 text-sm">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A45C]" />
                  <span>
                    <PlaceholderText>{branch.address}</PlaceholderText>
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A45C]" />
                  <span>
                    <strong className="text-[#E2C685]">Pastor:</strong>{' '}
                    <PlaceholderText>{branch.pastorInCharge}</PlaceholderText>
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A45C]" />
                  <span>
                    <strong className="text-[#E2C685]">Services:</strong>{' '}
                    <PlaceholderText>{branch.serviceTimes}</PlaceholderText>
                  </span>
                </p>
                <p className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A45C]" />
                  <span>
                    {hasRealPhone ? (
                      <a href={`tel:${phoneDigits}`} className="tabular-nums underline">
                        {branch.phone}
                      </a>
                    ) : (
                      <PlaceholderText>{branch.phone}</PlaceholderText>
                    )}
                  </span>
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={buildBranchDirectionsUrl(
                    isVerifiedBranchAddress(branch.address)
                      ? branch.address
                      : 'Ikom, Cross River State, Nigeria',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#C9A45C] px-6 py-2.5 text-xs font-bold text-[#070B14] hover:bg-[#E2C685]"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                {hasRealPhone && (
                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${branch.name}, I would love to visit or ask about service times.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#C9A45C]/45 px-5 py-2.5 text-xs font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp Branch</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
