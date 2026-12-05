// Central i18n configuration for the public site.
// LV is the base locale and lives at the root ("/"). EN/LT/ET are URL-prefixed
// ("/en", "/lt", "/et") and each has its own translated content file.

export const locales = ["lv", "en", "lt", "et"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "lv";

// Locales that get a URL prefix + their own content.<locale>.json file.
export const prefixedLocales = locales.filter((l) => l !== defaultLocale);

export const localeNames: Record<Locale, string> = {
  lv: "LV",
  en: "EN",
  lt: "LT",
  et: "ET",
};

// Full display names (used for aria-labels / titles).
export const localeFullNames: Record<Locale, string> = {
  lv: "Latviešu",
  en: "English",
  lt: "Lietuvių",
  et: "Eesti",
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/**
 * Prefix an internal href with the active locale.
 * - LV (default) → unchanged.
 * - "/" → "/en" (no trailing slash).
 * - External / mailto / tel / anchor links are returned untouched.
 */
export function localizedHref(href: string, locale: Locale): string {
  if (locale === defaultLocale) return href;
  if (!href.startsWith("/")) return href; // mailto:, https:, #anchor, etc.
  if (href === "/") return `/${locale}`;
  return `/${locale}${href}`;
}

/**
 * Minimal {placeholder} interpolation for UI strings.
 * format("Cena {price} €", { price: 30 }) === "Cena 30 €"
 */
export function format(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    key in vars ? String(vars[key]) : `{${key}}`
  );
}
