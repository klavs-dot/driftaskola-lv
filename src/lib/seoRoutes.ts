// Central SEO route + URL helpers (canonical host, locales, hreflang alternates).
// Kept SEO-specific and self-contained so it can be imported by metadata,
// sitemap.ts and robots.ts without pulling in UI/i18n runtime code.

export const SITE_URL = 'https://www.driftaskola.lv' as const;

// Shared OpenGraph/Twitter image (served from /public). 1200×630.
export const OG_IMAGE = '/og-image.jpg' as const;

export const LOCALES = ['lv', 'en', 'lt', 'et'] as const;
export type Locale = (typeof LOCALES)[number];

export const OG_LOCALES: Record<Locale, string> = {
  lv: 'lv_LV',
  en: 'en_US',
  lt: 'lt_LT',
  et: 'et_EE',
};

export const INDEXABLE_SLUGS = [
  '',
  'programmas',
  'par-biedribu',
  'biedri',
  'klut-par-biedru',
  'musu-draugi',
  'ziedot',
  'kontakti',
  'pieteikties-treninam',
  'norekinu-kartiba',
  'atteikuma-tiesibas',
  'lietosanas-noteikumi',
  'privatuma-politika',
] as const;

// (Empty since SEB payments went live and /pieteikties-treninam became the
// primary public CTA — kept for future internal pages.)
export const NOINDEX_SLUGS = [] as const;

export type IndexableSlug = (typeof INDEXABLE_SLUGS)[number];
export type Slug = IndexableSlug | (typeof NOINDEX_SLUGS)[number];

export function normalizeSlug(slug = '') {
  return slug.replace(/^\/+|\/+$/g, '');
}

export function localizedPath(locale: Locale, slug = '') {
  const cleanSlug = normalizeSlug(slug);

  if (locale === 'lv') {
    return cleanSlug ? `/${cleanSlug}` : '/';
  }

  return cleanSlug ? `/${locale}/${cleanSlug}` : `/${locale}`;
}

export function absoluteUrl(locale: Locale, slug = '') {
  return `${SITE_URL}${localizedPath(locale, slug)}`;
}

export function buildAlternates(slug = '', locale: Locale = 'lv') {
  const cleanSlug = normalizeSlug(slug);

  return {
    canonical: absoluteUrl(locale, cleanSlug),
    languages: {
      lv: absoluteUrl('lv', cleanSlug),
      en: absoluteUrl('en', cleanSlug),
      lt: absoluteUrl('lt', cleanSlug),
      et: absoluteUrl('et', cleanSlug),
      'x-default': absoluteUrl('lv', cleanSlug),
    },
  };
}

export function getAlternateOgLocales(locale: Locale) {
  return Object.entries(OG_LOCALES)
    .filter(([key]) => key !== locale)
    .map(([, value]) => value);
}
