import { useState, type FormEvent } from 'react';
import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  siteConfig,
} from '../data/siteConfig';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { PageHero } from '../components/layout/PageHero';
import { MapEmbed } from '../components/ui/MapEmbed';
import { useToast } from '../components/ui/Toast';

interface Errors {
  fullName?: string;
  email?: string;
  message?: string;
}

export default function ContactPage() {
  useDocumentMeta({
    title: 'Contact & Directions',
    description:
      'Reach Victory House of Worship International at No. 2, off Abicco Junction, by Hunter, Ikom, Cross River State, Nigeria. Call or WhatsApp +234 803 689 9774.',
  });

  const { showToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('General enquiry');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<
    'idle' | 'submitting' | 'sent' | 'fallback' | 'error'
  >('idle');

  const compiled = [
    `Hello ${siteConfig.name},`,
    `Subject: ${subject}`,
    `From: ${fullName.trim()} (${email.trim()})`,
    '',
    message.trim(),
  ].join('\n');

  const whatsappUrl = buildWhatsAppUrl(compiled);
  const mailtoUrl = buildMailtoUrl(`${subject} — ${siteConfig.name}`, compiled);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = {};
    if (fullName.trim().length < 2) next.fullName = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please write at least 10 characters.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const endpoint = siteConfig.contactEndpoint.trim();
    if (!endpoint) {
      setStatus('fallback');
      showToast('Your message is ready to send via WhatsApp or email.', 'info');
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
          fullName: fullName.trim(),
          email: email.trim(),
          subject,
          message: message.trim(),
        }),
      });
      if (!response.ok) throw new Error('Failed');
      setStatus('sent');
      showToast('Message sent successfully.');
    } catch {
      setStatus('error');
    }
  };

  return (
    <>
      <PageHero
        eyebrow="Contact & Directions"
        title="Reach Our"
        accentWord="Church"
        subtitle="Call, send a WhatsApp message, write to us, or follow the map straight to our sanctuary in Ikom."
        imageKey="communityWelcome"
      />

      <section className="bg-[#F7F5F0] px-5 py-24 text-[#0F141F] md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="space-y-7 lg:col-span-5">
              <div className="space-y-5 rounded-3xl border border-[#0F141F]/10 bg-white p-7 text-sm text-[#4B5262]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#9E7E41]" />
                  <div>
                    <p className="font-semibold text-[#0F141F]">Address</p>
                    <p className="mt-1">{siteConfig.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#9E7E41]" />
                  <div>
                    <p className="font-semibold text-[#0F141F]">Phone</p>
                    <a
                      href={siteConfig.phoneHref}
                      className="mt-1 inline-block tabular-nums text-[#0F141F] underline"
                    >
                      {siteConfig.phoneDisplay}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#9E7E41]" />
                  <div>
                    <p className="font-semibold text-[#0F141F]">WhatsApp</p>
                    <a
                      href={buildWhatsAppUrl(`Hello ${siteConfig.name}, I would love to connect.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block font-semibold text-[#9E7E41] underline"
                    >
                      Chat on WhatsApp
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#9E7E41]" />
                  <div>
                    <p className="font-semibold text-[#0F141F]">Email</p>
                    <p className="mt-1">
                      {siteConfig.email.trim() || '[CHURCH EMAIL - TO BE SUPPLIED]'}
                    </p>
                  </div>
                </div>
              </div>

              {siteConfig.socials.length > 0 && (
                <div className="rounded-3xl border border-[#0F141F]/10 bg-white p-7">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9E7E41]">
                    Social Media
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2.5">
                    {siteConfig.socials.map((s) => (
                      <a
                        key={s.id}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#0F141F]/15 px-4 py-2 text-xs font-semibold hover:border-[#9E7E41]"
                      >
                        <span>{s.label}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-[#0F141F]/10 bg-white p-7 sm:p-10">
                <h2 className="font-serif text-3xl font-medium">Send a Message</h2>

                {status === 'sent' || status === 'fallback' ? (
                  <div className="mt-6 space-y-4 border-t border-[#0F141F]/10 pt-6">
                    <h3 className="font-display text-xl font-bold">
                      {status === 'sent'
                        ? 'Message sent.'
                        : 'Ready to send via WhatsApp or email'}
                    </h3>
                    <p className="text-sm text-[#4B5262]">
                      {status === 'sent'
                        ? `Thank you, ${fullName}. We will respond shortly.`
                        : 'No backend contact endpoint is connected yet. Tap below to send your composed message straight to our church office.'}
                    </p>
                    {status === 'fallback' && (
                      <div className="flex flex-wrap gap-3">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#070B14] px-6 py-2.5 text-sm font-semibold text-[#E2C685]"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Send via WhatsApp</span>
                        </a>
                        {mailtoUrl && (
                          <a
                            href={mailtoUrl}
                            className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#0F141F]/25 px-6 py-2.5 text-sm font-semibold"
                          >
                            <Mail className="h-4 w-4" />
                            <span>Send via Email</span>
                          </a>
                        )}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setStatus('idle');
                        setFullName('');
                        setEmail('');
                        setMessage('');
                      }}
                      className="text-sm font-semibold underline"
                    >
                      Write another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold"
                        >
                          Name *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName)
                              setErrors((p) => ({ ...p, fullName: undefined }));
                          }}
                          className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-[#0F141F]/15 bg-[#F7F5F0]/55 px-4 text-sm focus:border-[#9E7E41] focus:outline-none"
                        />
                        {errors.fullName && (
                          <p role="alert" className="mt-1 text-xs text-red-700">
                            {errors.fullName}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold"
                        >
                          Email *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email)
                              setErrors((p) => ({ ...p, email: undefined }));
                          }}
                          className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-[#0F141F]/15 bg-[#F7F5F0]/55 px-4 text-sm focus:border-[#9E7E41] focus:outline-none"
                        />
                        {errors.email && (
                          <p role="alert" className="mt-1 text-xs text-red-700">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-xs font-semibold"
                      >
                        Topic
                      </label>
                      <select
                        id="contact-subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="mt-1.5 min-h-[46px] w-full rounded-2xl border border-[#0F141F]/15 bg-[#F7F5F0]/55 px-4 text-sm focus:border-[#9E7E41] focus:outline-none"
                      >
                        <option>General enquiry</option>
                        <option>First-time visit</option>
                        <option>Prayer request</option>
                        <option>Giving verification</option>
                        <option>Live stream support</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold"
                      >
                        Message *
                      </label>
                      <textarea
                        id="contact-message"
                        rows={5}
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (errors.message)
                            setErrors((p) => ({ ...p, message: undefined }));
                        }}
                        className="mt-1.5 w-full rounded-2xl border border-[#0F141F]/15 bg-[#F7F5F0]/55 p-4 text-sm focus:border-[#9E7E41] focus:outline-none"
                      />
                      {errors.message && (
                        <p role="alert" className="mt-1 text-xs text-red-700">
                          {errors.message}
                        </p>
                      )}
                    </div>

                    {status === 'error' && (
                      <p role="alert" className="text-xs text-red-700">
                        Could not reach the contact endpoint. Please use WhatsApp or call{' '}
                        {siteConfig.phoneDisplay}.
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#070B14] px-8 py-3 text-sm font-bold text-[#E2C685] hover:bg-[#121C33] disabled:opacity-60"
                    >
                      {status === 'submitting' ? 'Sending...' : 'Compose Message'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          <div className="mt-14">
            <MapEmbed tone="light" />
          </div>
        </div>
      </section>
    </>
  );
}
