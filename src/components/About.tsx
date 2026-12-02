'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Users,
  Gauge,
  Gamepad2,
  Car,
  ShieldCheck,
  HeartHandshake,
  Accessibility,
  Wrench,
  Target,
  ImageIcon,
} from 'lucide-react';
import { useContent } from '@/components/ContentProvider';

interface Card {
  title: string;
  text: string;
}

interface Founder {
  label: string;
  name: string;
  imagePlaceholder: string;
  image?: string;
  paragraphs: string[];
}

const cardIcons = [
  Users,
  Gauge,
  Gamepad2,
  Car,
  ShieldCheck,
  HeartHandshake,
  Accessibility,
  Wrench,
  Target,
];

const defaultCards: Card[] = [
  {
    title: 'Drifts visām vecuma grupām',
    text: 'Mūsu galvenā prioritāte ir popularizēt driftu visām vecuma grupām, īpaši sākot ar bērniem un jauniešiem. Mēs vēlamies parādīt, ka drifts nav tikai autosporta disciplīna, bet arī veids, kā attīstīt koordināciju, reakciju, telpisko domāšanu, disciplīnu un izpratni par tehniku.',
  },
  {
    title: 'Sānslīdes pamati jau no bērnības',
    text: 'Sadarbībā ar “Wolftrike” un “Drift Arena” biedrība attīsta nodarbības ar īpašiem drifta kartingiem, lai bērni jau no pirmās klases vecuma drošā un kontrolētā vidē varētu apgūt sānslīdes pamatprincipus. Šādas nodarbības palīdz bērniem izprast kustību, līdzsvaru, trajektoriju, ātruma kontroli un atbildīgu rīcību pie stūres, vienlaikus attīstot koncentrēšanos, pašdisciplīnu un pārliecību par savām spējām.',
  },
  {
    title: 'Veselīga videospēļu un simulatoru izmantošana',
    text: 'Biedrības darbībā būtiska loma ir arī veselīgai un mērķtiecīgai videospēļu un simulatoru izmantošanai. Mēs ticam, ka bērni un jaunieši, izmantojot simulatorus, var iegūt praktiskas iemaņas, kas vēlāk palīdz izprast braukšanas pamatus, drošību, kustību un tehnikas darbību reālā vidē.',
  },
  {
    title: 'Droši drifta treniņi Kurzemē',
    text: 'Viens no būtiskiem biedrības mērķiem ir arī organizēt drifta treniņus Kurzemes reģionā ar automašīnām drošā, kontrolētā un slēgtā vidē, ievērojot visus Latvijas Automobiļu federācijas Drifta komisijas noteikumus. Līdz biedrības izveidei Kurzemes reģionā šādas iespējas bija ļoti ierobežotas vai praktiski nepieejamas, tāpēc biedrība vēlas radīt legālu un sakārtotu vidi, kur jaunieši un autosporta entuziasti var trenēties atbildīgi.',
  },
  {
    title: 'No ielām uz drošu vidi',
    text: 'Šāda pieeja palīdz novirzīt interesi par ātrumu, automašīnām un sānslīdi no ielām uz tam paredzētu vietu. Tā vietā, lai riskētu satiksmē, jauniešiem un interesentiem tiek dota iespēja mācīties drošībā, pieredzējušu cilvēku uzraudzībā un pēc skaidriem noteikumiem. Tas veicina atbildīgāku attieksmi pret braukšanu, samazina vēlmi izpausties uz koplietošanas ceļiem un palīdz veidot veselīgāku autosporta kultūru reģionā.',
  },
  {
    title: 'Iekļaujoša sabiedrība',
    text: 'Savās aktivitātēs mēs īpaši domājam arī par bērniem, jauniešiem un cilvēkiem ar invaliditāti, tai skaitā cilvēkiem ar kustību, redzes vai dzirdes traucējumiem. Sports, kustība un tehnika var būt ne tikai aizraujoša brīvā laika nodarbe, bet arī veids, kā attīstīt pašapziņu, drosmi, sadarbību un interesi par tehnisko domāšanu.',
  },
  {
    title: 'Pieejamība ikvienam',
    text: 'Biedrības darbības pamatā ir ideja par iekļaujošu sabiedrību, kur ikvienam ir iespēja piedalīties, izmēģināt jaunas aktivitātes un justies piederīgam. Mēs vēlamies veicināt tādu aktivitāšu, infrastruktūras un tehnikas pieejamību, kas dod iespēju sportā un aktīvā atpūtā iesaistīties arī tiem cilvēkiem, kuriem ikdienā šādas iespējas bieži ir ierobežotas.',
  },
  {
    title: 'Tehnika, kustība un veselīgs dzīvesveids',
    text: 'Īpašu uzmanību pievēršam motoru sporta un tehnisko aktivitāšu popularizēšanai drošā un kontrolētā vidē. Caur praktiskām nodarbībām, apmācībām, drifta simulatoriem, īpašiem drifta kartingiem, automašīnu treniņiem un citām pieredzes aktivitātēm mēs veicinām interesi par tehnikas un materiālu uzbūvi, kustību, drošību un veselīgu dzīvesveidu.',
  },
  {
    title: 'Mūsu mērķis',
    text: 'Mūsu mērķis ir radīt vidi, kur drifts, sports, tehnika un aktīva atpūta kļūst pieejama plašākai sabiedrībai neatkarīgi no vecuma, pieredzes vai fiziskajām iespējām.',
  },
];

