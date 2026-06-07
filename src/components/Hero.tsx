'use client';

import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import { useContent } from "@/components/ContentProvider";

export default function Hero() {
  const { content } = useContent();
  const c = content?.hero;

  return (
    <section className="relative w-full min-h-screen overflow-hidden bg-vi-bg-deep">
      {/* Cinematic full-bleed background image */}
      <div className="absolute inset-0">
        <Image
          src="/images/hero-drift.png"
          alt="Drifta automašīna slīd ar dūmiem neona gaismā"
          fill
          priority
          className="object-cover object-center"
        />
        {/* Dark grade overlays for legibility, Miami-vice tint */}
        <div className="absolute inset-0 bg-gradient-to-t from-vi-bg-deep via-vi-bg-deep/50 to-vi-bg-deep/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-vi-bg-deep/80 via-transparent to-vi-purple/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_120%,rgba(255,45,149,0.35),transparent_60%)]" />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 pt-24 pb-32">
        <div className="animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-vi-pink/40 bg-vi-pink/10 text-vi-pink-light text-xs sm:text-sm font-semibold tracking-[0.25em] uppercase mb-8">
            Biedrība «Iespēju Sabiedrība»
          </span>
        </div>

        <div className="animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          <h1 className="text-6xl sm:text-7xl lg:text-8xl xl:text-9xl font-extrabold text-center mb-6 tracking-tight leading-[0.95] text-balance vi-gradient-text text-shadow-vi">
            {c?.heading || "Drifts. Attīstība. Iespējas."}
          </h1>
        </div>

        <div className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <p className="text-lg sm:text-2xl text-vi-cream text-center max-w-3xl mb-6 font-light leading-relaxed text-pretty">
            {c?.subheading || "Droša un iekļaujoša vide, kur apgūt driftu, tehniku un kustību neatkarīgi no vecuma vai iespējām."}
          </p>
        </div>

        <div className="animate-fade-in-up max-w-2xl mb-10" style={{ animationDelay: '0.45s' }}>
          <p className="text-sm sm:text-base text-vi-muted text-center leading-relaxed text-pretty">
            {c?.description}
          </p>
        </div>

        <div className="animate-fade-in-up flex flex-col sm:flex-row gap-4" style={{ animationDelay: '0.6s' }}>
          <a
            href="#programmas"
            className="px-9 py-4 rounded-full bg-gradient-to-r from-vi-pink to-vi-magenta text-white font-bold text-lg transition-all duration-300 hover:scale-105 vi-glow-pink"
          >
            {c?.ctaPrimary || "Uzzini vairāk"}
          </a>
          <a
            href="#kontakti"
            className="px-9 py-4 rounded-full border border-vi-cream/40 text-vi-cream hover:bg-vi-cream hover:text-vi-bg-deep font-bold text-lg transition-all duration-300 hover:scale-105"
          >
            {c?.ctaSecondary || "Sazinies ar mums"}
          </a>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 animate-bounce">
        <p className="text-vi-pink-light text-xs font-semibold tracking-[0.2em] uppercase">Ritini zemāk</p>
        <ChevronDown className="w-6 h-6 text-vi-pink" />
      </div>
    </section>
  );
}
