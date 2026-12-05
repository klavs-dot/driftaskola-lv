'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Building, MapPin, Mail } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import { localizedHref, format } from '@/i18n/config';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { content, locale } = useContent();
  const nav = content?.ui?.nav ?? {};
  const footer = content?.ui?.footer ?? {};
  const legalLabels = footer.legalLinks ?? {};

  const navigationLinks = [
    { label: nav.about ?? 'Par biedrību', href: '/par-biedribu' },
    { label: nav.programs ?? 'Programmas', href: '/programmas' },
    { label: nav.members ?? 'Biedri', href: '/biedri' },
    { label: nav.friends ?? 'Mūsu draugi', href: '/musu-draugi' },
    { label: nav.donate ?? 'Ziedot', href: '/ziedot' },
    { label: nav.contacts ?? 'Kontakti', href: '/kontakti' },
  ];

  const legalLinks = [
    {
      label: legalLabels.norekinuKartiba ?? 'Norēķinu kārtība',
      href: '/norekinu-kartiba',
    },
    {
      label: legalLabels.atteikumaTiesibas ?? 'Atteikuma tiesības un atmaksa',
      href: '/atteikuma-tiesibas',
    },
    {
      label: legalLabels.lietosanasNoteikumi ?? 'Lietošanas noteikumi',
      href: '/lietosanas-noteikumi',
    },
    {
      label: legalLabels.privatumaPolitika ?? 'Privātuma politika',
      href: '/privatuma-politika',
    },
  ];

  return (
    <footer className="bg-[#050508] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-16">
        {/* Main Footer Content */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Column 1 - Logo & Description */}
          <div>
            <Link
              href={localizedHref('/', locale)}
              aria-label="DriftaSkola.lv"
              className="inline-block mb-4 transition-opacity duration-300 hover:opacity-80"
            >
              <Image
                src="/logo.png"
                alt="DriftaSkola.lv"
                width={857}
                height={237}
                className="h-10 w-auto md:h-12"
              />
            </Link>
            <p className="text-gray-400 leading-relaxed">
              {footer.tagline ??
                'Biedrība «Iespēju Sabiedrība» — drifts kā attīstības, iedvesmas un iespēju platforma.'}
            </p>
            <Image
              src="/iespeju-sabiedriba-logo.png"
              alt="Biedrība «Iespēju Sabiedrība»"
              width={820}
              height={227}
              className="h-9 w-auto md:h-10 mt-5 opacity-90"
            />
            <Link
              href={localizedHref('/pieteikties-treninam', locale)}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#ff6b00] to-[#ff6b00]/80 hover:from-[#ff6b00]/90 hover:to-[#ff6b00]/70 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-[#ff6b00]/40"
            >
              {content?.trainingSignup?.heading ?? 'Pieteikties drifta treniņam'}
            </Link>
          </div>

          {/* Column 2 - Navigation */}
          <div>
            <h4 className="text-white font-semibold mb-6">
              {footer.navHeading ?? 'Navigācija'}
            </h4>
            <ul className="space-y-3">
              {navigationLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={localizedHref(link.href, locale)}
                    className="text-gray-400 hover:text-[#00d4ff] transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 - Legal */}
          <div>
            <h4 className="text-white font-semibold mb-6">
              {footer.legalHeading ?? 'Juridiskā informācija'}
            </h4>
            <ul className="space-y-3">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={localizedHref(link.href, locale)}
                    className="text-gray-400 hover:text-[#00d4ff] transition-colors duration-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 - Contact Info */}
          <div>
            <h4 className="text-white font-semibold mb-6">
              {footer.infoHeading ?? 'Informācija'}
            </h4>
            <div className="space-y-4">
              <p className="text-white font-semibold">
                {footer.orgName ?? 'Biedrība «Iespēju Sabiedrība»'}
              </p>
              <div className="flex items-start gap-3">
                <Building size={20} className="text-[#ff6b00] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-400 text-sm">{footer.regLabel ?? 'Reģ. Nr.'}</p>
                  <p className="text-white font-semibold">40008341122</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={20} className="text-[#00d4ff] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-400 text-sm">{footer.addressLabel ?? 'Adrese'}</p>
                  <p className="text-white font-semibold text-sm">
                    Ganību iela 197/205
                    <br />
                    Liepāja, LV-3407
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail size={20} className="text-[#ff6b00] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-400 text-sm">{footer.emailLabel ?? 'E-pasts'}</p>
                  <a
                    href="mailto:biedriba@driftaskola.lv"
                    className="text-white font-semibold text-sm hover:text-[#00d4ff] transition-colors"
                  >
                    biedriba@driftaskola.lv
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/10 mb-8" />

        {/* Bottom Bar - Copyright */}
        <div className="text-center">
          <p className="text-gray-500 text-sm">
            {footer.copyright
              ? format(footer.copyright, { year: currentYear })
              : `© 2024–${currentYear} Biedrība «Iespēju Sabiedrība» | Reģ. Nr. 40008341122 | Ganību iela 197/205, Liepāja, LV-3407`}
          </p>
        </div>
      </div>
    </footer>
  );
}
