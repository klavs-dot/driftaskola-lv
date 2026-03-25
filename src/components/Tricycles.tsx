'use client';

import { useEffect, useRef, useState } from 'react';
import { Bike } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

export default function Tricycles() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const { content } = useContent();
  const c = content?.tricycles;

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

  const defaultHighlights = [
    {
      icon: '🎯',
      title: 'Aizraujoša iepazīšanās',
      description:
        'Speciāli izstrādāti drifta tricikli, kas ļauj bērniem pirmo reizi izjust drifta sajūtu drošos un kontrollētos apstākļos',
    },
    {
      icon: '⚖️',
      title: 'Drošums un kontrole',
      description:
        'Tricikli ir droši, viegli vadāmi un piemēroti pat vismazākajiem — tie palīdz attīstīt līdzsvara sajūtu un kustību koordināciju',
    },
    {
      icon: '🚀',
      title: 'Prieks un motivācija',
      description:
        'Braukšana ar drifta tricikliem rada milzīgu entuziasmu — tā ir motivācija turpināt, mācīties un sasniegt vairāk drifta pasaulē',
    },
    {
      icon: '🏆',
      title: 'Pamats turpmākai izaugsmei',
      description:
        'Šī ir ideāla pirmā pieredze, kas veido pamatu turpmākajai izaugsmei un sekmīgai pārejai uz sarežģītākiem drifta līmeņiem',
    },
  ];

  const highlights = c?.highlights ? c.highlights.map((item: any, idx: number) => ({
    icon: defaultHighlights[idx]?.icon || '🎯',
    title: item.title,
    description: item.description,
  })) : defaultHighlights;

  return (
    <section
      id="tricikli"
      ref={sectionRef}
      className="section-gradient-alt relative overflow-hidden py-20 px-6 md:px-12"
    >
      {/* Decorative animated orbs */}
      <div className="absolute top-20 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl -z-10 animate-pulse" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl -z-10 animate-pulse animation-delay-2000" />

      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="mb-16">
          <div className="flex items-center gap-4 mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-orange-400 rounded-xl blur-lg opacity-75" />
              <div className="relative p-3 rounded-xl bg-gradient-to-br from-cyan-500/30 to-orange-500/20 border border-white/20">
                <Bike className="w-8 h-8 text-cyan-400" />
              </div>
            </div>
            <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-cyan-400 via-white to-orange-400 bg-clip-text text-transparent">
              {c?.sectionTitle || "Drifta tricikli"}
            </h2>
          </div>
          <p className="text-gray-400 text-xl max-w-3xl ml-0 md:ml-20">
            {c?.subtitle || "Pirmais solis driftā — aizraujošs, drošs un pilns prieka"}
          </p>
        </div>

        {/* Main intro text */}
        <div
          className={`glass-card p-8 rounded-2xl backdrop-blur-md border border-white/10 bg-gradient-to-br from-cyan-500/10 to-transparent mb-12 transition-all duration-1000 ${
            isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
          }`}
        >
          <p className="text-gray-200 text-lg leading-relaxed">
            {c?.introText || "Drifta tricikli ir aizraujošs un saprotams veils, kā bērniem pirmo reizi iepazīt drifta sajūtu. Tie ir speciāli izstrādāti, lai aizmugurējie riteņi ļautu viegli uzsākt sānu slidināšanu. Tricikli palīdz attīstīt izpratni par transportlīdzekļa uzvedību un ir ideāla sākumpunkta drifta skolas programmā."}
          </p>
        </div>

        {/* Highlight blocks grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {highlights.map((item: any, idx: number) => (
            <div
              key={idx}
              className={`glass-card p-8 rounded-xl backdrop-blur-md border border-white/10 hover:border-cyan-500/50 transition-all duration-300 group hover:shadow-xl hover:shadow-cyan-500/20 cursor-default ${
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
              style={{
                transitionDelay: isVisible ? `${idx * 120}ms` : '0ms',
              }}
            >
              <div className="flex items-start gap-4">
                <div className="text-4xl flex-shrink-0 group-hover:scale-125 transition-transform">
                  {item.icon}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-gray-300 leading-relaxed">{item.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom call-to-action style section */}
        <div
          className={`relative rounded-2xl overflow-hidden transition-all duration-1000 ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
          style={{
            transitionDelay: isVisible ? '500ms' : '0ms',
          }}
        >
          {/* Gradient background with animated borders */}
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-purple-500/10 to-orange-500/20 rounded-2xl" />
          <div className="absolute inset-0 rounded-2xl border border-white/10 hover:border-cyan-500/30 transition-colors" />

          {/* Animated top glow */}
          <div className="absolute -top-1/2 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-400/30 rounded-full blur-3xl" />

          {/* Content */}
          <div className="relative p-10 md:p-12 text-center">
            <div className="text-6xl mb-6 drop-shadow-lg">🏁</div>
            <h3 className="text-2xl md:text-3xl font-bold text-white mb-4">
              {c?.bottomHeading || "Drifta tricikli — iesākums lielu sapņu driftā"}
            </h3>
            <p className="text-gray-300 text-lg leading-relaxed max-w-2xl mx-auto">
              {c?.bottomText || "Izvēlieties pieredzi, kas iedvesmos un motivēs jūsu bērnu. Drifta tricikli ir sākumpunkts tam, lai iepazītu kustības dinamiku, izjautu kontroli un gūtu pārliecību transportlīdzekļa vadības mākstniecībā."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
