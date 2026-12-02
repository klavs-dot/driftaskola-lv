'use client';

import Link from 'next/link';
import { useContent } from '@/components/ContentProvider';
import { localizedHref } from '@/i18n/config';

/**
 * The legal-agreement consent label text used on every purchase form
 * (training + membership): "Piekrītu Lietošanas noteikumiem, Privātuma politikai
 * un Norēķinu kārtībai." with each document name an active link that opens the
 * corresponding footer legal page in a NEW TAB. Locale-aware.
 *
 * Render this INSIDE a <label> next to the actual checkbox <input> — it only
 * produces the inline text + links, not the checkbox itself.
 */
export default function LegalConsent() {
  const { content, locale } = useContent();
  const t = (content?.ui?.legalConsent ?? {}) as {
    pre?: string;
    terms?: string;
    privacy?: string;
    billing?: string;
    and?: string;
  };

  const link = (href: string, text: string) => (
    <Link
      href={localizedHref(href, locale)}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[#00d4ff] hover:underline"
    >
      {text}
    </Link>
  );

  return (
    <>
      {t.pre ?? 'Piekrītu'}{' '}
      {link('/lietosanas-noteikumi', t.terms ?? 'Lietošanas noteikumiem')},{' '}
      {link('/privatuma-politika', t.privacy ?? 'Privātuma politikai')}{' '}
      {t.and ?? 'un'}{' '}
      {link('/norekinu-kartiba', t.billing ?? 'Norēķinu kārtībai')}.
    </>
  );
}
