import { useState, type FormEvent } from 'react';
import {
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  siteConfig,
} from '../../data/siteConfig';
import { LineReveal, SectionTopRule } from '../motion/KineticText';
import { MapEmbed } from '../ui/MapEmbed';
import { useToast } from '../ui/Toast';

/**
 * Contact — Calm, line reveals only.
 */
export function ContactSection() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'fallback'>(
    'idle',
  );

  const summary = [
    `Hello ${siteConfig.name},`,
    `Name: ${name.trim()}`,
    email.trim() ? `Email: ${email.trim()}` : '',
    '',
    message.trim(),
  ]
    .filter((l) => l !== undefined)
    .join('\n');

  const mailto = buildMailtoUrl(`Message from ${name.trim()}`, summary);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      showToast('Please enter your name and message.', 'error');
      return;
    }
    const endpoint = siteConfig.contactEndpoint.trim();
    if (!endpoint) {
      setStatus('fallback');
      showToast('Ready to send via WhatsApp or email.', 'info');
      return;
    }
    setStatus('submitting');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        }),
      });
      if (!res.ok) throw new Error('Failed');
      setStatus('sent');
      showToast('Message sent.');
    } catch {
      setStatus('fallback');
      showToast('Could not reach form server. Use WhatsApp below.', 'info');
    }
  };

  return (
    <section
      id="contact"
      className="relative bg-white px-5 py-16 text-[#0F141F] md:px-10 md:py-24"
    >
      <SectionTopRule tone="light" className="absolute left-0 right-0 top-0" />

      <div className="mx-auto max-w-[1200px]">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#9E7E41]">
          Reach Us
        </p>
        <LineReveal tone="light" className="mt-2">
          <h2 className="font-serif text-4xl font-medium md:text-6xl">
            Contact &amp; Directions
          </h2>
        </LineReveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          {/* Verified details + map */}
          <div className="space-y-6 lg:col-span-6">
            <LineReveal tone="light" delay={0.08}>
              <div className="space-y-5 rounded-3xl border border-[#0F141F]/10 bg-[#F7F5F0] p-7">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#9E7E41]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                      Address
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#0F141F]">
                      {siteConfig.address}
                    </p>
                    <a
                      href={siteConfig.googleMapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E7E41] underline underline-offset-4"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-[#0F141F]/10 pt-5">
                  <Phone className="mt-1 h-5 w-5 shrink-0 text-[#9E7E41]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                      Phone &amp; WhatsApp
                    </p>
                    <a
                      href={siteConfig.phoneHref}
                      className="mt-1 block text-base font-semibold tabular-nums text-[#0F141F] hover:text-[#9E7E41]"
                    >
                      {siteConfig.phoneDisplay}
                    </a>
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      <a
                        href={siteConfig.phoneHref}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#070B14] px-5 py-2 text-xs font-semibold text-[#E2C685]"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>Call Church</span>
                      </a>
                      <a
                        href={buildWhatsAppUrl(
                          `Hello ${siteConfig.name}, I would like to connect with the church.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#0F141F]/18 px-5 py-2 text-xs font-semibold text-[#0F141F] hover:border-[#9E7E41]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>

                {siteConfig.socials.length > 0 && (
                  <div className="border-t border-[#0F141F]/10 pt-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                      Social Media
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-3">
                      {siteConfig.socials.map((soc) => (
                        <a
                          key={soc.id}
                          href={soc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-[#0F141F] underline underline-offset-4 hover:text-[#9E7E41]"
                        >
                          {soc.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </LineReveal>

            <MapEmbed tone="light" />
          </div>

          {/* Honest Contact form */}
          <div className="lg:col-span-6">
            <LineReveal tone="light" delay={0.14}>
              <div className="rounded-3xl border border-[#0F141F]/10 bg-[#F7F5F0] p-7 md:p-9">
                <h3 className="font-serif text-3xl font-medium">
                  Send a Message
                </h3>
                <p className="mt-2 text-sm text-[#4B5262]">
                  Questions about visiting, prayer requests, or counselling? Write to us
                  below.
                </p>

                {status === 'sent' ? (
                  <div className="mt-6 space-y-4">
                    <p className="text-sm font-medium text-[#0F141F]">
                      Thank you, {name}. Your message has been sent.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setStatus('idle');
                        setName('');
                        setEmail('');
                        setMessage('');
                      }}
                      className="min-h-[44px] rounded-full bg-[#070B14] px-6 py-2 text-xs font-semibold text-[#E2C685]"
                    >
                      Send another message
                    </button>
                  </div>
                ) : status === 'fallback' ? (
                  <div className="mt-6 space-y-4">
                    <p className="text-sm text-[#4B5262]">
                      Our church office is ready to pray with you and respond promptly
                      on WhatsApp.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <a
                        href={buildWhatsAppUrl(summary)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#070B14] px-6 py-2.5 text-xs font-bold text-[#E2C685]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>Send via WhatsApp</span>
                      </a>
                      {mailto && (
                        <a
                          href={mailto}
                          className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#0F141F]/20 px-6 py-2.5 text-xs font-semibold text-[#0F141F]"
                        >
                          <Mail className="h-4 w-4" />
                          <span>Send via Email</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setStatus('idle')}
                        className="min-h-[46px] text-xs font-semibold text-[#9E7E41] underline underline-offset-4"
                      >
                        Edit message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div>
                      <label htmlFor="c-name" className="block text-xs font-semibold text-[#0F141F]">
                        Your name *
                      </label>
                      <input
                        id="c-name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-[#0F141F]/15 bg-white px-4 text-sm text-[#0F141F] focus:border-[#9E7E41] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-email" className="block text-xs font-semibold text-[#0F141F]">
                        Email (optional)
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-[#0F141F]/15 bg-white px-4 text-sm text-[#0F141F] focus:border-[#9E7E41] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-msg" className="block text-xs font-semibold text-[#0F141F]">
                        Message or prayer request *
                      </label>
                      <textarea
                        id="c-msg"
                        required
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write your message..."
                        className="mt-1.5 w-full rounded-2xl border border-[#0F141F]/15 bg-white p-4 text-sm text-[#0F141F] focus:border-[#9E7E41] focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#070B14] px-7 py-3 text-sm font-bold text-[#E2C685] hover:bg-[#121C33] disabled:opacity-60"
                    >
                      {status === 'submitting' ? 'Sending...' : 'Send Message'}
                    </button>
                  </form>
                )}
              </div>
            </LineReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
