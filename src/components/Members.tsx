'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { User, Users, HeartHandshake, UserPlus, ArrowRight } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import { localizedHref, format } from '@/i18n/config';

interface Member {
  name: string;
  role?: string;
  description?: string;
  photo?: string;
}

const defaults = {
  sectionTitle: 'Komanda & Biedri',
  intro:
    'Biedrību “Iespēju Sabiedrība” veido valdes loceklis, balstiesīgie biedri un atbalsta biedri. Biedrības darbība tiek organizēta saskaņā ar tās statūtos noteiktajiem mērķiem un uzdevumiem.',
  board: {
    title: 'Valdes loceklis',
    member: {
      name: 'Klāvs Ašmanis',
      role: 'Valdes loceklis',
      description:
        'Biedrības dibinātājs un idejas autors. Atbild par biedrības stratēģisko virzienu, projektu attīstību un sadarbību ar partneriem.',
      photo: '/biedri-klavs.jpg',
    } as Member,
  },
  voting: {
    title: 'Balstiesīgie biedri',
    members: [
      {
        name: 'Klāvs Ašmanis',
        role: 'Loma: Dibinātājs, projektu attīstība un autosporta virziens.',
        photo: '/biedri-klavs.jpg',
      },
      {
        name: 'Kristaps Andrejevs',
        role: 'Loma: Biedrības biedrs, projektu un aktivitāšu atbalsts.',
        photo: '/biedri-kristaps.jpg',
      },
      {
        name: 'Roberts Trumars',
        role: 'Loma: Biedrības biedrs, tehnisko un organizatorisko aktivitāšu atbalsts.',
        photo: '/biedri-roberts.jpg',
      },
      {
        name: 'Margarita Henzele',
        role: 'Loma: Biedrības biedre, administratīvo un organizatorisko procesu atbalsts.',
        photo: '/biedri-margarita.jpg',
      },
    ] as Member[],
  },
  supporters: {
    title: 'Atbalsta biedri',
    note: 'Atbalsta biedru saraksts tiks papildināts.',
  },
  countLabel: 'Kopā jau esam {count} biedri',
  ctaLabel: 'Kļūt par biedru',
  moreLabel: 'Iepazīt vairāk',
  thanksPaid:
    'Paldies! 🧡 Maksājums saņemts — tu esi apstiprināts un reģistrēts kā biedrs «Iespēju Sabiedrība» un jau redzams biedru sarakstā zemāk.',
};

function Avatar({
  src,
  name,
  size = 'md',
  highlight = false,
}: {
  src?: string;
  name: string;
  size?: 'lg' | 'md';
  highlight?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  // Catch images that already 404'd before React hydrated and attached onError.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const dim =
    size === 'lg'
      ? 'w-28 h-28 md:w-32 md:h-32 text-3xl md:text-4xl'
      : 'w-20 h-20 md:w-24 md:h-24 text-2xl';
  const ring = highlight ? 'ring-2 ring-orange-500/50' : 'ring-2 ring-white/15';
  const showImg = src && !failed;
  return (
    <div
      className={`${dim} ${ring} rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-orange-500/25 to-cyan-400/10 flex items-center justify-center`}
    >
      {showImg ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={src}
          alt={name}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="font-bold text-white/90 select-none">{initials}</span>
      )}
    </div>
  );
}

function GroupHeading({ Icon, title }: { Icon: typeof User; title: string }) {
  return (
    <div className="flex items-center justify-center gap-3 mb-8 md:mb-10">
      <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-orange-500/20 to-cyan-400/10 text-orange-500">
        <Icon className="w-6 h-6" />
      </span>
      <h3 className="text-2xl md:text-3xl font-bold text-white">{title}</h3>
    </div>
  );
}

function BoardCard({
  member,
  href,
  label,
}: {
  member: Member;
  href: string;
  label: string;
}) {
  return (
    <div className="relative glass-card rounded-2xl p-8 md:p-10 border border-orange-500/30 bg-gradient-to-br from-orange-500/10 via-white/5 to-cyan-400/5 orange-glow overflow-hidden">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 md:gap-8 text-center sm:text-left">
        <Avatar src={member.photo} name={member.name} size="lg" highlight />
        <div className="flex-1">
          <h4 className="text-2xl md:text-3xl font-bold text-white mb-1">{member.name}</h4>
          {member.role && (
            <p className="text-sm font-semibold text-orange-400 tracking-[0.15em] uppercase mb-4">
              {member.role}
            </p>
          )}
          {member.description && (
            <p className="text-base md:text-lg text-gray-300 leading-relaxed">
              {member.description}
            </p>
          )}
          {/*
            Hard navigation (plain <a>, not next/link) on purpose. /par-biedribu
            is force-dynamic, so a soft nav holds a ~3s transition with BOTH pages
            mounted and scroll locked — no client scroll can land reliably during
            that window. A hard load mounts one page at a stable layout; the
            ?to=founder query (instead of a #hash) keeps the browser at the top so
            About.tsx can own a clean smooth "slide" down to the founder bio.
          */}
          <a
            href={href}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#ff6b00] to-[#ff6b00]/80 hover:from-[#ff6b00]/90 hover:to-[#ff6b00]/70 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-[#ff6b00]/40 active:scale-95 group"
          >
            {label}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      </div>
    </div>
  );
}

function MemberCard({ member }: { member: Member }) {
  return (
    <div className="glass-card rounded-2xl p-6 border border-white/10 bg-gradient-to-br from-white/5 to-transparent flex items-center gap-5 transition-all duration-300 hover:border-white/20 hover:-translate-y-1">
      <Avatar src={member.photo} name={member.name} size="md" />
      <div className="min-w-0">
        <h4 className="text-lg font-bold text-white mb-1">{member.name}</h4>
        {member.role && (
          <p className="text-sm text-gray-400 leading-relaxed">{member.role}</p>
        )}
      </div>
    </div>
  );
}

