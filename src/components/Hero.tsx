'use client';

import { ChevronDown } from 'lucide-react';
import { useContent } from "@/components/ContentProvider";

export default function Hero() {
  const { content } = useContent();
  const c = content?.hero;

  return (
    <section className="relative w-full h-screen overflow-hidden hero-gradient">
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
            {c?.subheading || "Apgūsti drifta mākslu drošā un iedvesmojošā vidē — neatkarīgi no vecuma vai iespējām"}
          </p>
        </div>

        {/* Descriptive paragraph */}
        <div className="animate-fade-in-up max-w-2xl mb-10" style={{ animationDelay: '0.4s' }}>
          <p className="text-base sm:text-lg text-gray-300 text-center leading-relaxed">
            {c?.description || "Mēs esam Latvijas drifta skolas asociācija, kas veltīta drifta mākslas mācīšanai un attīstībai visiem. Neatkarīgi no tā, vai tu esi bērns, jaunietis vai pieaugušais, mēs nodrošinām drošu, profesionālu un iedvesmojošu vidē, kur ikviens var iemācīties kontrolēt savu automašīnu un attīstīt savas iemaņas. Mūsu speciālie programmi ir pieejami arī cilvēkiem ar īpašām vajadzībām, lai visi varētu piedzīvot drifta adrenalīnu un prieku."}
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="animate-fade-in-up flex flex-col sm:flex-row gap-4 mb-12" style={{ animationDelay: '0.6s' }}>
          <a
            href="#aktivitates"
            className="px-8 py-4 bg-orange-600 hover:bg-orange-700 text-white font-bold text-lg rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-orange-500/50"
          >
            {c?.ctaPrimary || "Uzzini vairāk"}
          </a>
          <a
            href="#kontakti"
            className="px-8 py-4 border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-gray-900 font-bold text-lg rounded-lg transition-all duration-300 transform hover:scale-105"
          >
            {c?.ctaSecondary || "Sazinies ar mums"}
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10 animate-bounce">
        <div className="flex flex-col items-center gap-2">
          <p className="text-cyan-400 text-sm font-semibold">Ritini zemāk</p>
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
