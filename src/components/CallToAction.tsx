'use client';

import { useEffect, useRef } from 'react';
import { UserPlus, Heart, Handshake } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

export default function CallToAction() {
  const sectionRef = useRef<HTMLElement>(null);
  const { content } = useContent();
  const c = content?.callToAction;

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

  const defaultCards = [
    {
      icon: UserPlus,
      title: 'Pieteikt bērnus un jauniešus',
      description:
        'Ja tev vai tavam bērnam interesē drifts, simulatori un autosports — sazinies ar mums. Mēs palīdzēsim atrast piemērotāko programmu un sākuma punktu.',
      color: 'from-[#ff6b00]/20 to-transparent',
    },
    {
      icon: Heart,
      title: 'Atbalstīt biedrības iniciatīvas',
      description:
        'Ikviens atbalsts — gan finansiāls, gan materiāls — palīdz mums turpināt darbu, attīstīt infrastruktūru un nodrošināt pieejamību arvien plašākam cilvēku lokam.',
      color: 'from-[#00d4ff]/20 to-transparent',
    },
    {
      icon: Handshake,
      title: 'Sadarboties',
      description:
        'Aicinām skolas, pašvaldības, uzņēmumus un organizācijas sadarboties kopīgu projektu veidošanā. Kopā mēs varam vairāk.',
      color: 'from-[#ff6b00]/10 to-[#00d4ff]/10',
    },
  ];

  const iconArray = [UserPlus, Heart, Handshake];
  const colorArray = ['from-[#ff6b00]/20 to-transparent', 'from-[#00d4ff]/20 to-transparent', 'from-[#ff6b00]/10 to-[#00d4ff]/10'];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cards = c?.cards ? c.cards.map((card: any, idx: number) => ({
    icon: iconArray[idx] || defaultCards[idx]?.icon,
    title: card.title,
    description: card.description,
    color: colorArray[idx] || defaultCards[idx]?.color,
  })) : defaultCards;

  return (
    <section
      id="iesaisties"
      ref={sectionRef}
      className="relative opacity-0 transition-opacity duration-1000 py-20 px-4 md:px-8 lg:px-12 section-gradient-alt"
    >
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">
            {c?.heading || "Esi daļa no mūsu stāsta"}
          </h2>
          <p className="text-lg text-gray-300">
            {c?.subheading || "Iesaisties, atbalsti vai sadarbojies ar mums"}
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          {cards.map((card: any, index: number) => {
            const Icon = card.icon;
            return (
              <div
                key={index}
                className={`group relative backdrop-blur-md bg-gradient-to-br ${card.color} border border-white/10 hover:border-white/20 rounded-2xl p-8 transition-all duration-300 hover:shadow-2xl hover:shadow-[#ff6b00]/10`}
              >
                {/* Glass effect */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                {/* Icon */}
                <div className="relative mb-6">
                  <div className="inline-block p-3 bg-gradient-to-br from-[#ff6b00] to-[#00d4ff] rounded-xl">
                    <Icon size={28} className="text-white" />
                  </div>
                </div>

                {/* Content */}
                <div className="relative">
                  <h3 className="text-xl font-bold text-white mb-4">
                    {card.title}
                  </h3>
                  <p className="text-gray-300 mb-6 leading-relaxed">
                    {card.description}
                  </p>

                  {/* CTA Button */}
                  <a
                    href="#kontakti"
                    className="inline-flex items-center justify-center px-6 py-3 bg-[#ff6b00] hover:bg-[#ff6b00]/90 text-white font-semibold rounded-lg transition-all duration-300 group/btn hover:shadow-lg hover:shadow-[#ff6b00]/50"
                  >
                    Sazinies ar mums
                    <span className="ml-2 group-hover/btn:translate-x-1 transition-transform duration-300">
                      →
                    </span>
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
