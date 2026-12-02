'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, CalendarDays } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import {
  locales,
  localeNames,
  localeFullNames,
  localizedHref,
  prefixedLocales,
  type Locale,
} from '@/i18n/config';

// Strip the active locale prefix from a pathname to get the base (LV) path.
function stripLocale(pathname: string): string {
  const segments = pathname.split('/');
  if ((prefixedLocales as readonly string[]).includes(segments[1])) {
    const rest = '/' + segments.slice(2).join('/');
    return rest === '/' ? '/' : rest.replace(/\/$/, '');
  }
  return pathname;
}

function LangSwitcher({
  pathname,
  locale,
  onNavigate,
  className,
}: {
  pathname: string;
  locale: Locale;
  onNavigate?: () => void;
  className?: string;
}) {
  const basePath = stripLocale(pathname);
  return (
    <div className={className}>
      {locales.map((l) => {
        const active = l === locale;
        return (
          <Link
            key={l}
            href={localizedHref(basePath, l)}
            onClick={onNavigate}
            aria-label={localeFullNames[l]}
            className={`px-1.5 py-0.5 text-xs font-semibold rounded transition-colors duration-300 ${
              active
                ? 'text-orange-600'
                : 'text-gray-400 hover:text-orange-600'
            }`}
          >
            {localeNames[l]}
          </Link>
        );
      })}
    </div>
  );
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { content, locale } = useContent();
  const nav = content?.ui?.nav ?? {};

  const navLinks = [
    { label: nav.home ?? 'Sākums', href: '/' },
    { label: nav.programs ?? 'Programmas', href: '/programmas' },
    { label: nav.about ?? 'Par biedrību', href: '/par-biedribu' },
    { label: nav.members ?? 'Biedri', href: '/biedri' },
    { label: nav.friends ?? 'Mūsu draugi', href: '/musu-draugi' },
    { label: nav.donate ?? 'Ziedot', href: '/ziedot' },
    { label: nav.contacts ?? 'Kontakti', href: '/kontakti' },
  ];

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const homeHref = localizedHref('/', locale);

  return (
    <>
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950 bg-opacity-95 backdrop-blur-md border-b border-slate-800 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link
              href={homeHref}
              aria-label="DriftaSkola.lv"
              className="flex-shrink-0 transition-opacity duration-300 hover:opacity-80"
            >
              <Image
                src="/logo.png"
                alt="DriftaSkola.lv"
                width={857}
                height={237}
                priority
                className="h-8 w-auto sm:h-9 md:h-10"
              />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => {
                const href = localizedHref(link.href, locale);
                const active = pathname === href;
                return (
                  <Link
                    key={link.href}
                    href={href}
                    className={`px-3 py-2 text-sm font-medium transition-colors duration-300 relative group ${
                      active ? 'text-orange-600' : 'text-gray-300 hover:text-orange-600'
                    }`}
                  >
                    {link.label}
                    <span
                      className={`absolute bottom-0 left-0 h-0.5 bg-orange-600 transition-all duration-300 ${
                        active ? 'w-full' : 'w-0 group-hover:w-full'
                      }`}
                    ></span>
                  </Link>
                );
              })}
              <span className="mx-2 h-5 w-px bg-slate-700" aria-hidden="true" />
              <LangSwitcher
                pathname={pathname}
                locale={locale}
                className="flex items-center gap-1"
              />
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden flex items-center gap-2">
              <LangSwitcher
                pathname={pathname}
                locale={locale}
                onNavigate={() => setIsOpen(false)}
                className="flex items-center gap-0.5"
              />
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-300 hover:text-orange-600 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-orange-600"
                aria-expanded={isOpen}
                aria-controls="mobile-nav-links"
              >
                <span className="sr-only">{nav.openMenu ?? 'Atvērt izvēlni'}</span>
                {isOpen ? (
                  <X className="block h-6 w-6" aria-hidden="true" />
                ) : (
                  <Menu className="block h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Kalendārs & Treniņi — always-visible CTA strip under the logo row */}
        <div className="border-t border-slate-800/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-center">
            <Link
              href={localizedHref('/pieteikties-treninam', locale)}
              className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-gradient-to-r from-[#ff6b00] to-[#ff8a33] text-white text-sm font-bold shadow-md shadow-[#ff6b00]/25 hover:shadow-[#ff6b00]/45 hover:brightness-110 active:scale-95 transition-all duration-300"
            >
              <CalendarDays className="w-4 h-4" />
              {nav.calendarBtn ?? 'Kalendārs & Treniņi'}
            </Link>
          </div>
        </div>

        {/* Mobile Menu Panel */}
        <div
          id="mobile-nav-links"
          inert={!isOpen}
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="px-2 pt-2 pb-3 space-y-1 bg-slate-900 border-t border-slate-800">
            {navLinks.map((link) => {
              const href = localizedHref(link.href, locale);
              const active = pathname === href;
              return (
                <Link
                  key={link.href}
                  href={href}
                  onClick={() => setIsOpen(false)}
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${
                    active
                      ? 'text-orange-600 bg-slate-800'
                      : 'text-gray-300 hover:text-orange-600 hover:bg-slate-800'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Spacer for fixed navbar (16 logo row + 12 CTA strip) */}
      <div className="h-28"></div>
    </>
  );
}
