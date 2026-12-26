import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Check, Mail, MessageCircle } from 'lucide-react';
import {
  subscribeInterests,
  type SubscribeInterestId,
} from '../../data/content';
import { churchImages } from '../../data/images';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  siteConfig,
} from '../../data/siteConfig';
import { useAppState } from '../../context/AppStateContext';
import { EDITORIAL_EASE, Reveal } from '../motion/MotionPrimitives';
import { useToast } from '../ui/Toast';

const SUB_STORAGE_KEY = 'vhwi_subscribed_v2';

interface SubscribeErrors {
  name?: string;
  email?: string;
  consent?: string;
}

/**
 * Subscribe for Information — rendered directly above the footer on every page.
 *
 * HOW TO CONNECT A REAL SUBSCRIPTION SERVICE (Formspree, Getform, Buttondown, etc.):
 * Paste your HTTPS POST form endpoint into `siteConfig.subscribeEndpoint` inside
 * `/src/data/siteConfig.ts`. While empty, visitors are honestly offered a prefilled
 * WhatsApp or email fallback instead of faking a send.
 */
export function SubscribeSection() {
  const { showToast } = useToast();
  const { subscribePreselect, clearSubscribePreselect } = useAppState();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [interests, setInterests] = useState<SubscribeInterestId[]>([
    'service-updates',
    'events',
  ]);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<SubscribeErrors>({});
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'sent-remote' | 'fallback' | 'error'
  >(() => {
    try {
      return window.localStorage.getItem(SUB_STORAGE_KEY) ? 'sent-remote' : 'idle';
    } catch {
      return 'idle';
    }
  });

  useEffect(() => {
    if (!subscribePreselect) return;
    setStatus('idle');
    setInterests((prev) =>
      prev.includes(subscribePreselect) ? prev : [...prev, subscribePreselect],
    );
    clearSubscribePreselect();
  }, [subscribePreselect, clearSubscribePreselect]);

  const toggleInterest = (id: SubscribeInterestId) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const selectedLabels = subscribeInterests
    .filter((i) => interests.includes(i.id))
    .map((i) => i.label)
    .join(', ');

  const fallbackBody = [
    `Hello ${siteConfig.name}, please subscribe me for church information:`,
    `Name: ${name.trim()}`,
    `Email: ${email.trim()}`,
    phone.trim() ? `Phone/WhatsApp: ${phone.trim()}` : '',
    `Interests: ${selectedLabels || 'General updates'}`,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappHref = buildWhatsAppUrl(fallbackBody);
  const mailtoHref = buildMailtoUrl(
    `Subscribe — ${siteConfig.name}`,
    fallbackBody,
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (honeypot.trim()) return; // Silent spam trap

    const next: SubscribeErrors = {};
    if (name.trim().length < 2) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!consent) next.consent = 'Please confirm you want to receive church updates.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const endpoint = siteConfig.subscribeEndpoint.trim();
    if (!endpoint) {
      setStatus('fallback');
      showToast('Ready to complete your subscription via WhatsApp or email.', 'info');
      return;
    }

    setStatus('submitting');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          interests: interests.map(
            (id) => subscribeInterests.find((item) => item.id === id)?.label ?? id,
          ),
          source: siteConfig.name,
        }),
      });
      if (!response.ok) throw new Error('Request failed');
      try {
        window.localStorage.setItem(SUB_STORAGE_KEY, '1');
      } catch {
        // Ignore
      }
      setStatus('sent-remote');
      showToast('You are on the list.');
    } catch {
      setStatus('error');
      showToast('Could not reach the subscription service right now.', 'error');
    }
  };

  const reset = () => {
    try {
      window.localStorage.removeItem(SUB_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setStatus('idle');
    setErrors({});
    setName('');
    setEmail('');
    setPhone('');
    setConsent(false);
  };

  return (
    <section
      id="subscribe"
      aria-labelledby="subscribe-heading"
      className="relative overflow-hidden bg-[#070B14] px-5 py-24 text-[#F7F5F0] md:px-10 md:py-28"
    >
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <img
          src={churchImages.prayerMonochrome.src}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[center_30%] opacity-58 grayscale-[25%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070B14]/74 via-[#070B14]/58 to-[#070B14]/86" />
        <div className="subscribe-glow-pulse absolute left-1/2 top-1/2 h-[420px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C9A45C]/12 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C9A45C]">
                Stay Connected
              </p>
              <h2
                id="subscribe-heading"
                className="mt-3 font-serif text-4xl font-medium leading-tight text-[#F7F5F0] md:text-5xl"
              >
                Subscribe for{' '}
                <span className="italic text-[#E2C685]">Information</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A8B0C2]">
                Receive service updates, upcoming events, sermons, devotionals, and
                church announcements straight from {siteConfig.shortName}.
              </p>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <Reveal delay={0.08}>
              <div className="rounded-[2rem] border border-[#C9A45C]/25 bg-[#0D1424]/82 p-6 backdrop-blur-xl sm:p-9">
                {status === 'sent-remote' || status === 'fallback' ? (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                    className="space-y-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C9A45C] text-[#070B14]">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.6"
                          className="h-5 w-5"
                        >
                          <motion.path
                            d="M5 13l4 4L19 7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                          />
                        </svg>
                      </span>
                      <h3 className="font-display text-2xl font-bold text-[#E2C685]">
                        {status === 'sent-remote'
                          ? "You're on the list"
                          : 'Almost done — tap to send'}
                      </h3>
                    </div>

                    <p className="text-sm leading-relaxed text-[#A8B0C2]">
                      {status === 'sent-remote'
                        ? `Thank you for subscribing to updates from ${siteConfig.name}.`
                        : 'No email list endpoint is connected yet. Send your details directly to our church office below so we never pretend a message was delivered.'}
                    </p>

                    {status === 'fallback' && (
                      <div className="flex flex-wrap gap-3 pt-1">
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#C9A45C] px-6 py-2.5 text-sm font-semibold text-[#070B14] hover:bg-[#E2C685]"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          <span>Send via WhatsApp</span>
                        </a>
                        {mailtoHref && (
                          <a
                            href={mailtoHref}
                            className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#C9A45C]/45 px-6 py-2.5 text-sm font-semibold text-[#E2C685] hover:bg-[#C9A45C]/15"
                          >
                            <Mail className="h-4 w-4" aria-hidden="true" />
                            <span>Send via Email</span>
                          </a>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={reset}
                      className="block min-h-[44px] text-xs font-semibold text-[#E2C685] underline underline-offset-4 hover:text-white"
                    >
                      Subscribe again
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    {/* Hidden honeypot field for basic spam filtering */}
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      className="hidden"
                      aria-hidden="true"
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="sub-name"
                          className="block text-xs font-semibold text-[#E2C685]"
                        >
                          Full name *
                        </label>
                        <input
                          id="sub-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                          }}
                          placeholder="Your name"
                          className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-white/15 bg-[#070B14]/70 px-4 text-sm text-white placeholder:text-white/35 focus:border-[#C9A45C] focus:outline-none"
                        />
                        {errors.name && (
                          <p role="alert" className="mt-1 text-xs text-amber-200">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="sub-email"
                          className="block text-xs font-semibold text-[#E2C685]"
                        >
                          Email address *
                        </label>
                        <input
                          id="sub-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                          }}
                          placeholder="you@example.com"
                          className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-white/15 bg-[#070B14]/70 px-4 text-sm text-white placeholder:text-white/35 focus:border-[#C9A45C] focus:outline-none"
                        />
                        {errors.email && (
                          <p role="alert" className="mt-1 text-xs text-amber-200">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="sub-phone"
                        className="block text-xs font-semibold text-[#E2C685]"
                      >
                        Phone / WhatsApp (optional)
                      </label>
                      <input
                        id="sub-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+234..."
                        className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-white/15 bg-[#070B14]/70 px-4 text-sm text-white placeholder:text-white/35 focus:border-[#C9A45C] focus:outline-none"
                      />
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#E2C685]">
                        What would you like to receive?
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {subscribeInterests.map((chip) => {
                          const selected = interests.includes(chip.id);
                          return (
                            <motion.button
                              key={chip.id}
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => toggleInterest(chip.id)}
                              aria-pressed={selected}
                              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                                selected
                                  ? 'border-[#C9A45C] bg-[#C9A45C] text-[#070B14]'
                                  : 'border-white/18 bg-white/[0.03] text-[#F7F5F0]/80 hover:border-[#C9A45C]/50'
                              }`}
                            >
                              {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                              <span>{chip.label}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[#A8B0C2]">
                        <input
                          type="checkbox"
                          checked={consent}
                          onChange={(e) => {
                            setConsent(e.target.checked);
                            if (errors.consent) {
                              setErrors((p) => ({ ...p, consent: undefined }));
                            }
                          }}
                          className="mt-0.5 h-4 w-4 accent-[#C9A45C]"
                        />
                        <span>
                          I agree to receive church information and updates from{' '}
                          {siteConfig.name}. I can unsubscribe at any time.
                        </span>
                      </label>
                      {errors.consent && (
                        <p role="alert" className="mt-1 text-xs text-amber-200">
                          {errors.consent}
                        </p>
                      )}
                    </div>

                    {status === 'error' && (
                      <p role="alert" className="text-xs text-amber-200">
                        Could not reach the subscription service. Please try WhatsApp below
                        or try again later.
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#C9A45C] px-7 py-3 text-sm font-bold text-[#070B14] transition-colors hover:bg-[#E2C685] disabled:opacity-60 sm:w-auto"
                    >
                      {status === 'submitting' ? 'Subscribing...' : 'Subscribe'}
                    </button>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