const defaultFounder: Founder = {
  label: 'Dibinātājs un idejas autors',
  name: 'Klāvs Ašmanis',
  imagePlaceholder: 'Klāva Ašmaņa foto',
  image: '/about-klavs.jpg',
  paragraphs: [
    'Biedrības “Iespēju Sabiedrība” dibinātājs un idejas autors ir Klāvs Ašmanis.',
    'Klāvs ir Liepājas uzņēmējs, autosporta entuziasts un cilvēks, kurš ilgstoši ir strādājis pie idejas radīt vidi, kur drifts, kustība un tehnika ir pieejama ne tikai profesionāliem sportistiem, bet arī bērniem, jauniešiem un cilvēkiem, kuriem līdz šim šādas iespējas bijušas ierobežotas.',
    'Klāvs ir arī “Wolftrike” drifta kartingu ražotājs. Strādājot pie šī produkta attīstības, viņš ātri saprata, ka drifta kartingi var būt piemēroti ne tikai izklaidei un treniņiem, bet arī cilvēkiem ratiņkrēslos. Šodien “Drift Arena” pieredze ir attīstījusies tik tālu, ka cilvēki ratiņkrēslos var pilnvērtīgi piedalīties braucienos kopā ar pārējiem dalībniekiem, nejūtoties nodalīti vai ierobežoti.',
    'Klāva redzējums ir šo iespēju attīstīt vēl tālāk ar biedrības palīdzību, sākot no pirmajām sānslīdes nodarbībām bērniem un cilvēkiem ar dažādām spējām līdz pat reālai autosporta videi. Pasaulē jau ir piemēri, kur cilvēki ar ļoti smagiem fiziskiem ierobežojumiem, tai skaitā braucēji bez rokām, spēj piedalīties autosportā, ja tiek radīta piemērota tehnika, droša vide un pareiza atbalsta sistēma.',
    'Tieši tāpēc “Iespēju Sabiedrība” nav tikai biedrība par driftu vai motoru sportu. Tā ir iniciatīva par iespējām, drosmi un iekļaušanu. Par pārliecību, ka kustība, tehnika un adrenalīns var būt pieejams daudz plašākam cilvēku lokam, ja ir cilvēki, kuri gatavi pielāgot vidi, domāt plašāk un noticēt, ka “neiespējami” bieži vien nozīmē tikai to, ka risinājums vēl nav atrasts.',
    'Klāvs šajā ceļā nav viens. Kopā ar viņu ir sadarbības partneri, biedrība “Latvia Drift”, uzņēmumu “Wolftrike” un “Drift Arena” komandas, kā arī draugi un domubiedri, kuri tic, ka autosports var būt pieejams, drošs un iedvesmojošs daudz plašākai sabiedrības daļai.',
  ],
};

