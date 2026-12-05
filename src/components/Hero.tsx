'use client';

import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import { useContent } from "@/components/ContentProvider";

// The four program photos, shown as a dimmed 2×2 collage behind the hero.
const COLLAGE = [
  '/programmas-kartingi.jpg',
  '/programmas-drifts.jpg',
  '/programmas-simulators.jpg',
  '/programmas-mehanika.jpg',
];

export default function Hero() {
  const { content } = useContent();
  const c = content?.hero;
  const ui = content?.ui?.hero;

  return (
    <section className="relative w-full h-screen overflow-hidden hero-gradient">
      {/* Program-photo collage background */}
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
        {COLLAGE.map((src) => (
          <div key={src} className="relative overflow-hidden">
            <Image src={src} alt="" fill priority sizes="50vw" className="object-cover opacity-75" />
          </div>
        ))}
      </div>
      {/* Dark veil so the heading and effects stay readable over the photos */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a]/60 via-[#0f172a]/55 to-[#0f172a]/80" />

      {/* Animated background particles/shapes */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Racing stripes - subtle diagonal lines */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute w-96 h-96 top-10 left-10 rotate-45 border-8 border-orange-500 rounded-3xl animate-pulse" />
          <div className="absolute w-64 h-64 bottom-20 right-20 rotate-12 border-4 border-cyan-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
        </div>

        {/* Glowing orbs */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-orange-500 rounded-full mix-blend-screen filter blur-3xl opacity-10 animate-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-10 animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 right-1/3 w-72 h-72 bg-purple-500 rounded-full mix-blend-screen filter blur-3xl opacity-5 animate-pulse" style={{ animationDelay: '2s' }} />

        {/* Floating accent shapes */}
        <div className="absolute top-20 right-10 w-32 h-32 border-2 border-orange-500 rounded-lg opacity-20 animate-float" style={{ animation: 'float 6s ease-in-out infinite' }} />
        <div className="absolute bottom-40 left-20 w-24 h-24 border-2 border-cyan-400 rounded-full opacity-15 animate-float" style={{ animation: 'float 8s ease-in-out infinite 1s' }} />

        {/* Diagonal racing stripes pattern */}
        <svg className="absolute inset-0 w-full h-full opacity-10" preserveAspectRatio="none">
          <defs>
            <pattern id="racing-stripes" x="40" y="40" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="80" stroke="#ff6b00" strokeWidth="20" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#racing-stripes)" />
        </svg>
      </div>

      {/* Content container */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
        {/* Main heading */}
        <div className="animate-fade-in-up">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-center mb-6 tracking-tighter gradient-text">
            {c?.heading || "Drifts. Attīstība. Iespējas."}
          </h1>
        </div>

        {/* Subheading */}
        <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <p className="text-xl sm:text-2xl text-cyan-300 text-center max-w-3xl mb-8 font-light">
            {c?.subheading || "Droša un iekļaujoša vide, kur apgūt driftu, tehniku un kustību neatkarīgi no vecuma vai iespējām."}
          </p>
        </div>

        {/* Descriptive paragraph */}
        <div className="animate-fade-in-up max-w-2xl" style={{ animationDelay: '0.4s' }}>
          <p className="text-base sm:text-lg text-gray-300 text-center leading-relaxed">
            {c?.description || "Biedrība “Iespēju Sabiedrība” attīsta driftu, aktīvu atpūtu un motoru sportu bērniem, jauniešiem, pieaugušajiem un cilvēkiem ar invaliditāti. Mēs organizējam nodarbības ar “Wolftrike” drifta kartingiem, drifta simulatoriem un īstām automašīnām drošā, slēgtā vidē, lai interese par ātrumu un tehniku pārtaptu prasmēs, disciplīnā un pārliecībā."}
          </p>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
        <div className="flex flex-col items-center gap-2">
          <p className="text-cyan-400 text-sm font-semibold">{ui?.scrollDown || "Ritini zemāk"}</p>
          <ChevronDown className="w-6 h-6 text-orange-500" />
        </div>
      </div>

      {/* Custom animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        .animate-fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .gradient-text {
          background: linear-gradient(135deg, #ff6b00 0%, #00d4ff 50%, #ff6b00 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-gradient {
          background: linear-gradient(135deg, #0f172a 0%, #1a1f3a 25%, #0f172a 50%, #1a1f3a 75%, #0f172a 100%);
          position: relative;
        }

        .hero-gradient::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 20% 30%, rgba(255, 107, 0, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, rgba(0, 212, 255, 0.1) 0%, transparent 50%);
          pointer-events: none;
        }
      `}</style>
    </section>
  );
}