export default function Members() {
  const { content, locale } = useContent();
  const c = content?.members;
  const data = {
    sectionTitle: c?.sectionTitle || defaults.sectionTitle,
    intro: c?.intro || defaults.intro,
    board: c?.board || defaults.board,
    voting: c?.voting || defaults.voting,
    supporters: c?.supporters || defaults.supporters,
    countLabel: c?.countLabel || defaults.countLabel,
    ctaLabel: c?.ctaLabel || defaults.ctaLabel,
    moreLabel: c?.moreLabel || defaults.moreLabel,
    thanksPaid: c?.thanksPaid || defaults.thanksPaid,
  };

  const boardMember: Member = data.board?.member || defaults.board.member;
  const votingMembers: Member[] = data.voting?.members || defaults.voting.members;
  // Links to the founder bio on the "Par biedrību" page. ?to=founder (not a
  // #hash) tells About.tsx to smooth-scroll to the long Klāvs Ašmanis story
  // after a fresh load, without the browser jumping there first. Locale-aware.
  const aboutHref = `${localizedHref('/par-biedribu', locale)}?to=founder`;
  // "Kļūt par biedru" is now its own page (no longer a pop-up modal).
  const joinHref = localizedHref('/klut-par-biedru', locale);

  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  // Show a thank-you banner when the visitor returns here from a membership
  // payment. EveryPay appends order_reference/payment_reference to the return
  // URL; we also pass ?status=return. The clean-up replaceState keeps a refresh
  // from re-showing it.
  const [justPaid, setJustPaid] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('status') === 'return' || sp.has('payment_reference') || sp.has('order_reference')) {
      setJustPaid(true);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  // Approved support members from the DB (names already censored server-side).
  const [supporterList, setSupporterList] = useState<{ name: string; type: string }[]>([]);
  useEffect(() => {
    let cancelled = false;
    fetch('/api/biedri/public')
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && Array.isArray(d.members)) setSupporterList(d.members);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Total members = balstiesīgie biedri (voting) + approved atbalsta biedri.
  const memberCount = votingMembers.length + supporterList.length;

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
      id="biedri"
      ref={sectionRef}
      className="relative py-16 md:py-24 lg:py-32 section-gradient overflow-hidden"
    >
      {/* Decorative background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 -left-24 w-80 h-80 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
        <div className="absolute bottom-20 -right-24 w-96 h-96 bg-orange-500 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
      </div>

      <div
        className={`relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 transform transition-all duration-700 ease-out ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        {/* Post-payment thank-you banner (membership return) */}
        {justPaid && (
          <div className="max-w-3xl mx-auto mb-10 glass-card border border-orange-500/40 rounded-2xl p-6 md:p-7 bg-gradient-to-br from-orange-500/15 to-cyan-400/5 text-center orange-glow">
            <p className="text-lg md:text-xl font-semibold text-white leading-relaxed">
              {data.thanksPaid}
            </p>
          </div>
        )}

        {/* Heading */}
        <div className="text-center mb-6">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 gradient-text inline-block">
            {data.sectionTitle}
          </h2>
          <div className="h-1 w-20 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full" />
        </div>

        {/* Member count — directly under the heading */}
        <p className="text-center text-lg md:text-xl font-semibold text-white mb-6">
          {format(data.countLabel, { count: memberCount })}
        </p>

        {/* CTA → dedicated "Kļūt par biedru" page */}
        <div className="text-center mb-8">
          <Link
            href={joinHref}
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#ff6b00] to-[#ff6b00]/80 hover:from-[#ff6b00]/90 hover:to-[#ff6b00]/70 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-[#ff6b00]/40 active:scale-95"
          >
            <UserPlus className="w-5 h-5" />
            {data.ctaLabel}
          </Link>
        </div>

        {/* Intro text */}
        <p className="text-center text-lg text-gray-300 max-w-3xl mx-auto leading-relaxed mb-16 md:mb-24">
          {data.intro}
        </p>

        {/* Valdes loceklis — highlighted */}
        <div className="mb-16 md:mb-24">
          <GroupHeading Icon={User} title={data.board?.title || defaults.board.title} />
          <div className="max-w-2xl mx-auto">
            <BoardCard member={boardMember} href={aboutHref} label={data.moreLabel} />
          </div>
        </div>

        {/* Balstiesīgie biedri */}
        <div className="mb-16 md:mb-24">
          <GroupHeading Icon={Users} title={data.voting?.title || defaults.voting.title} />
          <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {votingMembers.map((m, i) => (
              <MemberCard key={i} member={m} />
            ))}
          </div>
        </div>

        {/* Atbalsta biedri */}
        <div>
          <GroupHeading
            Icon={HeartHandshake}
            title={data.supporters?.title || defaults.supporters.title}
          />
          {supporterList.length > 0 ? (
            <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {supporterList.map((m, i) => (
                <div
                  key={i}
                  className="glass-card rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent px-4 py-3 text-center transition-all duration-300 hover:border-white/20"
                >
                  <span className="text-white font-medium break-words">{m.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="max-w-3xl mx-auto glass-card border border-white/10 rounded-2xl p-8 bg-gradient-to-br from-white/5 to-transparent text-center">
              {data.supporters?.text && (
                <p className="text-base md:text-lg text-gray-300 leading-relaxed">
                  {data.supporters.text}
                </p>
              )}
              {data.supporters?.note && (
                <p
                  className={`text-sm text-gray-400 italic ${
                    data.supporters?.text ? 'mt-6 border-t border-white/10 pt-6' : ''
                  }`}
                >
                  {data.supporters.note}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