export default function About() {
  const { content } = useContent();
  const c = content?.parBiedribu;
  const cards: Card[] = c?.cards?.length ? c.cards : defaultCards;
  const founder: Founder = c?.founder || defaultFounder;

  const [visible, setVisible] = useState<Set<number>>(new Set());
  const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const founderRef = useRef<HTMLDivElement>(null);
  const [founderVisible, setFounderVisible] = useState(false);
  // True when the page was opened at #dibinatajs — skip the reveal transform so
  // scrollIntoView measures the block's final (un-transformed) position.
  const [hashJump, setHashJump] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = parseInt(entry.target.getAttribute('data-card') || '0');
            setVisible((prev) => new Set(prev).add(idx));
          }
        });
      },
      { threshold: 0.15 }
    );
    cardRefs.current.forEach((ref) => observer.observe(ref));
    return () => observer.disconnect();
  }, [cards.length]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setFounderVisible(true);
      },
      { threshold: 0.15 }
    );
    if (founderRef.current) observer.observe(founderRef.current);
    return () => observer.disconnect();
  }, []);

  // Arriving from the "Iepazīt vairāk" button (a hard nav to ?to=founder) or a
  // direct #dibinatajs link: smooth-scroll the founder bio below the fixed
  // navbar. The button uses a HARD navigation on purpose — this page is
  // force-dynamic, and a soft nav holds a multi-second transition with both
  // pages mounted and scroll locked, so nothing lands reliably. A hard load
  // mounts one page at a stable layout and (with ?to=founder, not a #hash) stays
  // at the top, letting us own one clean "slide".
  //
  // We must NOT scroll until the viewport is real and settled. The global
  // `scroll-behavior: smooth` animates programmatic scrolls, so re-issuing a
  // scrollTo restarts the animation (a verify loop cancels itself). And some
  // embedded/preview browsers first paint a 0×0 viewport — which forces the
  // mobile (1-column) layout, ~4× taller — then resize a few hundred ms later;
  // scrolling during that window targets a stale layout and can't move a
  // zero-height viewport. So: poll read-only until the viewport is non-zero AND
  // the founder's position has held steady for a few frames, then fire ONCE.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const wants =
      params.get('to') === 'founder' || window.location.hash === '#dibinatajs';
    if (!wants) return;

    let cancelled = false;
    let raf = 0;
    let tries = 0;
    let prevTop: number | null = null;
    let stable = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const NAV_OFFSET = 96; // matches scroll-mt-24 under the fixed h-16 navbar

    const scrollToFounder = (behavior: ScrollBehavior = 'smooth') => {
      const el = founderRef.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
      window.scrollTo({ top: Math.max(0, Math.round(top)), behavior });
    };

    const offTarget = () =>
      founderRef.current
        ? founderRef.current.getBoundingClientRect().top - NAV_OFFSET
        : 0;

    const slide = () => {
      scrollToFounder('smooth');
      // Two late, spaced corrections — well AFTER the smooth animation would
      // have finished, so they never interrupt it, and only if a layout shift
      // (fonts/images) left us off target. The second is an INSTANT last resort
      // so the founder is always shown even if a smooth scroll got lost during
      // a reflow.
      timers.push(
        setTimeout(() => {
          if (cancelled) return;
          if (Math.abs(offTarget()) > 4) scrollToFounder('smooth');
        }, 1000)
      );
      timers.push(
        setTimeout(() => {
          if (cancelled) return;
          if (Math.abs(offTarget()) > 4) scrollToFounder('instant');
        }, 1900)
      );
    };

    setFounderVisible(true);
    setHashJump(true); // drop the reveal transform so the measure is exact

    // Strip the ?to=founder / #dibinatajs marker so a refresh or shared URL
    // doesn't re-trigger the slide and the address bar stays clean.
    history.replaceState(null, '', window.location.pathname);

    const tick = () => {
      if (cancelled) return;
      const el = founderRef.current;
      const ready = window.innerWidth > 0 && window.innerHeight > 0 && !!el;
      if (ready) {
        const top = el!.getBoundingClientRect().top;
        if (prevTop !== null && Math.abs(top - prevTop) <= 2) stable++;
        else stable = 0;
        prevTop = top;
        if (stable >= 3) {
          slide();
          return;
        }
      }
      if (tries++ < 180) raf = requestAnimationFrame(tick); // ~3s @60fps
      else slide(); // fallback: go anyway
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <section
      id="par-biedribu"
      className="relative py-16 md:py-24 lg:py-32 section-gradient overflow-hidden"
    >
      {/* Decorative background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-24 -right-24 w-80 h-80 bg-orange-500 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
        <div className="absolute bottom-24 -left-24 w-96 h-96 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="text-center mb-14 md:mb-20">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 gradient-text inline-block">
            {c?.sectionTitle || 'Par biedrību'}
          </h2>
          <div className="h-1 w-20 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full mb-6" />
          <p className="text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed">
            {c?.intro ||
              'Biedrība “Iespēju Sabiedrība” ir izveidota ar mērķi attīstīt, atbalstīt un popularizēt aktīvu atpūtu, sportu un motoru sportu kā pieejamu, izglītojošu un iekļaujošu vidi dažādām sabiedrības grupām.'}
          </p>
        </div>

        {/* Thematic cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {cards.map((card, index) => {
            const Icon = cardIcons[index % cardIcons.length];
            const isVisible = visible.has(index);
            return (
              <div
                key={index}
                data-card={index}
                ref={(ref) => {
                  if (ref) cardRefs.current.set(index, ref);
                }}
                style={{ transitionDelay: `${(index % 3) * 80}ms` }}
                className={`group glass-card border border-white/10 rounded-2xl p-7 bg-gradient-to-br from-white/5 to-transparent transform transition-all duration-700 ease-out hover:border-orange-500/30 hover:-translate-y-1 ${
                  isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`}
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-orange-500/20 to-cyan-400/10 text-orange-500 mb-5 group-hover:scale-110 transition-transform duration-300">
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 leading-snug">
                  {card.title}
                </h3>
                <p className="text-base text-gray-300 leading-relaxed">{card.text}</p>
              </div>
            );
          })}
        </div>

        {/* Founder / profile block */}
        <div
          id="dibinatajs"
          ref={founderRef}
          className={`scroll-mt-24 mt-16 md:mt-24 rounded-3xl overflow-hidden glass-card border border-white/10 ${
            hashJump
              ? 'opacity-100'
              : `transform transition-all duration-700 ease-out ${
                  founderVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                }`
          }`}
        >
          <div className="grid md:grid-cols-2">
            {/* Image / placeholder */}
            <div className="relative min-h-[360px] md:min-h-full order-1 overflow-hidden">
              {founder.image ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={founder.image}
                    alt={founder.name || 'Klāvs Ašmanis'}
                    className="absolute inset-0 w-full h-full object-cover object-[center_20%]"
                  />
                  <div className="absolute inset-0 bg-[#050508]/15" />
                </>
              ) : (
                <>
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/25 via-[#0a0a0f] to-cyan-400/20" />
                  <div className="absolute inset-0 bg-[#050508]/40" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-gray-400">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/5 border border-white/10 text-orange-500">
                      <ImageIcon className="w-10 h-10" />
                    </div>
                    <span className="text-sm font-semibold uppercase tracking-[0.2em]">
                      {founder.imagePlaceholder || 'Klāva Ašmaņa foto'}
                    </span>
                  </div>
                </>
              )}
              {/* Bottom gradient + name overlay — desktop only (mobile shows them in the text panel below) */}
              <div className="hidden md:block absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050508] to-transparent" />
              <div className="hidden md:block absolute bottom-6 left-6 right-6">
                <p className="text-sm font-semibold text-cyan-400 tracking-[0.15em] uppercase">
                  {founder.label || 'Dibinātājs un idejas autors'}
                </p>
                <p className="text-2xl font-bold text-white mt-1">
                  {founder.name || 'Klāvs Ašmanis'}
                </p>
              </div>
            </div>

            {/* Text */}
            <div className="order-2 p-8 md:p-10 lg:p-12 bg-gradient-to-br from-white/5 to-transparent">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 mb-5">
                <span className="text-sm font-semibold text-orange-500">
                  {founder.label || 'Dibinātājs un idejas autors'}
                </span>
              </div>
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-6">
                {founder.name || 'Klāvs Ašmanis'}
              </h3>
              <div className="space-y-4">
                {(founder.paragraphs || []).map((p, i) => (
                  <p key={i} className="text-base text-gray-300 leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
