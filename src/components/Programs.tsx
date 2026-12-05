'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Gauge,
  Car,
  Gamepad2,
  Wrench,
  ImageIcon,
  Baby,
  GraduationCap,
  User,
  Accessibility,
  type LucideIcon,
} from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

interface ProgramItem {
  title: string;
  paragraphs: string[];
  image?: string;
  audience?: string[];
}

const icons = [Gauge, Car, Gamepad2, Wrench];

type AudienceKey = 'children' | 'youth' | 'adults' | 'wheelchair';

const audienceIcons: Record<AudienceKey, LucideIcon> = {
  children: Baby,
  youth: GraduationCap,
  adults: User,
  wheelchair: Accessibility,
};

const defaultAudienceLabels: Record<AudienceKey, string> = {
  children: 'Bērni',
  youth: 'Jaunieši',
  adults: 'Pieaugušie',
  wheelchair: 'Cilvēki ratiņkrēslos',
};

const defaultPrograms: ProgramItem[] = [
  {
    title: 'Bezmaksas treniņi ar “Wolftrike” drifta kartingiem',
    image: '/programmas-kartingi.jpg',
    paragraphs: [
      'Sadarbībā ar “Wolftrike” un “Drift Arena” biedrība organizē bezmaksas treniņus un iekļaujošus pasākumus ar īpaši pielāgotiem drifta kartingiem.',
      'Aktivitātes paredzētas bērniem, jauniešiem, pieaugušajiem un cilvēkiem ratiņkrēslos, dodot iespēju drošā vidē apgūt sānslīdes pamatus, attīstīt reakciju, koordināciju un pārliecību par savām spējām.',
    ],
    audience: ['children', 'youth', 'adults', 'wheelchair'],
  },
  {
    title: 'Drifta treniņi ar īstu automašīnu Kurzemē',
    image: '/programmas-drifts.jpg',
    paragraphs: [
      'Biedrība organizē drifta treniņus ar īstām automašīnām slēgtā un drošā vidē Kurzemē, ievērojot autosporta drošības principus un noteikumus.',
      'Šo treniņu mērķis ir dot iespēju apgūt sānslīdes kontroli, trajektoriju, ātruma izjūtu un atbildīgu braukšanu legālā vidē, novirzot interesi par ātrumu no ielām uz drošu treniņu laukumu.',
    ],
    audience: ['children', 'youth', 'adults', 'wheelchair'],
  },
  {
    title: 'Drifta simulators uz īstas automašīnas bāzes',
    paragraphs: [
      'Biedrība piedāvā izglītojošas nodarbības ar drifta simulatoru, kas būvēts uz īstas automašīnas bāzes.',
      'Simulators ļauj bērniem un jauniešiem droši apgūt pirmos soļus driftā, trenēt reakciju, koncentrēšanos, stūres un pedāļu kontroli, vienlaikus parādot, ka videospēles un simulatori var būt arī veselīgs un noderīgs prasmju attīstības veids.',
    ],
    audience: ['children', 'youth', 'adults', 'wheelchair'],
  },
  {
    title: 'Mehāniķu nodarbības bērniem un jauniešiem',
    image: '/programmas-mehanika.jpg',
    paragraphs: [
      'Biedrība organizē izglītojošas mehāniķu nodarbības, kur bērni un jaunieši var iepazīt automašīnas, motoru, bremžu, piekares un citu tehnisko sistēmu darbību.',
      'Šīs nodarbības attīsta praktisko domāšanu, pacietību un interesi par tehniku, mehāniku, inženieriju un autosportu, palīdzot saprast ne tikai to, kā braukt, bet arī kas notiek zem virsbūves.',
    ],
    audience: ['children', 'youth', 'adults', 'wheelchair'],
  },
];

export default function Programs() {
  const { content } = useContent();
  const c = content?.programs;
  const ui = content?.ui?.programs ?? {};
  const audienceLabels = { ...defaultAudienceLabels, ...(ui.audience ?? {}) };
  const items: ProgramItem[] = c?.items ?? defaultPrograms;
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
      className="relative py-16 md:py-24 lg:py-32 section-gradient overflow-hidden"
    >
      {/* Decorative background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-32 -left-20 w-72 h-72 bg-orange-500 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
        <div className="absolute bottom-32 -right-20 w-96 h-96 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="text-center mb-16 md:mb-20 lg:mb-24">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 gradient-text inline-block">
            {c?.sectionTitle || 'Sabiedriskā labuma aktivitātes'}
          </h2>
          <div className="h-1 w-20 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full mb-6" />
          <p className="text-lg text-gray-300 max-w-2xl mx-auto">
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
            const audienceKeys = (item.audience || []).filter(
              (a): a is AudienceKey => a in audienceIcons
            );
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
                  <div className="group relative aspect-[4/3] rounded-2xl overflow-hidden glass-card border border-white/10 orange-glow">
                    {item.image ? (
                      <>
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                        <div className="absolute top-4 left-5 text-7xl font-black text-white/10 select-none">
                          {String(index + 1).padStart(2, '0')}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-cyan-400/10" />
                        <div className="absolute top-4 left-5 text-7xl font-black text-white/5 select-none">
                          {String(index + 1).padStart(2, '0')}
                        </div>
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-gray-500">
                          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500/20 to-cyan-400/10 text-orange-500 group-hover:scale-110 transition-transform duration-300">
                            <Icon className="w-10 h-10" />
                          </div>
                          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]">
                            <ImageIcon className="w-4 h-4" />
                            <span>{ui.imageSoon ?? 'Attēls drīzumā'}</span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Text */}
                <div className={isReversed ? 'md:order-1' : 'md:order-2'}>
                  <div className="flex items-center gap-3 mb-5">
                    <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-400/10 text-orange-500">
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="text-sm font-bold text-cyan-400 tracking-[0.2em]">
                      {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-5 leading-tight">
                    {item.title}
                  </h3>
                  <div className="space-y-4">
                    {(item.paragraphs || []).map((p, i) => (
                      <p key={i} className="text-base md:text-lg text-gray-300 leading-relaxed">
                        {p}
                      </p>
                    ))}
                  </div>
                  {audienceKeys.length > 0 && (
                    <div className="mt-7">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 mb-3">
                        {ui.audienceTitle ?? 'Kam paredzēts'}
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {audienceKeys.map((key) => {
                          const AIcon = audienceIcons[key];
                          const label = audienceLabels[key];
                          return (
                            <span
                              key={key}
                              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-gray-300"
                            >
                              <AIcon className="w-4 h-4 text-cyan-400" />
                              {label}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
