import type { Metadata } from 'next';
import {
  buildAlternates,
  getAlternateOgLocales,
  OG_IMAGE,
  OG_LOCALES,
  type Locale,
} from '@/lib/seoRoutes';

type SeoArgs = {
  locale: Locale;
  /** Route slug without locale prefix. "" = home. */
  slug: string;
  title: string;
  description: string;
  /** Held out of search indexes (e.g. the interim signup flow). */
  noindex?: boolean;
};

/**
 * Build a complete, per-locale Metadata object: title, description,
 * self-canonical + hreflang alternates, localized OpenGraph + Twitter, robots.
 * Used by every LV (site) page and the EN/LT/ET [locale] catch-all.
 */
export function buildSeoMetadata({
  locale,
  slug,
  title,
  description,
  noindex = false,
}: SeoArgs): Metadata {
  const alternates = buildAlternates(slug, locale);

  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      siteName: 'DriftaSkola.lv',
      locale: OG_LOCALES[locale],
      alternateLocale: getAlternateOgLocales(locale),
      type: 'website',
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: 'DriftaSkola.lv — iekļaujoša drifta skola Liepājā',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE],
    },
    robots: noindex
      ? { index: false, follow: true, googleBot: { index: false, follow: true } }
      : { index: true, follow: true },
  };
}
