import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';

interface LazySectionProps {
  id: string;
  tone?: 'dark' | 'light';
  minHeightClass?: string;
  children: ReactNode;
}

/**
 * Mounts a lazy-loaded section ONLY when it approaches the viewport
 * (preserving its anchor id immediately so smooth-scroll navigation & scroll-spy
 * always work without waiting for the section chunk).
 */
export function LazySection({
  id,
  tone = 'dark',
  minHeightClass = 'min-h-[420px]',
  children,
}: LazySectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    if (shouldMount) return;
    const node = ref.current;
    if (!node) return;

    // If the user navigated straight to this hash, mount immediately
    if (typeof window !== 'undefined' && window.location.hash === `#${id}`) {
      setShouldMount(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '360px 0px' },
    );

    observer.observe(node);

    // Also allow instant mount when a nav link jumps to this anchor
    const onHash = () => {
      if (window.location.hash === `#${id}`) {
        setShouldMount(true);
        observer.disconnect();
      }
    };
    window.addEventListener('hashchange', onHash);

    return () => {
      observer.disconnect();
      window.removeEventListener('hashchange', onHash);
    };
  }, [id, shouldMount]);

  const bg =
    tone === 'dark' ? 'bg-[#070B14] text-[#F7F5F0]' : 'bg-[#F7F5F0] text-[#0F141F]';
  const bar = tone === 'dark' ? 'bg-white/10' : 'bg-[#0F141F]/10';

  const skeleton = (
    <section
      id={id}
      aria-busy="true"
      className={`flex ${minHeightClass} items-center px-5 py-20 md:px-10 ${bg}`}
    >
      <div className="mx-auto w-full max-w-[1200px] animate-pulse space-y-5">
        <div className={`h-3 w-28 rounded-full ${bar}`} />
        <div className={`h-10 w-2/3 max-w-md rounded-2xl ${bar}`} />
        <div className={`h-4 w-full max-w-xl rounded-full ${bar}`} />
        <div className={`mt-6 grid gap-5 sm:grid-cols-2 md:grid-cols-3`}>
          <div className={`h-40 rounded-3xl ${bar}`} />
          <div className={`h-40 rounded-3xl ${bar}`} />
          <div className={`hidden h-40 rounded-3xl md:block ${bar}`} />
        </div>
      </div>
    </section>
  );

  if (!shouldMount) {
    return <div ref={ref}>{skeleton}</div>;
  }

  return (
    <div ref={ref}>
      <Suspense fallback={skeleton}>{children}</Suspense>
    </div>
  );
}
