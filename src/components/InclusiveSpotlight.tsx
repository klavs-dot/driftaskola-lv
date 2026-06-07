'use client';

import Image from 'next/image';
import { useContent } from '@/components/ContentProvider';

export default function InclusiveSpotlight() {
  const { content } = useContent();
  const c = content?.inclusive;
  const heading = c?.heading || 'Drifts ir pieejams ikvienam';
  const subheading = c?.subheading || 'Iekļaušana un pieejamība ir mūsu pamatvērtības';
  const paragraphs: string[] = c?.paragraphs || [];

  return (
    <section className="relative vi-section overflow-hidden">
      <div className="grid lg:grid-cols-2 items-stretch">
        {/* Cinematic image */}
        <div className="relative min-h-[60vh] lg:min-h-[90vh] order-1 lg:order-2">
          <Image
            src="/images/inclusive.png"
            alt="Cilvēks ratiņkrēslā pie pielāgota drifta karta neona gaismā"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-vi-bg-deep via-transparent to-transparent lg:bg-gradient-to-r lg:from-vi-bg-deep lg:via-vi-bg-deep/20 lg:to-transparent" />
        </div>

        {/* Text */}
        <div className="relative order-2 lg:order-1 flex items-center px-6 sm:px-10 lg:px-16 py-16 lg:py-24">
          <div className="max-w-xl">
            <span className="text-xs font-bold text-vi-pink-light tracking-[0.3em] uppercase">Iekļaušana</span>
            <h2 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[0.95] tracking-tight text-balance vi-gradient-pink">
              {heading}
            </h2>
            <p className="mt-5 text-xl text-vi-cream font-light text-pretty">
              {subheading}
            </p>
            <div className="mt-6 space-y-4">
              {paragraphs.slice(0, 3).map((p, i) => (
                <p key={i} className="text-base md:text-lg text-vi-muted leading-relaxed text-pretty">
                  {p}
                </p>
              ))}
            </div>
            <a
              href="#kontakti"
              className="mt-8 inline-flex px-8 py-4 rounded-full bg-gradient-to-r from-vi-pink to-vi-magenta text-white font-bold transition-transform duration-300 hover:scale-105 vi-glow-pink"
            >
              Pievienojies mums
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
