'use client';

import { useEffect, useRef, useState } from 'react';
import { Monitor } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

export default function Simulator() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const { content } = useContent();
  const c = content?.simulator;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const defaultFeatures = [
    {
      title: 'Reālistiska aprīkojuma',
      description:
        'Sporta stūris, pedāļi, ātrumkārba un vizuālā pieredze, kas maksimāli pietuvināta reālai braukšanai',
    },
    {
      title: 'Dinamikas izpratne',
      description:
        'Apgūt pareizas trajektorijas, trenēt reakciju un izjust auto kontroli drošos apstākļos',
    },
    {
      title: 'Ideāls sākumam',
      description:
        'Tiek atvēdīta drifta pasaule gan pieredzējušiem, gan pilnīgiem iesācējiem — mācīties no kļūdām bez jebkāda riska',
    },
    {
      title: 'Vieta sapņiem sākt',
      description:
        'Piemērots mācībām, iepazīšanai un aizrautībai — simulators ir vieta, kur sākas sapņi par driftu',
    },
  ];

  const features = c?.features || defaultFeatures;

  return (
    <section
      id="simulators"
      ref={sectionRef}
      className="section-gradient relative overflow-hidden py-20 px-6 md:px-12"
    >
      {/* Decorative elements */}
      <div className="absolute top-1/2 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl -z-10 -translate-y-1/2" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-500/5 border border-orange-500/30">
              <Monitor className="w-8 h-8 text-orange-400" />
            </div>
            <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-orange-400 via-white to-cyan-400 bg-clip-text text-transparent">
              {c?.sectionTitle || "Drifta simulators"}
            </h2>
          </div>
          <p className="text-gray-400 text-xl max-w-3xl ml-0 md:ml-16">
            {c?.subtitle || "Reālistiska pieredze, kurā sākas jaunas paaudzes drifta talanti"}
          </p>
        </div>

        {/* Main content grid */}
        <div className="grid md:grid-cols-2 gap-12 items-center mb-12">
          {/* Left: Large decorative area */}
          <div
            className={`relative h-80 md:h-96 rounded-2xl overflow-hidden border border-white/10 transition-all duration-1000 ${
              isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
            }`}
          >
            {/* Gradient background with racing aesthetic */}
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 via-purple-500/10 to-cyan-500/20" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,107,0,0.1),transparent_70%)]" />

            {/* Animated accent lines */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

            {/* Center decorative element */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-8xl mb-4 drop-shadow-lg">🎮</div>
                <p className="text-white/80 font-semibold text-lg">Simulators ✕ Realitāte</p>
                <p className="text-gray-400 text-sm mt-2">Pilnīga kontrole drošos apstākļos</p>
              </div>
            </div>

            {/* Glow effect */}
            <div className="absolute -bottom-1/2 -right-1/2 w-96 h-96 bg-orange-500/30 rounded-full blur-3xl" />
          </div>

          {/* Right: Info blocks */}
          <div className="space-y-4">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {features.map((feature: any, idx: number) => (
              <div
                key={idx}
                className={`glass-card p-6 rounded-xl backdrop-blur-md border border-white/10 hover:border-orange-500/50 transition-all duration-300 group hover:shadow-lg hover:shadow-orange-500/20 ${
                  isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
                }`}
                style={{
                  transitionDelay: isVisible ? `${idx * 150}ms` : '0ms',
                }}
              >
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-1 h-full bg-gradient-to-b from-orange-400 to-cyan-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-orange-400 transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-gray-300 leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom highlight section */}
        <div
          className={`glass-card p-8 rounded-xl backdrop-blur-md border border-white/10 bg-gradient-to-r from-orange-500/5 to-cyan-500/5 text-center transition-all duration-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          style={{
            transitionDelay: isVisible ? '600ms' : '0ms',
          }}
        >
          <p className="text-gray-200 text-lg leading-relaxed max-w-3xl mx-auto">
            {c?.bottomText || "Mūsu drifta simulators ir izveidots kā īsta automašīna — ar sporta stūri, pedāļiem, ātrumkārbu un reālistisku vizuālo pieredzi, kas maksimāli pietuvināta reālai braukšanai. Tas ir ideāls veids, kā ieiet drifta pasaulē drošos apstākļos un veidot pamatu turpmākajai izaugsmei."}
          </p>
        </div>
      </div>
    </section>
  );
}
