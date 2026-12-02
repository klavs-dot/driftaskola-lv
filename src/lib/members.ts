/**
 * Member helpers shared by the public site, the signup API and the admin.
 *
 * Two concerns live here:
 *   1. Fuzzy matching — when someone ticks "Esmu biedrs" on the training form
 *      we verify their name + e-mail + phone against the members table. Names
 *      are compared diacritic-insensitively (ā≈a, š≈s, ž≈z …) and order-
 *      insensitively so "Vārds Uzvārds" matches "Uzvārds Vārds".
 *   2. Censoring — members who chose "cenzēt" appear in the public list with
 *      only the first two letters of each word shown, the rest masked with '*'.
 *      This MUST run on the server so a full name never reaches the browser.
 */

/** Lowercase, strip diacritics, drop punctuation, collapse whitespace. */
export function normalizeForMatch(s: string | null | undefined): string {
  return (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // combining diacritical marks
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ') // punctuation → space
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Diacritic- and order-insensitive name comparison. "Kļaviņš Jānis" matches
 * "Janis Klavins". Empty inputs never match.
 */
export function namesMatch(a: string | null | undefined, b: string | null | undefined): boolean {
  const na = normalizeForMatch(a);
  const nb = normalizeForMatch(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const ta = na.split(' ').filter(Boolean).sort().join(' ');
  const tb = nb.split(' ').filter(Boolean).sort().join(' ');
  return ta === tb && ta.length > 0;
}

/** Reduce a phone to its national 8-digit tail (drops +371 / 00371 / spaces). */
export function normalizePhone(s: string | null | undefined): string {
  const digits = (s || '').replace(/\D/g, '');
  return digits.length > 8 ? digits.slice(-8) : digits;
}

export function phonesMatch(a: string | null | undefined, b: string | null | undefined): boolean {
  const na = normalizePhone(a);
  const nb = normalizePhone(b);
  return na.length >= 6 && na === nb;
}

export function emailsMatch(a: string | null | undefined, b: string | null | undefined): boolean {
  const na = (a || '').trim().toLowerCase();
  const nb = (b || '').trim().toLowerCase();
  return na.length > 0 && na === nb;
}

/**
 * Censor a display name: keep the first two letters of each run of letters,
 * mask the rest with '*'. Non-letter characters (spaces, «», -, .) are kept so
 * "SIA «Auto Serviss»" → "SI* «Au** Se*****»" and "Klāvs Ašmanis" → "Kl*** Aš*****".
 */
export function censorName(input: string | null | undefined): string {
  if (!input) return '';
  return input.replace(/\p{L}+/gu, (word) => {
    const chars = Array.from(word);
    const keep = chars.slice(0, 2).join('');
    return keep + '*'.repeat(Math.max(0, chars.length - 2));
  });
}

/**
 * The public-facing display name for a member row, honouring their publicity
 * choice. Individuals show "Vārds Uzvārds" (from fullName), organisations show
 * the org name. 'cenzet' censors it; 'publicet' shows it in full.
 */
export function memberDisplayName(m: {
  type?: string | null;
  fullName?: string | null;
  orgName?: string | null;
  publicityMode?: string | null;
}): string {
  const raw =
    m.type === 'juridiska'
      ? (m.orgName || m.fullName || '')
      : (m.fullName || m.orgName || '');
  const name = raw.trim();
  if (!name) return '';
  return m.publicityMode === 'publicet' ? name : censorName(name);
}

/**
 * Anonymised member (personal data erased, accounting records kept).
 * Admin "delete" anonymises a member who has payments or invoices, because
 * issued invoices/receipts must be retained for accounting. The marker name is
 * what the admin list shows; detection also requires the identifiers to be gone.
 */
export const ANONYMIZED_MEMBER_NAME = 'Anonimizēts biedrs';

export function isAnonymizedMember(m: {
  fullName?: string | null;
  email?: string | null;
  personalCode?: string | null;
  repPersonalCode?: string | null;
}): boolean {
  return (
    m.fullName === ANONYMIZED_MEMBER_NAME && !m.email && !m.personalCode && !m.repPersonalCode
  );
}
