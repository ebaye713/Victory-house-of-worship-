import { Link } from 'react-router-dom';
import { ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import { buildWhatsAppUrl, siteConfig } from '../../data/siteConfig';
import { BrandMark } from '../motion/BrandMark';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#C9A45C]/18 bg-[#05080F] px-5 py-16 text-[#F7F5F0] md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3">
              <BrandMark className="h-10 w-10 text-[#C9A45C]" />
              <div>
                <p className="font-display text-base font-bold">{siteConfig.name}</p>
                <p className="text-xs text-[#C9A45C]">Ikom, Cross River State, Nigeria</p>
              </div>
            </Link>

            <div className="mt-6 space-y-3 text-sm text-[#A8B0C2]">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A45C]" aria-hidden="true" />
                <span>{siteConfig.address}</span>
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={siteConfig.phoneHref}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C9A45C]/30 px-4 py-2 text-xs font-semibold tabular-nums text-[#F7F5F0] hover:border-[#C9A45C] hover:text-[#E2C685]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C9A45C]" aria-hidden="true" />
                  <span>{siteConfig.phoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppUrl(`Hello ${siteConfig.name}, I would love to connect.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C9A45C]/30 px-4 py-2 text-xs font-semibold text-[#F7F5F0] hover:border-[#C9A45C] hover:text-[#E2C685]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#C9A45C]" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={siteConfig.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#F7F5F0]/85 hover:border-[#C9A45C]/60"
                >
                  <span>Directions</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
              Explore
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-[#A8B0C2]">
              {siteConfig.footerNav.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="transition-colors hover:text-[#E2C685]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A45C]">
              Connect
            </h2>
            {siteConfig.socials.length > 0 ? (
              <ul className="mt-4 space-y-2 text-sm text-[#A8B0C2]">
                {siteConfig.socials.map((social) => (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 hover:text-[#E2C685]"
                    >
                      <span>{social.label}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs leading-relaxed text-[#A8B0C2]/80">
                Official social media channels will appear here once supplied by church
                administration.
              </p>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#A8B0C2]/75 sm:flex-row sm:items-center">
          <p>
            &copy; {year} {siteConfig.name}. All rights reserved.
          </p>
          <p className="text-[11px] tracking-wide text-[#A8B0C2]/60">
            {siteConfig.designerCredit}
          </p>
        </div>
      </div>
    </footer>
  );
}
