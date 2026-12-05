'use client';

import { useEffect, useRef, useState } from 'react';
import { useContent } from '@/components/ContentProvider';

interface Partner {
  name: string;
  logo?: string;
  url?: string;
  dark?: boolean;
}

const defaultIntro =
  'Biedrības “Iespēju Sabiedrība” darbību palīdz īstenot sadarbības partneri, atbalstītāji un domubiedri, kuri tic mūsu mērķiem un palīdz veidot drošu, iekļaujošu un izglītojošu vidi.';

const defaultPartners: Partner[] = [
  { name: 'Wolftrike' },
  { name: 'Drift Arena' },
  { name: 'Latvia Drift' },
  { name: 'Atbalstītājs' },
];

function LogoCard({
  partner,
  index,
  visible,
}: {
  partner: Partner;
  index: number;
  visible: boolean;
}) {
  const inner = partner.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={partner.logo}
      alt={partner.name}
      className="max-h-full max-w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
    />
  ) : (
    <span className="px-3 text-center text-lg md:text-xl font-bold tracking-wide text-gray-700 group-hover:text-gray-900 transition-colors duration-300">
      {partner.name}
    </span>
  );

  const skin = partner.dark
    ? 'bg-neutral-900 ring-1 ring-white/10 shadow-lg shadow-black/40 hover:ring-orange-500/40'
    : 'bg-white ring-1 ring-black/5 shadow-lg shadow-black/20 hover:ring-orange-500/30';
  const cardClass = `group ${skin} rounded-2xl aspect-[3/2] flex items-center justify-center p-4 md:p-6 transform transition-all duration-700 ease-out hover:-translate-y-1 hover:shadow-xl ${
    visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
  }`;
  const style = { transitionDelay: `${(index % 4) * 80}ms` };

  return partner.url ? (
    <a
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={partner.name}
      className={cardClass}
      style={style}
    >
      {inner}
    </a>
  ) : (
    <div className={cardClass} style={style}>
      {inner}
    </div>
  );
}

export default function MusuDraugi() {
  const { content } = useContent();
  const c = content?.musuDraugi;
  const sectionTitle = c?.sectionTitle || 'Mūsu draugi';
  const intro = c?.intro || defaultIntro;
  const partners: Partner[] = c?.partners?.length ? c.partners : defaultPartners;

  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="musu-draugi"
      ref={sectionRef}
      className="relative py-16 md:py-24 lg:py-32 section-gradient overflow-hidden"
    >
      {/* Decorative background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-24 -left-24 w-80 h-80 bg-orange-500 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
        <div className="absolute bottom-24 -right-24 w-96 h-96 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="text-center mb-14 md:mb-20 max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 gradient-text inline-block">
            {sectionTitle}
          </h2>
          <div className="h-1 w-20 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full mb-6" />
          <p className="text-lg text-gray-300 leading-relaxed">{intro}</p>
        </div>

        {/* Logo grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
          {partners.map((partner, index) => (
            <LogoCard key={index} partner={partner} index={index} visible={visible} />
          ))}
        </div>
      </div>
    </section>
  );
}
