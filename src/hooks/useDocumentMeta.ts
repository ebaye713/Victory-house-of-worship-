import { useEffect } from 'react';
import { siteConfig } from '../data/siteConfig';

interface MetaOptions {
  title: string;
  description: string;
}

export function useDocumentMeta({ title, description }: MetaOptions): void {
  useEffect(() => {
    const fullTitle = `${title} | ${siteConfig.name}`;
    document.title = fullTitle;

    const setMeta = (selector: string, attribute: string, value: string) => {
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        if (attribute === 'name') {
          el.setAttribute('name', selector.match(/name="([^"]+)"/)?.[1] ?? '');
        } else {
          el.setAttribute(
            'property',
            selector.match(/property="([^"]+)"/)?.[1] ?? '',
          );
        }
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    setMeta('meta[name="description"]', 'name', description);
    setMeta('meta[property="og:title"]', 'property', fullTitle);
    setMeta('meta[property="og:description"]', 'property', description);
    setMeta('meta[name="twitter:title"]', 'name', fullTitle);
    setMeta('meta[name="twitter:description"]', 'name', description);

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [title, description]);
}
