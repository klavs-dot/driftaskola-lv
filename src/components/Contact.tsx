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
      className="relative py-20 px-4 md:px-8 lg:px-12 section-gradient"
    >
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
            {c?.heading || "Sazinies ar mums"}
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="glass-card border border-white/10 backdrop-blur-md rounded-2xl p-8 bg-gradient-to-br from-white/5 to-transparent">
            <h3 className="text-2xl font-bold text-white mb-8">
              {c?.orgName || "Biedrība \"Iespēju Sabiedrība\""}
            </h3>

            {/* Info Items */}
            <div className="space-y-8">
              {/* Registration */}
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gradient-to-br from-[#ff6b00] to-[#00d4ff] rounded-xl flex-shrink-0">
                  <Building size={24} className="text-white" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Reģistrācijas numurs</p>
                  <p className="text-white font-semibold">{c?.regNumber || "40008341122"}</p>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gradient-to-br from-[#ff6b00] to-[#00d4ff] rounded-xl flex-shrink-0">
                  <MapPin size={24} className="text-white" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Juridiskā adrese</p>
                  <p className="text-white font-semibold">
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

          <div className="glass-card border border-white/10 backdrop-blur-md rounded-2xl p-8 bg-gradient-to-br from-white/5 to-transparent flex flex-col justify-center">
            <h3 className="text-2xl font-bold text-white">Rakstiet mums</h3>
            <p className="mt-4 text-gray-300 leading-relaxed">
              {c?.description || "Mēs aktīvi palīdzam jauniešiem atrast savu ceļu, attīstīt prasmes un iespējas autosporta un drifta pasaulē. Jūsu jautājumi un ierosinājumi ir svarīgi mums."}
            </p>
            <a
              href={`mailto:${emailRecipient}`}
              className="mt-6 inline-flex self-start items-center gap-3 rounded-lg border border-[#00d4ff]/40 px-4 py-3 font-semibold text-[#00d4ff] hover:bg-[#00d4ff]/10 focus-visible:outline-[#00d4ff] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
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
