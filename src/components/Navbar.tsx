'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const navLinks = [
    { label: 'Programmas', href: '#programmas' },
    { label: 'Kontakti', href: '#kontakti' },
  ];

  const handleSmoothScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setIsOpen(false);

    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);

    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-vi-bg-deep/70 backdrop-blur-xl border-b border-vi-pink/10 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <a
              href="#"
              className="flex-shrink-0 text-xl font-extrabold tracking-tight transition-opacity duration-300 hover:opacity-80"
            >
              <span className="vi-gradient-pink">Drifta</span>
              <span className="text-vi-cream">Skola.lv</span>
            </a>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-2">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleSmoothScroll(e, link.href)}
                  className="px-4 py-2 text-sm font-semibold text-vi-muted hover:text-vi-cream transition-colors duration-300 relative group"
                >
                  {link.label}
                  <span className="absolute bottom-0 left-4 w-0 h-0.5 bg-gradient-to-r from-vi-pink to-vi-purple group-hover:w-[calc(100%-2rem)] transition-all duration-300"></span>
                </a>
              ))}
              <a
                href="#kontakti"
                onClick={(e) => handleSmoothScroll(e, '#kontakti')}
                className="ml-2 px-5 py-2 rounded-full bg-gradient-to-r from-vi-pink to-vi-magenta text-white text-sm font-bold transition-transform duration-300 hover:scale-105"
              >
                Pieteikties
              </a>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-vi-cream hover:text-vi-pink transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-vi-pink"
                aria-expanded={isOpen}
              >
                <span className="sr-only">Atvērt izvēlni</span>
                {isOpen ? (
                  <X className="block h-6 w-6" aria-hidden="true" />
                ) : (
                  <Menu className="block h-6 w-6" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Panel */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${
            isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="px-2 pt-2 pb-3 space-y-1 bg-vi-panel border-t border-vi-pink/10">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleSmoothScroll(e, link.href)}
                className="block px-3 py-2 rounded-md text-base font-semibold text-vi-muted hover:text-vi-cream hover:bg-vi-pink/10 transition-all duration-300"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* Spacer for fixed navbar */}
      <div className="h-16"></div>
    </>
  );
}
