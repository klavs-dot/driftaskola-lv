'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Mail, Building } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const { content } = useContent();
  const c = content?.contact;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Paldies, ${formData.name}! Mēs saņēmām jūsu ziņu un drīz sazināsimies.`);
    setFormData({ name: '', email: '', message: '' });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <section
      id="kontakti"
      ref={sectionRef}
      className="relative opacity-0 transition-opacity duration-1000 py-20 px-4 md:px-8 lg:px-12 vi-section overflow-hidden"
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

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Column - Info */}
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

              {/* Email */}
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gradient-to-br from-vi-pink to-vi-purple rounded-2xl flex-shrink-0">
                  <Mail size={24} className="text-white" />
                </div>
                <div>
                  <p className="text-vi-muted text-sm mb-1">E-pasts</p>
                  <a
                    href={`mailto:${c?.email || "info@driftaskola.lv"}`}
                    className="text-vi-pink-light hover:text-vi-pink font-semibold transition-colors"
                  >
                    {c?.email || "info@driftaskola.lv"}
                  </a>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mt-8 pt-8 border-t border-vi-pink/10">
              <p className="text-vi-muted leading-relaxed text-pretty">
                {c?.description || "Mēs aktīvi palīdzam jauniešiem atrast savu ceļu, attīstīt prasmes un iespējas autosporta un drifta pasaulē. Jūsu jautājumi un ierosinājumi ir svarīgi mums."}
              </p>
            </div>
          </div>

          {/* Right Column - Contact Form */}
          <div className="vi-panel rounded-3xl p-8">
            <h3 className="text-2xl font-extrabold text-vi-cream mb-8 tracking-tight">Kontakta forma</h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name Input */}
              <div>
                <label className="block text-vi-cream font-semibold mb-3">
                  Vārds
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Jūsu vārds"
                  className="w-full px-4 py-3 bg-vi-bg-deep/60 border border-vi-pink/15 rounded-xl text-vi-cream placeholder-vi-muted focus:outline-none focus:border-vi-pink focus:ring-2 focus:ring-vi-pink/20 transition-all duration-300"
                />
              </div>

              {/* Email Input */}
              <div>
                <label className="block text-vi-cream font-semibold mb-3">
                  E-pasts
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Jūsu e-pasts"
                  className="w-full px-4 py-3 bg-vi-bg-deep/60 border border-vi-pink/15 rounded-xl text-vi-cream placeholder-vi-muted focus:outline-none focus:border-vi-pink focus:ring-2 focus:ring-vi-pink/20 transition-all duration-300"
                />
              </div>

              {/* Message Textarea */}
              <div>
                <label className="block text-vi-cream font-semibold mb-3">
                  Ziņojums
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  placeholder="Jūsu ziņojums..."
                  rows={5}
                  className="w-full px-4 py-3 bg-vi-bg-deep/60 border border-vi-pink/15 rounded-xl text-vi-cream placeholder-vi-muted focus:outline-none focus:border-vi-pink focus:ring-2 focus:ring-vi-pink/20 transition-all duration-300 resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-gradient-to-r from-vi-pink to-vi-magenta text-white font-bold transition-all duration-300 hover:shadow-lg hover:shadow-vi-pink/40 active:scale-95"
              >
                Nosūtīt ziņu
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
