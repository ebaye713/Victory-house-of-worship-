import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Clock, Mail, MapPin, MessageCircle, X } from 'lucide-react';
import type {
  ChurchEventItem,
  LeadershipProfile,
  MinistryItem,
} from '../../data/content';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  siteConfig,
} from '../../data/siteConfig';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { ChurchImage } from './ChurchImage';
import { PlaceholderText } from './PlaceholderText';
import { useToast } from './Toast';

function useEscClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
}

/* 1. Leader Modal */
export function LeaderModal({
  leader,
  onClose,
}: {
  leader: LeadershipProfile | null;
  onClose: () => void;
}) {
  useEscClose(Boolean(leader), onClose);

  return (
    <AnimatePresence>
      {leader && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-black/82 p-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={leader.namePlaceholder}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto grid w-full max-w-2xl overflow-hidden rounded-[2rem] border border-[#C9A45C]/30 bg-[#0D1424] text-[#F7F5F0] sm:grid-cols-12"
          >
            <button
              type="button"
              aria-label="Close leader profile"
              onClick={onClose}
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#070B14]/70 text-white hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="sm:col-span-5">
              <ChurchImage
                imageKey={leader.imageKey}
                aspectClass="aspect-[4/3] sm:aspect-auto sm:h-full"
                roundedClass="rounded-none"
              />
            </div>
            <div className="p-6 sm:col-span-7 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
                <PlaceholderText>{leader.rolePlaceholder}</PlaceholderText>
              </p>
              <h3 className="mt-2 font-serif text-3xl font-medium">
                <PlaceholderText>{leader.namePlaceholder}</PlaceholderText>
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#A8B0C2]">
                <PlaceholderText>{leader.bioPlaceholder}</PlaceholderText>
              </p>
              <blockquote className="mt-5 border-t border-[#C9A45C]/25 pt-4 font-serif text-lg italic text-[#E2C685]">
                &ldquo;<PlaceholderText>{leader.quotePlaceholder}</PlaceholderText>&rdquo;
              </blockquote>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* 2. Event Detail Modal */
export function EventModal({
  eventItem,
  onClose,
}: {
  eventItem: ChurchEventItem | null;
  onClose: () => void;
}) {
  useEscClose(Boolean(eventItem), onClose);

  return (
    <AnimatePresence>
      {eventItem && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-black/82 p-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={eventItem.title}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[2rem] border border-[#C9A45C]/30 bg-[#0D1424] text-[#F7F5F0]"
          >
            <button
              type="button"
              aria-label="Close event details"
              onClick={onClose}
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#070B14]/70 text-white hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
            <ChurchImage
              imageKey={eventItem.imageKey}
              aspectClass="aspect-[16/8]"
              roundedClass="rounded-none"
            />
            <div className="p-6 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
                {eventItem.category}
              </p>
              <h3 className="mt-2 font-serif text-3xl font-medium">
                <PlaceholderText>{eventItem.title}</PlaceholderText>
              </h3>
              <div className="mt-4 space-y-2 text-xs text-[#A8B0C2]">
                <p className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-[#C9A45C]" />
                  <PlaceholderText>{eventItem.datePlaceholder}</PlaceholderText>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-[#C9A45C]" />
                  <PlaceholderText>{eventItem.timePlaceholder}</PlaceholderText>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#C9A45C]" />
                  <PlaceholderText>{eventItem.venue}</PlaceholderText>
                </p>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-[#F7F5F0]/85">
                <PlaceholderText>{eventItem.description}</PlaceholderText>
              </p>
              <div className="mt-6">
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${siteConfig.name}, I would like to enquire about "${eventItem.title}".`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C9A45C] px-6 py-2 text-xs font-bold text-[#070B14] hover:bg-[#E2C685]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Ask via WhatsApp</span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* 3. Ministry Sign-Up Modal (honest endpoint or WhatsApp/Email fallback) */
export function MinistrySignupModal({
  ministry,
  onClose,
}: {
  ministry: MinistryItem | null;
  onClose: () => void;
}) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [stage, setStage] = useState<'form' | 'fallback' | 'sent'>('form');

  useEscClose(Boolean(ministry), onClose);

  useEffect(() => {
    setStage('form');
    setName('');
    setPhone('');
    setNote('');
  }, [ministry?.id]);

  const body = ministry
    ? [
        `Hello ${siteConfig.name}, I would like to join the ${ministry.name}.`,
        `Name: ${name.trim()}`,
        phone.trim() ? `Phone/WhatsApp: ${phone.trim()}` : '',
        note.trim() ? `Note: ${note.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please enter your name.', 'error');
      return;
    }
    if (!siteConfig.contactEndpoint.trim()) {
      setStage('fallback');
      return;
    }
    try {
      const res = await fetch(siteConfig.contactEndpoint.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          type: 'ministry-signup',
          ministry: ministry?.name,
          name: name.trim(),
          phone: phone.trim(),
          note: note.trim(),
        }),
      });
      if (!res.ok) throw new Error('Failed');
      setStage('sent');
      showToast('Interest sent to church office.');
    } catch {
      setStage('fallback');
      showToast('Could not submit automatically. Use WhatsApp below.', 'info');
    }
  };

  const mailto = ministry ? buildMailtoUrl(`Join ${ministry.name}`, body) : null;

  return (
    <AnimatePresence>
      {ministry && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-black/82 p-4 backdrop-blur-md"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Join ${ministry.name}`}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-lg rounded-[2rem] border border-[#C9A45C]/30 bg-[#0D1424] p-6 text-[#F7F5F0] sm:p-8"
          >
            <button
              type="button"
              aria-label="Close ministry sign-up"
              onClick={onClose}
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
              Get Involved
            </p>
            <h3 className="mt-1.5 font-serif text-3xl font-medium">
              Join {ministry.name}
            </h3>

            {stage === 'sent' ? (
              <div className="mt-6 space-y-4">
                <p className="text-sm text-[#A8B0C2]">
                  Thank you, {name}. Our ministry coordinator will reach out soon.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] rounded-full bg-[#C9A45C] px-6 py-2 text-xs font-bold text-[#070B14]"
                >
                  Done
                </button>
              </div>
            ) : stage === 'fallback' ? (
              <div className="mt-6 space-y-4">
                <p className="text-sm leading-relaxed text-[#A8B0C2]">
                  Connect directly with our ministry leader on WhatsApp to get involved
                  and hear about our next gathering.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppUrl(body)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#C9A45C] px-6 py-2 text-xs font-bold text-[#070B14] hover:bg-[#E2C685]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Send via WhatsApp</span>
                  </a>
                  {mailto && (
                    <a
                      href={mailto}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#C9A45C]/45 px-5 py-2 text-xs font-semibold text-[#E2C685]"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Send via Email</span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="min-name" className="block text-xs font-semibold text-[#E2C685]">
                    Full name *
                  </label>
                  <input
                    id="min-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-white/15 bg-[#070B14]/70 px-4 text-sm text-white placeholder:text-white/35 focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="min-phone" className="block text-xs font-semibold text-[#E2C685]">
                    Phone / WhatsApp
                  </label>
                  <input
                    id="min-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234..."
                    className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-white/15 bg-[#070B14]/70 px-4 text-sm text-white placeholder:text-white/35 focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="min-note" className="block text-xs font-semibold text-[#E2C685]">
                    How would you like to serve?
                  </label>
                  <textarea
                    id="min-note"
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Optional message..."
                    className="mt-1.5 w-full rounded-2xl border border-white/15 bg-[#070B14]/70 p-4 text-sm text-white placeholder:text-white/35 focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#C9A45C] px-7 py-2.5 text-sm font-bold text-[#070B14] hover:bg-[#E2C685]"
                >
                  Submit Interest
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
