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
      className="relative opacity-0 transition-opacity duration-1000 py-20 px-4 md:px-8 lg:px-12 section-gradient"
    >
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
            {c?.heading || "Sazinies ar mums"}
          </h2>
        </div>

        {/* Two Column Layout */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Column - Info */}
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

              {/* Email */}
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gradient-to-br from-[#ff6b00] to-[#00d4ff] rounded-xl flex-shrink-0">
                  <Mail size={24} className="text-white" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">E-pasts</p>
                  <a
                    href={`mailto:${c?.email || "info@driftaskola.lv"}`}
                    className="text-[#00d4ff] hover:text-[#00d4ff]/80 font-semibold transition-colors"
                  >
                    {c?.email || "info@driftaskola.lv"}
                  </a>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mt-8 pt-8 border-t border-white/10">
              <p className="text-gray-300 leading-relaxed">
                {c?.description || "Mēs aktīvi palīdzam jauniešiem atrast savu ceļu, attīstīt prasmes un iespējas autosporta un drifta pasaulē. Jūsu jautājumi un ierosinājumi ir svarīgi mums."}
              </p>
            </div>
          </div>

          {/* Right Column - Contact Form */}
          <div className="glass-card border border-white/10 backdrop-blur-md rounded-2xl p-8 bg-gradient-to-br from-white/5 to-transparent">
            <h3 className="text-2xl font-bold text-white mb-8">Kontakta forma</h3>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name Input */}
              <div>
                <label className="block text-white font-semibold mb-3">
                  Vārds
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Jūsu vārds"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#00d4ff] focus:ring-2 focus:ring-[#00d4ff]/20 transition-all duration-300"
                />
              </div>

              {/* Email Input */}
              <div>
                <label className="block text-white font-semibold mb-3">
                  E-pasts
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="Jūsu e-pasts"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#00d4ff] focus:ring-2 focus:ring-[#00d4ff]/20 transition-all duration-300"
                />
              </div>

              {/* Message Textarea */}
              <div>
                <label className="block text-white font-semibold mb-3">
                  Ziņojums
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  placeholder="Jūsu ziņojums..."
                  rows={5}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#00d4ff] focus:ring-2 focus:ring-[#00d4ff]/20 transition-all duration-300 resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-[#ff6b00] to-[#ff6b00]/80 hover:from-[#ff6b00]/90 hover:to-[#ff6b00]/70 text-white font-semibold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-[#ff6b00]/50 active:scale-95"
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
