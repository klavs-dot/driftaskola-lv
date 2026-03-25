'use client';

import { useEffect, useRef, useState } from 'react';
import { GraduationCap, Users, Target, ArrowRight } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

export default function Youth() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const { content } = useContent();
  const c = content?.youth;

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

  const defaultContentBlocks = [
    {
      icon: GraduationCap,
      title: 'No kāda vecuma',
      description:
        'Drifta pamatus var sākt apgūt jau no 1. klases vecuma posma (~7 gadi). Katram bērnam tiek nodrošināta individuāla pieeja atbilstoši viņa vecumam un prasmju līmenim.',
    },
    {
      icon: Target,
      title: 'Ko apgūst',
      description:
        'Drifta pamattehniku, transportlīdzekļa kontroli, trajektoriju izpratni, drošības principus un tehnisko domāšanu.',
    },
    {
      icon: Users,
      title: 'Kādas prasmes attīsta',
      description:
        'Koordināciju, reakcijas ātrumu, disciplīnu, mērķtiecību, pašpārliecinātību, komandas darbu un tehnisko izpratni.',
    },
  ];

  const defaultAdditionalBlocks = [
    {
      title: 'Kā notiek soli pa solim',
      description:
        'Sākam ar teoriju un simulatoru, turpinām ar drifta tricikliem un pakāpeniski pārejam uz reālu drifta pieredzi. Katrs solis ir pārdomāts un drošs.',
    },
    {
      title: 'Teorija + prakse',
      description:
        'Teorētiskās zināšanas par fiziku, mehāniku un kustību tiek savienotas ar praktisku pieredzi — tā radot dziļāku izpratni un patiesu interesi.',
    },
    {
      title: 'Motivācija un raksturs',
      description:
        'Drifta apguve māca nepadoties, pieņemt izaicinājumus un ticēt saviem spēkiem — tās ir vērtības, kas noderēs visā dzīvē.',
    },
  ];

  const contentBlocks = c?.contentBlocks ? c.contentBlocks.map((block: any, idx: number) => ({
    ...defaultContentBlocks[idx],
    title: block.title,
    description: block.description,
  })) : defaultContentBlocks;

  const additionalBlocks = c?.additionalBlocks || defaultAdditionalBlocks;

  return (
    <section
      id="nodarbibas"
      ref={sectionRef}
      className="section-gradient-alt relative overflow-hidden py-20 px-6 md:px-12"
    >
      {/* Decorative gradient orbs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="mb-16">
          <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-orange-400 via-white to-cyan-400 bg-clip-text text-transparent mb-4">
            {c?.sectionTitle || "Nodarbības bērniem un jauniešiem"}
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl">
            {c?.subtitle || "Speciāli izstrādāta programma, kas iedvesmo un attīsta jaunas paaudzes drifta entuziastus"}
          </p>
        </div>

        {/* Two-column layout */}
        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* Left side: Text content */}
          <div className="space-y-6">
            {/* Primary content blocks with icons */}
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {contentBlocks.map((block: any, idx: number) => {
              const Icon = block.icon;
              return (
                <div
                  key={idx}
                  className={`glass-card p-6 rounded-xl backdrop-blur-md border border-white/10 hover:border-orange-500/50 transition-all duration-300 ${
                    isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  }`}
                  style={{
                    transitionDelay: isVisible ? `${idx * 100}ms` : '0ms',
                  }}
                >
                  <div className="flex items-start gap-4">
                    <Icon className="w-8 h-8 text-orange-400 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">{block.title}</h3>
                      <p className="text-gray-300 leading-relaxed">{block.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right side: Additional content blocks */}
          <div className="space-y-6">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {additionalBlocks.map((block: any, idx: number) => (
              <div
                key={idx}
                className={`glass-card p-6 rounded-xl backdrop-blur-md border border-white/10 hover:border-cyan-500/50 transition-all duration-300 bg-gradient-to-br from-white/5 to-cyan-500/5 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
                style={{
                  transitionDelay: isVisible ? `${(contentBlocks.length + idx) * 100}ms` : '0ms',
                }}
              >
                <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                  <ArrowRight className="w-5 h-5 text-cyan-400" />
                  {block.title}
                </h3>
                <p className="text-gray-300 leading-relaxed">{block.description}</p>
              </div>
            ))}

            {/* Decorative placeholder for image area */}
            <div className="hidden md:block h-64 rounded-xl bg-gradient-to-br from-orange-500/10 via-transparent to-cyan-500/10 border border-white/10 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-3">🏁</div>
                <p className="text-gray-500 text-sm">Jauniešu drifta programma</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
