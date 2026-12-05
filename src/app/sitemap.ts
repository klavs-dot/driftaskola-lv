import type { MetadataRoute } from 'next';
import {
  INDEXABLE_SLUGS,
  LOCALES,
  absoluteUrl,
  buildAlternates,
} from '@/lib/seoRoutes';

// XML sitemap: every indexable page × 4 locales, each carrying its hreflang
// alternates. The noindex /pieteikties-treninam route is intentionally excluded
// (it is not part of INDEXABLE_SLUGS).
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return INDEXABLE_SLUGS.flatMap((slug) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(locale, slug),
      lastModified,
      changeFrequency: slug === '' ? ('weekly' as const) : ('monthly' as const),
      priority: slug === '' ? 1 : slug === 'programmas' ? 0.9 : 0.7,
      alternates: {
        languages: buildAlternates(slug, locale).languages,
      },
    })),
  );
}
