'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Car,
  Bike,
  Monitor,
  BookOpen,
  Sparkles,
  Accessibility,
  Calendar,
  Shield,
} from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

interface ActivityCard {
  id: number;
  icon: React.ReactNode;
  title: string;
  description: string;
}

const Activities = () => {
  const { content } = useContent();
  const c = content?.activities;
  const [visibleCards, setVisibleCards] = useState<Set<number>>(new Set());
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  const defaultActivities: ActivityCard[] = [
    {
      id: 1,
      icon: <Car className="w-8 h-8" />,
      title: 'Drifta apmācība bērniem un jauniešiem',
      description:
        'Mācām driftu saprotamā, aizraujošā un drošā veidā. Bērni var sākt apgūt drifta pamatus jau no 1. klases vecuma posma — soli pa solim, ar individuālu pieeju un profesionālu vadību.',
    },
    {
      id: 2,
      icon: <Bike className="w-8 h-8" />,
      title: 'Drifta tricikli — pirmie soļi',
      description:
        'Drifta tricikli ir ideāls veids, kā bērniem iepazīt sānu slidināšanas sajūtu. Tie attīsta līdzsvaru, koordināciju un sajūsmu par kustību — viss notiek drošā un kontrolētā vidē.',
    },
    {
      id: 3,
      icon: <Monitor className="w-8 h-8" />,
      title: 'Drifta simulators',
      description:
        'Mūsu simulators ir izveidots kā īsta automašīna — ar stūri, pedāļiem un reālistisku vizuālo pieredzi. Tas palīdz saprast trajektorijas, reakciju un auto kontroli pirms izkāpšanas reālā trasē.',
    },
    {
      id: 4,
      icon: <BookOpen className="w-8 h-8" />,
      title: 'Teorētiskās nodarbības',
      description:
        'Sniedzam teorētiskās zināšanas par drifta tehniku, transportlīdzekļa kontroli, drošību, trajektorijām un mehānismu izpratni. Teorija un prakse iet roku rokā.',
    },
    {
      id: 5,
      icon: <Sparkles className="w-8 h-8" />,
      title: 'Jauniešu motivēšana',
      description:
        'Iedvesmojam jauniešus sasniegt vairāk — gan autosportā, gan dzīvē. Attīstām disciplīnu, mērķtiecību, pašpārliecinātību un komandas garu.',
    },
    {
      id: 6,
      icon: <Accessibility className="w-8 h-8" />,
      title: 'Pieejamība cilvēkiem ratiņkrēslos',
      description:
        'Esam radījuši iespēju driftēt arī cilvēkiem ar kustību ierobežojumiem. Ikvienam ir tiesības piedzīvot autosporta emocijas un adrenaīnu.',
    },
    {
      id: 7,
      icon: <Calendar className="w-8 h-8" />,
      title: 'Pasākumi un demonstrācijas',
      description:
        'Organizējam publiskus pasākumus, demonstrācijas braucienus un iepazīšanās nodarbības, lai autosporta prieku varētu piedzīvot ikviens.',
    },
    {
      id: 8,
      icon: <Shield className="w-8 h-8" />,
      title: 'Droša vide',
      description:
        'Drošība ir mūsu prioritāte. Visas aktivitātes notiek kontrolētā vidē ar profesionālu aprīkojumu un pieredzējušu instruktoru vadībā.',
    },
  ];

  const icons = [Car, Bike, Monitor, BookOpen, Sparkles, Accessibility, Calendar, Shield];
  const contentItems = c?.items || [];
  const activities: ActivityCard[] = defaultActivities.map((activity, index) => ({
    ...activity,
    title: contentItems[index]?.title || activity.title,
    description: contentItems[index]?.description || activity.description,
  }));

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cardId = parseInt(entry.target.getAttribute('data-card-id') || '0');
            setVisibleCards((prev) => new Set(prev).add(cardId));
          }
        });
      },
      { threshold: 0.1 }
    );

    cardRefs.current.forEach((ref) => {
      observer.observe(ref);
    });

    return () => {
      cardRefs.current.forEach((ref) => {
        observer.unobserve(ref);
      });
    };
  }, []);

  return (
    <section
      id="aktivitates"
      ref={sectionRef}
      className="relative py-16 md:py-24 lg:py-32 section-gradient overflow-hidden"
    >
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-orange-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob" />
        <div className="absolute top-40 right-10 w-72 h-72 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center mb-12 md:mb-16 lg:mb-20">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
            {c?.sectionTitle || "Ko mēs darām"}
          </h2>
          <div className="h-1 w-20 bg-gradient-to-r from-orange-500 to-orange-400 mx-auto rounded-full" />
        </div>

        {/* Activities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {activities.map((activity, index) => (
            <div
              key={activity.id}
              ref={(ref) => {
                if (ref) cardRefs.current.set(activity.id, ref);
              }}
              data-card-id={activity.id}
              className={`transform transition-all duration-700 ease-out ${
                visibleCards.has(activity.id)
                  ? 'opacity-100 translate-y-0'
                  : 'opacity-0 translate-y-8'
              }`}
              style={{
                transitionDelay: visibleCards.has(activity.id)
                  ? `${index * 100}ms`
                  : '0ms',
              }}
            >
              <div
                className="glass-card h-full p-6 md:p-8 rounded-2xl border border-white/10 backdrop-blur-md bg-white/5 hover:border-orange-500/50 hover:bg-white/10 hover:shadow-2xl hover:shadow-orange-500/20 transition-all duration-300 cursor-pointer group flex flex-col"
              >
                {/* Icon Container */}
                <div className="mb-6 inline-flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-400/10 group-hover:from-orange-500/30 group-hover:to-orange-400/20 transition-all duration-300">
                  <div className="text-orange-500 group-hover:scale-110 transition-transform duration-300">
                    {activity.icon}
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-lg md:text-xl font-bold text-white mb-3 group-hover:text-orange-400 transition-colors duration-300 line-clamp-2">
                  {activity.title}
                </h3>

                {/* Description */}
                <p className="text-sm md:text-base text-gray-300 leading-relaxed flex-grow group-hover:text-gray-200 transition-colors duration-300">
                  {activity.description}
                </p>

                {/* Bottom accent line */}
                <div className="mt-6 h-0.5 w-0 bg-gradient-to-r from-orange-500 to-transparent group-hover:w-full transition-all duration-300" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Activities;
