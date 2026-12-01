'use client';

import { MapPin, Mail, Building } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

export default function Contact() {
  const { content } = useContent();
  const c = content?.contact;
  const email = (typeof c?.email === 'string' ? c.email.trim() : '') || 'info@driftaskola.lv';
  const emailRecipient = encodeURIComponent(email).replace('%40', '@');

  return (
    <section
      id="kontakti"
      className="relative py-20 px-4 md:px-8 lg:px-12 vi-section overflow-hidden"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 right-1/4 w-80 h-80 bg-vi-purple rounded-full mix-blend-screen filter blur-[120px] opacity-15" />
      </div>
      <div className="relative max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-16">
          <span className="text-xs font-bold text-vi-pink-light tracking-[0.3em] uppercase">Kontakti</span>
          <h2 className="mt-3 text-4xl md:text-6xl font-extrabold mb-4 vi-gradient-text tracking-tight text-balance">
            {c?.heading || "Sazinies ar mums"}
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="vi-panel rounded-3xl p-8">
            <h3 className="text-2xl font-extrabold text-vi-cream mb-8 tracking-tight">
              {c?.orgName || "Biedrība \"Iespēju Sabiedrība\""}
            </h3>

            {/* Info Items */}
            <div className="space-y-8">
              {/* Registration */}
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gradient-to-br from-vi-pink to-vi-purple rounded-2xl flex-shrink-0">
                  <Building size={24} className="text-white" />
                </div>
                <div>
                  <p className="text-vi-muted text-sm mb-1">Reģistrācijas numurs</p>
                  <p className="text-vi-cream font-semibold">{c?.regNumber || "40008341122"}</p>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gradient-to-br from-vi-pink to-vi-purple rounded-2xl flex-shrink-0">
                  <MapPin size={24} className="text-white" />
                </div>
                <div>
                  <p className="text-vi-muted text-sm mb-1">Juridiskā adrese</p>
                  <p className="text-vi-cream font-semibold">
                    {c?.address ? c.address.split('\n').map((line: string, idx: number) => (
                      <span key={idx}>
                        {line}
                        {idx < (c.address.split('\n').length - 1) && <br />}
                      </span>
                    )) : (
                      <>
                        Ganību iela 197/205
                        <br />
                        Liepāja, LV-3407
                      </>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="vi-panel rounded-3xl p-8 flex flex-col justify-center">
            <h3 className="text-2xl font-extrabold text-vi-cream tracking-tight">Rakstiet mums</h3>
            <p className="mt-4 text-vi-muted leading-relaxed text-pretty">
              {c?.description || "Mēs aktīvi palīdzam jauniešiem atrast savu ceļu, attīstīt prasmes un iespējas autosporta un drifta pasaulē. Jūsu jautājumi un ierosinājumi ir svarīgi mums."}
            </p>
            <a
              href={`mailto:${emailRecipient}`}
              className="mt-6 inline-flex self-start items-center gap-3 rounded-xl border border-vi-pink/40 px-4 py-3 font-bold text-vi-pink-light hover:bg-vi-pink/10 focus-visible:outline-vi-pink-light transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <Mail size={20} className="shrink-0" aria-hidden="true" />
              <span className="break-all">{email}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
