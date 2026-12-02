"use client";

import Link from "next/link";
import { Info, Gauge, UsersRound, Handshake, Mail, ArrowRight, Flag, Heart } from "lucide-react";
import { useContent } from "@/components/ContentProvider";
import { localizedHref } from "@/i18n/config";

const ICONS = [Info, Gauge, UsersRound, Handshake, Mail, Heart];

const defaultCards = [
  {
    href: "/par-biedribu",
    title: "Par biedrību",
    desc: "Mūsu mērķi, vērtības un dibinātāja stāsts.",
  },
  {
    href: "/programmas",
    title: "Programmas",
    desc: "Treniņi ar kartingiem un automašīnu, drifta simulators un mehāniķu nodarbības.",
  },
  {
    href: "/biedri",
    title: "Komanda & Biedri",
    desc: "Biedrības sastāvs un kā kļūt par biedru.",
  },
  {
    href: "/musu-draugi",
    title: "Mūsu draugi",
    desc: "Sadarbības partneri un atbalstītāji.",
  },
  {
    href: "/kontakti",
    title: "Kontakti",
    desc: "Sazinies ar mums.",
  },
  {
    href: "/ziedot",
    title: "Ziedot",
    desc: "Atbalsti mūsu darbu ar ziedojumu un palīdzi veidot iekļaujošu vidi.",
  },
];

export default function HomeOverview() {
  const { content, locale } = useContent();
  const home = content?.ui?.home ?? {};
  const cards: { href: string; title: string; desc: string }[] =
    home.cards ?? defaultCards;

  return (
    <section className="relative py-16 md:py-24 lg:py-28 section-gradient overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 -left-24 w-80 h-80 bg-orange-500 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
        <div className="absolute bottom-10 -right-24 w-96 h-96 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Primary CTA — sign up for drift training (placed first, prominent) */}
        <Link
          href={localizedHref("/pieteikties-treninam", locale)}
          className="group relative z-10 mb-6 md:mb-8 flex flex-col sm:flex-row sm:items-center gap-5 rounded-2xl p-7 md:p-8 bg-gradient-to-r from-orange-500 to-orange-600 shadow-lg shadow-orange-500/20 transition-all duration-300 hover:shadow-orange-500/40 hover:-translate-y-1"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-white/15 text-white flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
            <Flag className="w-7 h-7" />
          </div>
          <div className="flex-grow">
            <h3 className="text-xl md:text-2xl font-bold text-white mb-1.5 leading-snug">
              {home.ctaTitle ?? "Pieteikties drifta treniņam"}
            </h3>
            <p className="text-base text-white/90 leading-relaxed">
              {home.ctaText ??
                "Kā dalībniekam (ar savu auto) vai kā līdzbraucējam — aizpildi pieteikumu un piesakies treniņam."}
            </p>
          </div>
          <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap flex-shrink-0 rounded-full bg-white px-6 py-3 font-bold text-orange-600 group-hover:bg-orange-50 transition-colors">
            {home.ctaButton ?? "Pieteikties"}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </span>
        </Link>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {cards.map((card, i) => {
            const Icon = ICONS[i] ?? Info;
            return (
              <Link
                key={card.href}
                href={localizedHref(card.href, locale)}
                className="group glass-card border border-white/10 rounded-2xl p-7 bg-gradient-to-br from-white/5 to-transparent transition-all duration-300 hover:border-orange-500/30 hover:-translate-y-1 flex flex-col"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-orange-500/20 to-cyan-400/10 text-orange-500 mb-5 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 leading-snug">{card.title}</h3>
                <p className="text-base text-gray-300 leading-relaxed flex-grow">{card.desc}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-orange-500 font-semibold group-hover:text-orange-400 transition-colors">
                  {home.cardCta ?? "Skatīt"}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
