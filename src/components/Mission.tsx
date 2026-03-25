"use client";

import { useEffect, useRef, useState } from "react";
import { Target, Eye, Heart } from "lucide-react";
import { useContent } from "@/components/ContentProvider";

export default function Mission() {
  const { content } = useContent();
  const c = content?.mission;
  const sectionRef = useRef<HTMLElement>(null);
  const [visibleItems, setVisibleItems] = useState<boolean[]>([false, false, false, false]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = parseInt(entry.target.getAttribute("data-index") || "0");
            setVisibleItems((prev) => {
              const newState = [...prev];
              newState[index] = true;
              return newState;
            });
          }
        });
      },
      { threshold: 0.1 }
    );

    const items = sectionRef.current?.querySelectorAll("[data-reveal]");
    items?.forEach((item) => observer.observe(item));

    return () => items?.forEach((item) => observer.unobserve(item));
  }, []);

  const values = [
    "Iespējas",
    "Iekļaušana",
    "Drošība",
    "Attīstība",
    "Motivācija",
    "Tehniskā izglītība",
    "Kustība un veselīgs dzīvesveids",
  ];

  return (
    <section
      ref={sectionRef}
      id="misija"
      className="relative py-20 px-4 sm:px-6 lg:px-8 section-gradient-alt"
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-0 w-96 h-96 bg-[#ff6b00]/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-6xl mx-auto">
        {/* Section Heading */}
        <div
          data-reveal
          data-index="0"
          className={`mb-16 text-center transition-all duration-1000 ${
            visibleItems[0]
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-10"
          }`}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            {c?.sectionTitle || "Mūsu misija, vīzija un vērtības"}
          </h2>
          <div className="flex justify-center">
            <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#ff6b00] to-transparent rounded-full"></div>
          </div>
        </div>

        {/* Mission, Vision, Values Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {/* Mission Card */}
          <div
            data-reveal
            data-index="1"
            className={`transition-all duration-1000 delay-200 ${
              visibleItems[1]
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-10"
            }`}
          >
            <div className="glass-card rounded-2xl p-8 border border-white/10 h-full flex flex-col hover:border-[#ff6b00]/50 hover:shadow-lg hover:shadow-[#ff6b00]/10 transition-all duration-300 group">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#ff6b00] to-orange-600 mb-6 group-hover:scale-110 transition-transform duration-300">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">{c?.mission?.title || "Misija"}</h3>
              <p className="text-gray-300 leading-relaxed flex-grow">
                {c?.mission?.text || "Dot iespēju ikvienam — neatkarīgi no vecuma, fiziskajām spējām vai pieredzes — iepazīt autosporta pasauli, apgūt drifta prasmes un attīstīties drošā, motivējošā un izglītojošā vidē."}
              </p>
              <div className="mt-6 pt-4 border-t border-white/10">
                <span className="inline-block px-3 py-1 rounded-full bg-[#ff6b00]/20 text-[#ff6b00] text-sm font-semibold">
                  Mūsu mērķis
                </span>
              </div>
            </div>
          </div>

          {/* Vision Card */}
          <div
            data-reveal
            data-index="2"
            className={`transition-all duration-1000 delay-300 ${
              visibleItems[2]
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-10"
            }`}
          >
            <div className="glass-card rounded-2xl p-8 border border-white/10 h-full flex flex-col hover:border-[#ff6b00]/50 hover:shadow-lg hover:shadow-[#ff6b00]/10 transition-all duration-300 group">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#ff6b00] to-orange-600 mb-6 group-hover:scale-110 transition-transform duration-300">
                <Eye className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">{c?.vision?.title || "Vīzija"}</h3>
              <p className="text-gray-300 leading-relaxed flex-grow">
                {c?.vision?.text || "Kļūt par vadošo iekļaujošo autosporta izglītības platformu Latvijā, kur drifts ir instruments jauniešu attīstībai, motivācijai un sociālai integrācijai."}
              </p>
              <div className="mt-6 pt-4 border-t border-white/10">
                <span className="inline-block px-3 py-1 rounded-full bg-[#ff6b00]/20 text-[#ff6b00] text-sm font-semibold">
                  Mūsu sapnis
                </span>
              </div>
            </div>
          </div>

          {/* Values Card */}
          <div
            data-reveal
            data-index="3"
            className={`transition-all duration-1000 delay-400 ${
              visibleItems[3]
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-10"
            }`}
          >
            <div className="glass-card rounded-2xl p-8 border border-white/10 h-full flex flex-col hover:border-[#ff6b00]/50 hover:shadow-lg hover:shadow-[#ff6b00]/10 transition-all duration-300 group">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#ff6b00] to-orange-600 mb-6 group-hover:scale-110 transition-transform duration-300">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">{c?.values?.title || "Vērtības"}</h3>
              <p className="text-gray-300 text-sm mb-4 flex-grow">
                {c?.values?.text || "Principi, kas vieno mūsu kopienu un vada mūsu lēmumus:"}
              </p>
              <div className="flex flex-wrap gap-2">
                {(c?.values?.items || ["Iespējas", "Iekļaušana", "Drošība", "Attīstība", "Motivācija", "Tehniskā izglītība", "Kustība un veselīgs dzīvesveids"]).map((value: string, idx: number) => (
                  <span
                    key={idx}
                    className="inline-block px-3 py-1.5 rounded-full bg-gradient-to-r from-[#ff6b00]/20 to-orange-600/10 text-[#ff6b00] text-xs font-semibold border border-[#ff6b00]/30 hover:border-[#ff6b00]/60 transition-all duration-300"
                  >
                    {value}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Additional context - optional inspire section */}
        <div className="text-center mt-12">
          <p className="text-gray-400 max-w-2xl mx-auto text-base">
            {c?.bottomText || "Mūsu biedrība ir veidota uz spēcīgu vērtību pamata, kuru mēs dzīvojam katru dienu. Katrs dalībnieks ir svarīgs, un mēs uzņemamies pienākumu nodrošināt drošu, iekļaujošu un motivējošu vidi izaugsmei un attīstībai."}
          </p>
        </div>
      </div>
    </section>
  );
}
