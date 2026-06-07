'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Gauge, Car, Gamepad2, Wrench, ArrowRight } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

interface ProgramItem {
  title: string;
  paragraphs: string[];
}

const icons = [Gauge, Car, Gamepad2, Wrench];
const programImages = [
  '/images/drift-karting.png',
  '/images/real-car.png',
  '/images/sim-cockpit.png',
  '/images/mechanics.png',
];

const defaultPrograms: ProgramItem[] = [
  {
    title: 'Bezmaksas treniņi ar “Wolftrike” drifta kartingiem',
    paragraphs: [
      'Sadarbībā ar “Wolftrike” un “Drift Arena” biedrība organizē bezmaksas treniņus un iekļaujošus pasākumus ar īpaši pielāgotiem drifta kartingiem.',
      'Aktivitātes paredzētas bērniem, jauniešiem, pieaugušajiem un cilvēkiem ratiņkrēslos, dodot iespēju drošā vidē apgūt sānslīdes pamatus, attīstīt reakciju, koordināciju un pārliecību par savām spējām.',
    ],
  },
  {
    title: 'Drifta treniņi ar īstu automašīnu Kurzemē',
    paragraphs: [
      'Biedrība organizē drifta treniņus ar īstām automašīnām slēgtā un drošā vidē Kurzemē, ievērojot autosporta drošības principus un noteikumus.',
      'Šo treniņu mērķis ir dot iespēju apgūt sānslīdes kontroli, trajektoriju, ātruma izjūtu un atbildīgu braukšanu legālā vidē, novirzot interesi par ātrumu no ielām uz drošu treniņu laukumu.',
    ],
  },
  {
    title: 'Drifta simulators uz īstas automašīnas bāzes',
    paragraphs: [
      'Biedrība piedāvā izglītojošas nodarbības ar drifta simulatoru, kas būvēts uz īstas automašīnas bāzes.',
      'Simulators ļauj bērniem un jauniešiem droši apgūt pirmos soļus driftā, trenēt reakciju, koncentrēšanos, stūres un pedāļu kontroli, vienlaikus parādot, ka videospēles un simulatori var būt arī veselīgs un noderīgs prasmju attīstības veids.',
    ],
  },
  {
    title: 'Mehāniķu nodarbības bērniem un jauniešiem',
    paragraphs: [
      'Biedrība organizē izglītojošas mehāniķu nodarbības, kur bērni un jaunieši var iepazīt automašīnas, motoru, bremžu, piekares un citu tehnisko sistēmu darbību.',
      'Šīs nodarbības attīsta praktisko domāšanu, pacietību un interesi par tehniku, mehāniku, inženieriju un autosportu, palīdzot saprast ne tikai to, kā braukt, bet arī kas notiek zem virsbūves.',
    ],
  },
];

export default function Programs() {
  const { content } = useContent();
  const c = content?.programs;
  const items: ProgramItem[] = c?.items?.length ? c.items : defaultPrograms;
  const [visible, setVisible] = useState<Set<number>>(new Set());
  const rowRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = parseInt(entry.target.getAttribute('data-row') || '0');
            setVisible((prev) => new Set(prev).add(idx));
          }
        });
      },
      { threshold: 0.15 }
    );
    rowRefs.current.forEach((ref) => observer.observe(ref));
    return () => observer.disconnect();
  }, [items.length]);

  return (
    <section
      id="programmas"
      className="relative py-16 md:py-24 lg:py-32 vi-section overflow-hidden"
    >
      {/* Decorative background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-32 -left-20 w-72 h-72 bg-vi-pink rounded-full mix-blend-screen filter blur-[120px] opacity-15" />
        <div className="absolute bottom-32 -right-20 w-96 h-96 bg-vi-purple rounded-full mix-blend-screen filter blur-[120px] opacity-15" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="text-center mb-16 md:mb-20 lg:mb-24">
          <span className="text-xs font-bold text-vi-pink-light tracking-[0.3em] uppercase">Programmas</span>
          <h2 className="mt-3 text-4xl md:text-5xl lg:text-6xl font-extrabold mb-5 vi-gradient-text inline-block tracking-tight text-balance">
            {c?.sectionTitle || 'Ko mēs piedāvājam'}
          </h2>
          <p className="text-lg text-vi-muted max-w-2xl mx-auto text-pretty">
            {c?.subtitle ||
              'Drošas, iekļaujošas un izglītojošas aktivitātes — no pirmā pieskāriena driftam līdz tehniskām prasmēm.'}
          </p>
        </div>

        {/* Program bands */}
        <div className="space-y-20 md:space-y-28">
          {items.map((item, index) => {
            const Icon = icons[index % icons.length];
            const isReversed = index % 2 === 1;
            const isVisible = visible.has(index);
            return (
              <div
                key={index}
                data-row={index}
                ref={(ref) => {
                  if (ref) rowRefs.current.set(index, ref);
                }}
                className={`grid md:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-center transform transition-all duration-700 ease-out ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
              >
                {/* Image */}
                <div className={isReversed ? 'md:order-2' : 'md:order-1'}>
                  <div className="group relative aspect-[4/3] rounded-3xl overflow-hidden vi-panel vi-glow-pink">
                    <Image
                      src={programImages[index % programImages.length]}
                      alt={item.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-vi-bg-deep/80 via-transparent to-transparent" />
                    <div className="absolute top-4 left-6 text-7xl font-extrabold text-vi-cream/15 select-none">
                      {String(index + 1).padStart(2, '0')}
                    </div>
                  </div>
                </div>

                {/* Text */}
                <div className={isReversed ? 'md:order-1' : 'md:order-2'}>
                  <div className="flex items-center gap-3 mb-5">
                    <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-vi-pink/25 to-vi-purple/15 text-vi-pink-light">
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="text-sm font-bold text-vi-pink-light tracking-[0.2em]">
                      {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-extrabold text-vi-cream mb-5 leading-tight tracking-tight text-balance">
                    {item.title}
                  </h3>
                  <div className="space-y-4">
                    {(item.paragraphs || []).map((p, i) => (
                      <p key={i} className="text-base md:text-lg text-vi-muted leading-relaxed text-pretty">
                        {p}
                      </p>
                    ))}
                  </div>
                  <a
                    href="#kontakti"
                    className="mt-7 inline-flex items-center gap-2 text-vi-pink-light font-bold hover:text-vi-pink transition-colors group"
                  >
                    Pieteikties
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
