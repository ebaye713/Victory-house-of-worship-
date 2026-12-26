import { useState } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { siteConfig } from '../../data/siteConfig';

export function MapEmbed({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const [loaded, setLoaded] = useState(false);

  const shell =
    tone === 'dark'
      ? 'border-[#C9A45C]/25 bg-[#0D1424]/75 text-[#F7F5F0]'
      : 'border-[#0F141F]/12 bg-white text-[#0F141F]';

  return (
    <div className={`overflow-hidden rounded-3xl border ${shell}`}>
      <div className="relative aspect-[16/9] min-h-[260px] w-full">
        {loaded ? (
          <iframe
            title="Victory House of Worship International map location"
            src={siteConfig.googleMapsEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full w-full border-0"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0D1424] via-[#121C33] to-[#070B14] p-6 text-center text-[#F7F5F0]">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#C9A45C]/45 bg-[#C9A45C]/10 text-[#E2C685]">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-4 max-w-md font-display text-lg font-bold">
              {siteConfig.address}
            </p>
            <p className="mt-1 text-xs text-[#A8B0C2]">
              Visit our main sanctuary in the heart of Ikom, Cross River State.
            </p>
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="mt-5 min-h-[44px] rounded-full bg-[#C9A45C] px-6 py-2.5 text-xs font-semibold text-[#070B14] hover:bg-[#E2C685]"
            >
              Load Interactive Map
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col items-start justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center">
        <p className="text-xs leading-relaxed opacity-80">{siteConfig.address}</p>
        <a
          href={siteConfig.googleMapsDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border border-[#C9A45C]/50 px-4 py-1.5 text-xs font-semibold text-[#C9A45C] transition-colors hover:bg-[#C9A45C] hover:text-[#070B14]"
        >
          <span>Get Directions</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
