'use client';

import { Building, MapPin } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const navigationLinks = [
    { label: 'Programmas', href: '#programmas' },
    { label: 'Kontakti', href: '#kontakti' },
  ];

  return (
    <footer className="bg-vi-bg-deep border-t border-vi-pink/10">
      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-16">
        {/* Main Footer Content */}
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          {/* Column 1 - Logo & Description */}
          <div>
            <h3 className="text-2xl font-extrabold mb-4 tracking-tight">
              <span className="vi-gradient-pink">Drifta</span>
              <span className="text-vi-cream">Skola.lv</span>
            </h3>
            <p className="text-vi-muted leading-relaxed text-pretty">
              Biedrība «Iespēju Sabiedrība» — drifts kā attīstības, iedvesmas un
              iespēju platforma.
            </p>
          </div>

          {/* Column 2 - Navigation */}
          <div>
            <h4 className="text-vi-cream font-bold mb-6">Navigācija</h4>
            <ul className="space-y-3">
              {navigationLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-vi-muted hover:text-vi-pink-light transition-colors duration-300"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 - Contact Info */}
          <div>
            <h4 className="text-vi-cream font-bold mb-6">Informācija</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Building size={20} className="text-vi-pink flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-vi-muted text-sm">Reģ. Nr.</p>
                  <p className="text-vi-cream font-semibold">40008341122</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={20} className="text-vi-purple flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-vi-muted text-sm">Adrese</p>
                  <p className="text-vi-cream font-semibold text-sm">
                    Ganību iela 197/205
                    <br />
                    Liepāja, LV-3407
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-vi-pink/10 mb-8" />

        {/* Bottom Bar - Copyright */}
        <div className="text-center">
          <p className="text-vi-muted/70 text-sm">
            © 2024–{currentYear} Biedrība «Iespēju Sabiedrība» | Reģ. Nr. 40008341122 |
            Ganību iela 197/205, Liepāja, LV-3407
          </p>
        </div>
      </div>
    </footer>
  );
}
