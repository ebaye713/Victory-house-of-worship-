import { useState } from 'react';
import { churchImages, type ImageKey } from '../../data/images';
import { siteConfig } from '../../data/siteConfig';
import { BrandMark } from '../motion/BrandMark';

interface ChurchImageProps {
  imageKey: ImageKey;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  hideReplaceTag?: boolean;
  aspectClass?: string;
  roundedClass?: string;
  grayscaleHover?: boolean;
}

const ASPECT_MAP = {
  '16/9': 'aspect-[16/9]',
  '4/3': 'aspect-[4/3]',
  '3/4': 'aspect-[3/4]',
  '16/10': 'aspect-[16/10]',
} as const;

export function ChurchImage({
  imageKey,
  className = '',
  imgClassName = '',
  priority = false,
  hideReplaceTag = false,
  aspectClass,
  roundedClass = 'rounded-3xl',
  grayscaleHover = false,
}: ChurchImageProps) {
  const asset = churchImages[imageKey];
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const aspect = aspectClass ?? ASPECT_MAP[asset.aspectRatio];

  return (
    <figure
      className={`group relative overflow-hidden bg-[#121212] ${roundedClass} ${aspect} ${className}`}
    >
      {!failed ? (
        <img
          src={asset.src}
          alt={asset.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover ${asset.objectPosition ?? 'object-center'} transition-all duration-700 ease-out group-hover:scale-[1.05] ${
            grayscaleHover ? 'grayscale contrast-[1.06] group-hover:grayscale-0' : ''
          } ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1A1A1A] via-[#0C0C0C] to-black p-6 text-center">
          <BrandMark className="h-10 w-10 text-white/45" />
          <p className="mt-3 max-w-xs text-xs text-white/60">{asset.caption}</p>
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/48 via-transparent to-black/10"
      />

      {siteConfig.showPhotoReplaceLabels && !hideReplaceTag && (
        <figcaption className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full bg-black/70 px-3 py-1 text-[10px] font-medium tracking-wider text-white/90 backdrop-blur-md">
          {asset.replaceLabel}
        </figcaption>
      )}
    </figure>
  );
}
