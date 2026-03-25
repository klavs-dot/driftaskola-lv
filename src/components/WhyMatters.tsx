"use client";

import { useEffect, useRef, useState } from "react";
import {
  Zap,
  Brain,
  Wrench,
  Heart,
  Trophy,
} from "lucide-react";
import { useContent } from "@/components/ContentProvider";

interface PointProps {
  icon: React.ReactNode;
  text: string;
  index: number;
  isVisible: boolean;
}

const Point = ({ icon, text, index, isVisible }: PointProps) => {
  const isLeft = index % 2 === 0;

  return (
    <div
      className={`flex items-start gap-6 mb-12 transition-all duration-700 ${
        isVisible
          ? "opacity-100 translate-x-0"
          : isLeft
            ? "opacity-0 -translate-x-8"
            : "opacity-0 translate-x-8"
      }`}
    >
      {isLeft && (
        <div className="flex-shrink-0 mt-1">
          <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/30">
            {icon}
          </div>
        </div>
      )}

      <div
        className={`flex-1 p-6 rounded-lg border border-cyan-500/30 bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm hover:border-cyan-500/60 transition-all duration-300 ${
          isLeft ? "text-left" : "text-right"
        }`}
      >
        <p className="text-slate-100 leading-relaxed font-light text-base">
          {text}
        </p>
      </div>

      {!isLeft && (
        <div className="flex-shrink-0 mt-1">
          <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/30">
            {icon}
          </div>
        </div>
      )}
    </div>
  );
};

export default function WhyMatters() {
  const { content } = useContent();
  const c = content?.whyMatters;
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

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

  const defaultPoints = [
    "Bērniem un jauniešiem vajag aizraujošas un jēgpilnas aktivitātes, kas rada interesi, motivāciju un piederības sajūtu. Drifts ir tieši tāda aktivitāte — dinamiska, aizraujoša un attīstoša.",
    "Drifts pareizā vidē attīsta disciplīnu, koordināciju, reakciju, tehnisko domāšanu un pašpārliecinātību. Tās ir prasmes, kas noderēs jebkurā dzīves jomā.",
    "Simulatori un tehnika rada interesi par inženieriju, fiziku un kustību — tas ir tilts starp aizraušanos un izglītību.",
    "Pieejamība cilvēkiem ar kustību ierobežojumiem rada patiesi vērtīgas iespējas — iespēju būt daļai no kaut kā lielāka, iespēju pārvarēt šķēršļus un sajust brīvību.",
    "Autosports var būt ne tikai izklaide, bet arī izglītība, motivācija un sociāla integrācija. Mēs ticam, ka ikvienam ir tiesības uz šīm iespējām.",
  ];

  const contentPoints = c?.points || [];
  const icons = [Zap, Brain, Wrench, Heart, Trophy];

  const points = icons.map((IconComponent, index) => ({
    icon: <IconComponent className="w-8 h-8" />,
    text: contentPoints[index] || defaultPoints[index],
  }));

  return (
    <section
      id="kapec-svarigi"
      ref={sectionRef}
      className="relative py-24 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 -z-10" />

      {/* Accent overlay */}
      <div className="absolute inset-0 opacity-5 -z-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500 rounded-full mix-blend-multiply filter blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl" />
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Heading */}
        <div className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-orange-500 to-cyan-400 mb-4">
            {c?.sectionTitle || "Kāpēc tas ir svarīgi"}
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full" />
        </div>

        {/* Points */}
        <div className="relative">
          {points.map((point, index) => (
            <Point
              key={index}
              icon={point.icon}
              text={point.text}
              index={index}
              isVisible={isVisible}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
