'use client';

import { useEffect, useRef } from 'react';
import { MapPin, Mail, Building, Landmark, BadgeCheck } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import { JsonLd } from '@/components/JsonLd';

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const { content } = useContent();
  const c = content?.contact;
  const ui = content?.ui?.contact ?? {};

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('opacity-100');
          entry.target.classList.remove('opacity-0');
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const logo = c?.logo || '/iespeju-sabiedriba-logo.png';

  return (
    <>
    <JsonLd type="kontakti" />
    <section
      id="kontakti"
      ref={sectionRef}
      className="relative opacity-0 transition-opacity duration-1000 py-20 px-4 md:px-8 lg:px-12 section-gradient"
    >
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
            {c?.heading || 'Sazinies ar mums'}
          </h2>
        </div>

        {/* Info card */}
        <div className="max-w-2xl mx-auto glass-card border border-white/10 backdrop-blur-md rounded-2xl p-8 md:p-10 bg-gradient-to-br from-white/5 to-transparent">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logo}
              alt={c?.orgName || 'Iespēju Sabiedrība'}
              className="h-16 md:h-20 w-auto"
            />
          </div>

          <h3 className="text-2xl font-bold text-white mb-8 text-center">
            {c?.orgName || 'Biedrība "Iespēju Sabiedrība"'}
          </h3>

          {/* Info Items */}
          <div className="space-y-8">
            {/* Registration */}
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-[#ff6b00] to-[#00d4ff] rounded-xl flex-shrink-0">
                <Building size={24} className="text-white" />
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">{ui.regLabel ?? 'Reģistrācijas numurs'}</p>
                <p className="text-white font-semibold">{c?.regNumber || '40008341122'}</p>
              </div>
            </div>

            {/* Public benefit organization status */}
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-[#ff6b00] to-[#00d4ff] rounded-xl flex-shrink-0">
                <BadgeCheck size={24} className="text-white" />
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">{ui.publicBenefitLabel ?? 'Sabiedriskā labuma organizācijas statuss'}</p>
                <p className="text-white font-semibold">
                  {c?.publicBenefitStatus || 'Spēkā esošs, 03.03.2025.'}
                </p>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-[#ff6b00] to-[#00d4ff] rounded-xl flex-shrink-0">
                <MapPin size={24} className="text-white" />
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">{ui.addressLabel ?? 'Juridiskā adrese'}</p>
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

            {/* Email */}
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-[#ff6b00] to-[#00d4ff] rounded-xl flex-shrink-0">
                <Mail size={24} className="text-white" />
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">{ui.emailLabel ?? 'E-pasts'}</p>
                <a
                  href={`mailto:${c?.email || 'biedriba@driftaskola.lv'}`}
                  className="text-[#00d4ff] hover:text-[#00d4ff]/80 font-semibold transition-colors"
                >
                  {c?.email || 'biedriba@driftaskola.lv'}
                </a>
              </div>
            </div>

            {/* Bank account */}
            <div className="flex items-start gap-4">
              <div className="p-3 bg-gradient-to-br from-[#ff6b00] to-[#00d4ff] rounded-xl flex-shrink-0">
                <Landmark size={24} className="text-white" />
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-1">{ui.bankLabel ?? 'Bankas konts'}</p>
                <p className="text-white font-semibold tracking-wide break-all">
                  {c?.bankAccount || 'LV57UNLA0055004918525'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
