import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Heart, MessageCircle, X } from 'lucide-react';
import { givingChannels, givingFaqs, scriptures } from '../../data/content';
import { buildWhatsAppUrl, siteConfig } from '../../data/siteConfig';
import { LineReveal, SectionTopRule } from '../motion/KineticText';
import { EDITORIAL_EASE } from '../motion/MotionPrimitives';
import { Accordion } from '../ui/Accordion';
import { CopyButton } from '../ui/CopyButton';

const GIVING_TYPES = [
  'Offering',
  'Tithe',
  'Thanksgiving',
  'Building Project',
  'Outreach & Care',
] as const;

export function GivingSection() {
  const [modalOpen, setModalOpen] = useState(false);
  const [showAccounts, setShowAccounts] = useState(false);
  const [givingType, setGivingType] = useState<string>('Offering');
  const [amount, setAmount] = useState('');
  const [name, setName] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const openModalWith = (type: string) => {
    setGivingType(type);
    setModalOpen(true);
  };

  const whatsappGiveUrl = buildWhatsAppUrl(
    [
      `Hello ${siteConfig.name},`,
      `I would like to give toward: ${givingType}`,
      amount.trim() ? `Amount: ${amount.trim()}` : '',
      name.trim() ? `Name: ${name.trim()}` : '',
      note.trim() ? `Note: ${note.trim()}` : '',
      'Please share or confirm the official giving account details.',
    ]
      .filter(Boolean)
      .join('\n'),
  );

  return (
    <section
      id="giving"
      className="relative bg-[#0D1424] px-5 py-16 text-[#F7F5F0] md:px-10 md:py-24"
    >
      <SectionTopRule tone="dark" className="absolute left-0 right-0 top-0" />

      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
              Generosity &amp; Stewardship
            </p>
            <LineReveal className="mt-2">
              <h2 className="font-serif text-4xl font-medium md:text-5xl">
                Giving &amp; Support
              </h2>
            </LineReveal>
            <p className="mt-3 max-w-xl font-serif text-lg italic text-[#E2C685]/90">
              &ldquo;{scriptures.corinthians9v7.text}&rdquo;{' '}
              <span className="font-sans text-xs font-semibold not-italic uppercase tracking-wider text-[#C9A45C]">
                — {scriptures.corinthians9v7.reference}
              </span>
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <button
              type="button"
              onClick={() => openModalWith('Offering')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#C9A45C] px-7 py-3 text-sm font-bold text-[#070B14] transition-colors hover:bg-[#E2C685]"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              <span>Give Now</span>
            </button>
            <button
              type="button"
              onClick={() => openModalWith('Building Project')}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#C9A45C]/45 px-6 py-3 text-sm font-semibold text-[#E2C685] transition-colors hover:bg-[#C9A45C]/15"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Support a Project</span>
            </button>
            <button
              type="button"
              aria-expanded={showAccounts}
              onClick={() => setShowAccounts((prev) => !prev)}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-[#F7F5F0] transition-colors hover:border-[#C9A45C]/60 hover:text-[#E2C685]"
            >
              <span>{showAccounts ? 'Hide Accounts' : 'View Account Details'}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-300 ${
                  showAccounts ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {showAccounts && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
              className="overflow-hidden"
            >
              <div className="mt-10 grid gap-6 md:grid-cols-2">
                {givingChannels.map((channel) => (
                  <div
                    key={channel.id}
                    className="rounded-3xl border border-[#C9A45C]/22 bg-[#070B14]/85 p-6 md:p-7"
                  >
                    <h3 className="font-serif text-2xl font-medium text-[#F7F5F0]">
                      {channel.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#A8B0C2]">{channel.subtitle}</p>

                    <div className="mt-5 divide-y divide-white/10">
                      {channel.fields.map((field) => (
                        <div
                          key={field.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C9A45C]">
                              {field.label}
                            </p>
                            <p className="mt-0.5 text-sm font-medium text-[#F7F5F0]">
                              {field.valuePlaceholder}
                            </p>
                          </div>
                          {field.copyable && (
                            <CopyButton
                              value={field.valuePlaceholder}
                              label={field.label}
                              tone="dark"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8">
          <Accordion
            tone="dark"
            items={givingFaqs.map((faq) => ({
              id: faq.id,
              title: faq.question,
              content: <p>{faq.answer}</p>,
            }))}
          />
        </div>
      </div>

      {/* Interactive Give / Support Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/78 p-4 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Give and Support"
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#C9A45C]/30 bg-[#0D1424] p-7 text-[#F7F5F0] md:p-8"
            >
              <button
                type="button"
                aria-label="Close giving dialog"
                onClick={() => setModalOpen(false)}
                className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
                Give &amp; Support
              </p>
              <h3 className="mt-1.5 font-serif text-3xl font-medium">
                Partner With the Ministry
              </h3>
              <p className="mt-2 text-sm text-[#A8B0C2]">
                Choose your giving category below to continue directly with our church
                office or copy transfer details.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <span className="block text-xs font-semibold text-[#E2C685]">
                    Giving category
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {GIVING_TYPES.map((type) => {
                      const active = givingType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setGivingType(type)}
                          className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[#C9A45C] text-[#070B14]'
                              : 'border border-white/15 text-white/80 hover:border-[#C9A45C]/55'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="give-amount" className="block text-xs font-semibold text-[#F7F5F0]">
                      Amount (optional)
                    </label>
                    <input
                      id="give-amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="e.g. ₦10,000"
                      className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-white/15 bg-[#070B14] px-4 text-sm text-white placeholder:text-white/40 focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="give-name" className="block text-xs font-semibold text-[#F7F5F0]">
                      Your name (optional)
                    </label>
                    <input
                      id="give-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-white/15 bg-[#070B14] px-4 text-sm text-white placeholder:text-white/40 focus:border-[#C9A45C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="give-note" className="block text-xs font-semibold text-[#F7F5F0]">
                    Prayer or project note (optional)
                  </label>
                  <textarea
                    id="give-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a brief note..."
                    className="mt-1.5 w-full rounded-2xl border border-white/15 bg-[#070B14] p-3.5 text-sm text-white placeholder:text-white/40 focus:border-[#C9A45C] focus:outline-none"
                  />
                </div>

                <div className="rounded-2xl border border-[#C9A45C]/25 bg-[#070B14] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C9A45C]">
                        {givingChannels[0].fields[0].valuePlaceholder} ·{' '}
                        {givingChannels[0].fields[1].valuePlaceholder}
                      </p>
                      <p className="mt-1 font-mono text-base font-semibold tracking-wider text-[#E2C685]">
                        {givingChannels[0].fields[2].valuePlaceholder}
                      </p>
                    </div>
                    <CopyButton
                      value={givingChannels[0].fields[2].valuePlaceholder}
                      label="Account Number"
                      tone="dark"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={whatsappGiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#C9A45C] px-6 py-3 text-sm font-bold text-[#070B14] transition-colors hover:bg-[#E2C685]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Continue on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="min-h-[48px] rounded-full border border-white/15 px-5 py-2 text-xs font-semibold text-white/80 hover:border-white/35"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
