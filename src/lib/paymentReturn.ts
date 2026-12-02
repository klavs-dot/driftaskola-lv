import { defaultLocale, isLocale, localizedHref, type Locale } from '@/i18n/config';

/**
 * Where SEB / EveryPay sends the customer back after the hosted checkout.
 * The form posts its page locale, so EN/LT/ET visitors return to their own
 * language page (LV stays at the root) and see the checkout in that language.
 */

const SITE_URL = (process.env.SITE_URL || 'https://www.driftaskola.lv').replace(/\/$/, '');

/** The locale a public form was submitted from; anything unknown falls back to LV. */
export function requestLocale(value: unknown): Locale {
  return typeof value === 'string' && isLocale(value) ? value : defaultLocale;
}

/** Absolute return URL for a site path, e.g. "/ziedot" → ".../en/ziedot?status=return". */
export function paymentReturnUrl(path: string, locale: Locale): string {
  return `${SITE_URL}${localizedHref(path, locale)}?status=return`;
}
