'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Car,
  Users,
  UserPlus,
  Plus,
  X,
  TriangleAlert,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Info,
  CircleCheckBig,
  MapPin,
  Navigation,
} from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import LegalConsent from '@/components/LegalConsent';
import PayMethodIcons from '@/components/PayMethodIcons';
import Honeypot from '@/components/Honeypot';
import { format, localizedHref } from '@/i18n/config';

interface TrainingDate {
  id: string;
  label: string;
  date?: string; // yyyy-mm-dd
  time?: string;
  location?: string;
  capacity?: number;
  past?: boolean; // finished training — shown greyed-out, not clickable
  full?: boolean; // all paid car places taken — companions can still sign up
}

interface TrainingConfig {
  heading: string;
  intro?: string;
  withCar: {
    title: string;
    subtitle?: string;
    memberPrice: number;
    nonMemberPrice: number;
    addVisitorPrice: number;
    memberNote?: string;
  };
  asVisitor: { title: string; subtitle?: string; price: number };
  rules: string[];
  consentRules: string;
  consentData: string;
  privacyUrl?: string;
}

const defaults: TrainingConfig = {
  heading: 'Pieteikties drifta treniņam',
  intro:
    'Izvēlies, vai piedalies ar savu automašīnu vai nāc kā līdzbraucējs. Aizpildi pieteikumu un apmaksā dalību.',
  withCar: {
    title: 'Drifta treniņš',
    subtitle: 'Automašīna + vadītājs',
    memberPrice: 50,
    nonMemberPrice: 70,
    addVisitorPrice: 5,
    memberNote:
      'Biedra statuss tiek pārbaudīts automātiski pēc vārda, uzvārda, e-pasta un telefona. Ja dati nesakritīs ar biedru reģistru, pieteikumu ar biedra cenu nevarēs iesniegt.',
  },
  asVisitor: { title: 'Līdzbraucējs', subtitle: 'Dalībnieka līdzbraucējs — ģimene, draugi, mehāniķis', price: 5 },
  rules: [],
  consentRules: 'Piekrītu noteikumiem.',
  consentData: 'Piekrītu datu apstrādei un tam, ka teritorijā var tikt filmēts un publicēts.',
  privacyUrl: '/privatuma-politika',
};

const inputClass =
  'w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#00d4ff] focus:ring-2 focus:ring-[#00d4ff]/20 transition-all duration-300';

// Flip to "true" (Vercel env NEXT_PUBLIC_SEB_ENABLED=true) once SEB online
// payment is live. Until then the button reads "Iesniegt pieteikumu" and the
// API saves the registration as `pending` without an online payment.
const SEB_ENABLED = process.env.NEXT_PUBLIC_SEB_ENABLED === 'true';

// Shared accessor for the localized training UI strings.
function useTraining() {
  const { content, locale } = useContent();
  const tr = content?.ui?.training ?? {};
  return { tr, locale };
}

// Live training dates from the DB (managed in the admin). `null` = loading.
// Expired trainings are filtered out server-side, so once a training ends the
// form automatically shows the "announced soon" notice instead.
function useTrainingDates(): TrainingDate[] | null {
  const [dates, setDates] = useState<TrainingDate[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch('/api/treninu-datumi')
      .then((r) => r.json())
      .then((j) => {
        if (!cancelled) setDates(Array.isArray(j?.dates) ? j.dates : []);
      })
      .catch(() => {
        if (!cancelled) setDates([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return dates;
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required = true,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-white text-sm font-semibold mb-2">
        {label}
        {required && <span className="text-[#ff6b00]"> *</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className={inputClass}
      />
    </div>
  );
}

const INTL_LOCALE: Record<string, string> = { lv: 'lv-LV', en: 'en-GB', lt: 'lt-LT', et: 'et-EE' };

// Month calendar date picker: upcoming training days are ORANGE and clickable,
// finished trainings stay visible but greyed-out (not clickable).
function DateSelector({
  dates,
  value,
  onChange,
}: {
  dates: TrainingDate[] | null;
  value: string;
  onChange: (id: string) => void;
}) {
  const { tr, locale } = useTraining();
  const intl = INTL_LOCALE[locale] || 'lv-LV';

  const upcoming = (dates || []).filter((d) => !d.past && d.date);
  // Open the calendar on the month of the next upcoming training.
  const initialMonth = () => {
    const src = upcoming[0]?.date;
    const d = src ? new Date(src + 'T12:00:00') : new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  };
  const [month, setMonth] = useState<{ y: number; m: number } | null>(null);

  // Still loading from /api/treninu-datumi — show a quiet placeholder so the
  // "announced soon" message never flashes before the real dates arrive.
  if (dates === null) {
    return (
      <div className="h-40 rounded-lg border border-white/10 bg-white/5 flex items-center justify-center text-gray-300">
        <span>{tr.calLoading ?? 'Ielādē kalendāru'}</span>
        <span className="inline-flex w-6" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span key={i} className="animate-bounce font-bold" style={{ animationDelay: `${i * 160}ms` }}>
              .
            </span>
          ))}
        </span>
      </div>
    );
  }

  const { y, m } = month ?? initialMonth();
  const byDay = new Map<string, TrainingDate[]>();
  for (const d of dates) {
    if (!d.date) continue;
    const list = byDay.get(d.date) || [];
    list.push(d);
    byDay.set(d.date, list);
  }

  const first = new Date(y, m, 1);
  const lead = (first.getDay() + 6) % 7; // Monday-first offset
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const todayStr = (() => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  })();
  const monthTitle = new Intl.DateTimeFormat(intl, { month: 'long', year: 'numeric' }).format(first);
  // Monday-first weekday initials — compact so all 7 fit on narrow phones.
  const weekdays =
    locale === 'lv'
      ? ['P', 'O', 'T', 'C', 'P', 'Se', 'Sv']
      : Array.from({ length: 7 }, (_, i) =>
          new Intl.DateTimeFormat(intl, { weekday: 'narrow' }).format(new Date(2024, 0, 1 + i))
        );

  const selected = dates.find((d) => d.id === value) || null;
  const nav = (delta: number) => setMonth({ y: y + Math.floor((m + delta) / 12), m: ((m + delta) % 12 + 12) % 12 });

  return (
    <div>
      <p className="text-white text-sm font-semibold mb-2">
        {tr.dateLegend ?? 'Treniņa datums'} <span className="text-[#ff6b00]">*</span>
      </p>

      {upcoming.length === 0 && (
        <div className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-gray-300 text-sm mb-3">
          <Info className="w-5 h-5 text-[#00d4ff] flex-shrink-0 mt-0.5" />
          {tr.datesSoon ?? 'Nākošais treniņš tiks izziņots drīzumā.'}
        </div>
      )}

      <div className="rounded-xl border border-white/10 bg-white/5 p-4">
        {/* Month navigation */}
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => nav(-1)}
            aria-label="‹"
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-white font-semibold capitalize">{monthTitle}</span>
          <button
            type="button"
            onClick={() => nav(1)}
            aria-label="›"
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Weekday header */}
        <div className="grid grid-cols-7 mb-1">
          {weekdays.map((w, i) => (
            <div key={i} className="text-center text-[11px] uppercase tracking-wide text-white py-1">
              {w.replace('.', '')}
            </div>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: lead }).map((_, i) => (
            <div key={'b' + i} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const evs = byDay.get(ds) || [];
            const up = evs.find((e) => !e.past);
            const hasPast = evs.length > 0 && !up;
            const isSelected = Boolean(up && evs.some((e) => e.id === value));
            const base =
              'min-h-[52px] sm:min-h-[68px] flex flex-col items-center justify-center rounded-lg text-sm transition-all duration-200 px-0.5';
            if (up) {
              return (
                <button
                  key={ds}
                  type="button"
                  onClick={() => onChange(up.id)}
                  className={`${base} gap-0.5 font-bold cursor-pointer ${
                    isSelected
                      ? 'bg-[#ff6b00] text-white shadow-lg shadow-[#ff6b00]/40 scale-105'
                      : 'bg-[#ff6b00]/20 text-[#ff6b00] border border-[#ff6b00]/60 hover:bg-[#ff6b00]/35 hover:scale-105'
                  }`}
                >
                  <span className="text-[7px] sm:text-[9px] font-bold uppercase tracking-tight leading-[8px] sm:leading-[10px] text-center">
                    {tr.calEventName ?? 'Drifta treniņš'}
                  </span>
                  <span className="text-sm sm:text-lg font-bold leading-none">{day}</span>
                  {up.time && (
                    <span className="text-[7px] sm:text-[9px] font-semibold leading-none whitespace-nowrap">
                      {up.time}
                    </span>
                  )}
                </button>
              );
            }
            if (hasPast) {
              return (
                <div
                  key={ds}
                  aria-disabled="true"
                  title={tr.calPast ?? 'Notika treniņš'}
                  className={`${base} bg-white/10 border border-white/15 text-white/35 line-through cursor-not-allowed select-none`}
                >
                  {day}
                </div>
              );
            }
            return (
              <div
                key={ds}
                className={`${base} ${
                  ds === todayStr
                    ? 'border border-[#00d4ff]/40 text-[#00d4ff]'
                    : ds < todayStr
                      ? 'text-gray-500'
                      : 'text-white'
                }`}
              >
                {day}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 mt-3 pt-3 border-t border-white/10 text-xs text-gray-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#ff6b00]/30 border border-[#ff6b00]/70 inline-block" />
            {tr.calUpcoming ?? 'Treniņa diena — klikšķini, lai izvēlētos'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-white/10 border border-white/20 inline-block" />
            {tr.calPast ?? 'Notika treniņš'}
          </span>
        </div>
      </div>

      {/* Selected training details */}
      {selected && (
        <div className="mt-3 rounded-lg border border-[#ff6b00] bg-[#ff6b00]/10 px-4 py-3 text-sm">
          <span className="text-white font-semibold">{selected.label}</span>
          {selected.time && <span className="text-gray-300"> · {selected.time}</span>}
          {selected.location && <span className="block text-gray-400">{selected.location}</span>}
        </div>
      )}
    </div>
  );
}

/** "12:00–18:00" → minutes-of-day range, or null when unparsable. */
function parseTimeRange(time?: string): { start: number; end: number } | null {
  if (!time) return null;
  const m = /^(\d{1,2}):(\d{2})\s*[–\-—]\s*(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!m) return null;
  const start = +m[1] * 60 + +m[2];
  const end = +m[3] * 60 + +m[4];
  return end > start ? { start, end } : null;
}

const fmtHM = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

// Auto-generated day programme: arrival/preparation runs from 30 min BEFORE
// the stated start until 20 min after it (12:00 start → 11:30–12:20), then
// 40-min driving blocks alternate with 20-min pauses until the end time.
function ProgramTimeline({ time }: { time?: string }) {
  const { tr } = useTraining();
  const range = parseTimeRange(time);
  if (!range) return null;

  const segs: { from: number; to: number; drive: boolean; first: boolean }[] = [];
  segs.push({ from: range.start - 30, to: Math.min(range.start + 20, range.end), drive: false, first: true });
  let t = range.start + 20;
  let drive = true;
  while (t < range.end) {
    const to = Math.min(t + (drive ? 40 : 20), range.end);
    segs.push({ from: t, to, drive, first: false });
    t = to;
    drive = !drive;
  }

  return (
    <div>
      <h4 className="text-white font-semibold mb-3">{tr.programTitle ?? 'Dienas programma'}</h4>
      <ol className="space-y-1.5">
        {segs.map((s, i) => (
          <li
            key={i}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
              s.drive
                ? 'bg-[#ff6b00]/10 border border-[#ff6b00]/30'
                : 'bg-white/5 border border-white/10'
            }`}
          >
            <span className={`font-mono text-xs flex-shrink-0 ${s.drive ? 'text-[#ff6b00]' : 'text-gray-400'}`}>
              {fmtHM(s.from)}–{fmtHM(s.to)}
            </span>
            <span className={s.drive ? 'text-white font-semibold' : 'text-gray-300'}>
              {s.drive
                ? (tr.programDrive ?? 'Braucieni')
                : s.first
                  ? (tr.programArrival ?? 'Ierašanās un sagatavošanās')
                  : (tr.programPause ?? 'Pauze')}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function VisitorList({
  names,
  setNames,
  pricePer,
  startIndex = 0,
}: {
  names: string[];
  setNames: (n: string[]) => void;
  pricePer: number;
  /** Offset for the visible numbering (e.g. 1 when the signer is companion #1). */
  startIndex?: number;
}) {
  const { tr } = useTraining();
  return (
    <div className="space-y-3">
      {names.map((name, i) => (
        <div key={i} className="flex items-end gap-2">
          <div className="flex-1">
            <label className="block text-white text-sm font-semibold mb-2">
              {format(tr.visitorField ?? 'Līdzbraucējs {n} — vārds, uzvārds', { n: i + 1 + startIndex })}{' '}
              <span className="text-[#ff6b00]">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                const next = [...names];
                next[i] = e.target.value;
                setNames(next);
              }}
              required
              className={inputClass}
            />
          </div>
          <button
            type="button"
            onClick={() => setNames(names.filter((_, idx) => idx !== i))}
            aria-label={tr.removeVisitor ?? 'Noņemt līdzbraucēju'}
            className="mb-1 inline-flex items-center justify-center w-11 h-11 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setNames([...names, ''])}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-white/20 text-white text-sm font-medium hover:border-[#00d4ff]/60 hover:bg-white/5 transition-all"
      >
        <Plus className="w-4 h-4" />
        {tr.addVisitor ?? 'Pievienot līdzbraucēju'} ({pricePer} €)
      </button>
    </div>
  );
}

function RulesAndConsent({
  ts,
  agreeRules,
  setAgreeRules,
  agreeData,
  setAgreeData,
  agreeLegal,
  setAgreeLegal,
}: {
  ts: TrainingConfig;
  agreeRules: boolean;
  setAgreeRules: (v: boolean) => void;
  agreeData: boolean;
  setAgreeData: (v: boolean) => void;
  agreeLegal: boolean;
  setAgreeLegal: (v: boolean) => void;
}) {
  const { tr, locale } = useTraining();
  return (
    <div className="space-y-5">
      {ts.rules?.length > 0 && (
        <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-5">
          <div className="flex items-center gap-2 mb-3">
            <TriangleAlert className="w-5 h-5 text-[#ff6b00]" />
            <h4 className="text-white font-semibold">{tr.rulesTitle ?? 'Svarīgi noteikumi'}</h4>
          </div>
          <ul className="space-y-2">
            {ts.rules.map((r, i) => (
              <li key={i} className="flex gap-2 text-sm text-gray-300 leading-relaxed">
                <span className="text-[#ff6b00] flex-shrink-0">•</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={agreeRules}
          onChange={(e) => setAgreeRules(e.target.checked)}
          required
          className="accent-[#ff6b00] w-5 h-5 mt-0.5 flex-shrink-0"
        />
        <span className="text-gray-300 text-sm leading-relaxed">{ts.consentRules}</span>
      </label>

      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={agreeData}
          onChange={(e) => setAgreeData(e.target.checked)}
          required
          className="accent-[#ff6b00] w-5 h-5 mt-0.5 flex-shrink-0"
        />
        <span className="text-gray-300 text-sm leading-relaxed">
          {ts.consentData}
          {ts.privacyUrl && (
            <>
              {' '}
              <Link
                href={localizedHref(ts.privacyUrl, locale)}
                className="text-[#00d4ff] hover:underline"
                target="_blank"
              >
                {tr.privacyLinkText ?? 'Privātuma politika'}
              </Link>
            </>
          )}
        </span>
      </label>

      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={agreeLegal}
          onChange={(e) => setAgreeLegal(e.target.checked)}
          required
          className="accent-[#ff6b00] w-5 h-5 mt-0.5 flex-shrink-0"
        />
        <span className="text-gray-300 text-sm leading-relaxed">
          <LegalConsent />
        </span>
      </label>
    </div>
  );
}

function PayButton({
  total,
  submitting,
  payEnabled,
  disabled = false,
}: {
  total: number;
  submitting: boolean;
  payEnabled: boolean;
  /** No upcoming training date chosen/available — signing up is not possible. */
  disabled?: boolean;
}) {
  const { tr } = useTraining();
  const label = payEnabled
    ? format(tr.submitPay ?? 'Apmaksāt — {total} €', { total })
    : format(tr.submitDefault ?? 'Iesniegt pieteikumu — {total} €', { total });
  return (
    <div className="space-y-3">
      <button
        type="submit"
        disabled={submitting || disabled}
        className="w-full py-4 bg-gradient-to-r from-[#ff6b00] to-[#ff6b00]/80 hover:from-[#ff6b00]/90 hover:to-[#ff6b00]/70 text-white font-semibold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-[#ff6b00]/40 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
      >
        {submitting ? (
          (tr.submitting ?? 'Nosūta…')
        ) : (
          <span className="flex flex-col items-center gap-2">
            <span>{label}</span>
            {payEnabled && <PayMethodIcons />}
          </span>
        )}
      </button>
      <p className="flex items-center justify-center gap-2 text-xs text-gray-500 text-center">
        <Info className="w-3.5 h-3.5 flex-shrink-0" />
        {payEnabled
          ? (tr.payNotePay ??
            'Drošu apmaksu nodrošina SEB. Pēc apmaksas saņemsi apstiprinājumu.')
          : (tr.payNoteDefault ??
            'Pēc pieteikuma sazināsimies par apmaksu. Tiešsaistes apmaksa (SEB) būs pieejama drīzumā.')}
      </p>
    </div>
  );
}

function ErrorNotice({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
      <TriangleAlert className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
      <span className="leading-relaxed">{message}</span>
    </div>
  );
}

// Client-side ticket QR. The `qrcode` lib is dynamically imported so it lands
// in its own chunk (loaded only after a successful submit), not the page bundle.
function TicketQR({ url }: { url: string }) {
  const { tr } = useTraining();
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    import('qrcode')
      .then((QR) =>
        QR.toDataURL(url, {
          width: 240,
          margin: 1,
          color: { dark: '#0a0a0f', light: '#ffffff' },
        })
      )
      .then((d) => {
        if (!cancelled) setDataUrl(d);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [url]);
  if (!dataUrl) {
    return <div className="h-[200px] w-[200px] animate-pulse rounded-lg bg-gray-200" />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={dataUrl}
      alt={tr.ticketQrAlt ?? 'Biļetes QR kods'}
      width={200}
      height={200}
      className="block rounded-lg"
    />
  );
}

function SubmittedNotice({ total, ticketUrl }: { total: number; ticketUrl?: string | null }) {
  const { tr } = useTraining();
  return (
    <div className="rounded-xl border border-[#00d4ff]/30 bg-[#00d4ff]/5 p-6 text-center">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#00d4ff]/15 text-[#00d4ff] mb-4">
        <CircleCheckBig className="w-7 h-7" />
      </div>
      <p className="text-white font-semibold mb-1">
        {format(tr.submittedTitle ?? 'Pieteikums saņemts! (summa: {total} €)', { total })}
      </p>
      <p className="text-gray-300 text-sm leading-relaxed">
        {tr.submittedText ??
          'Paldies! Esam saņēmuši tavu pieteikumu. Mēs ar tevi sazināsimies par apmaksu un dalības apstiprināšanu. Tiešsaistes apmaksa caur SEB tiks aktivizēta drīzumā.'}
      </p>

      {ticketUrl && (
        <div className="mt-6 border-t border-white/10 pt-6">
          <p className="text-white font-semibold mb-1">{tr.ticketTitle ?? 'Tava biļete'}</p>
          <p className="text-gray-400 text-xs leading-relaxed mb-4">
            {tr.ticketHint ?? 'Saglabā šo QR kodu — to uzrādīsi pasākumā ieejā.'}
          </p>
          <div className="inline-block rounded-2xl bg-white p-3">
            <TicketQR url={ticketUrl} />
          </div>
          <div className="mt-4 flex flex-col items-center gap-3">
            <a
              href={ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-[#00d4ff]/40 px-4 py-2 text-sm font-medium text-[#00d4ff] transition-colors hover:bg-[#00d4ff]/10"
            >
              {tr.openTicket ?? 'Atvērt biļeti'}
            </a>
            <p className="flex items-center justify-center gap-2 text-xs text-[#ff6b00]">
              <Info className="w-3.5 h-3.5 flex-shrink-0" />
              {tr.ticketValidNote ?? 'Biļete kļūs derīga pēc apmaksas.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function CarForm({ ts, dateId }: { ts: TrainingConfig; dateId: string }) {
  const { tr, locale } = useTraining();
  const [isMember, setIsMember] = useState(false);
  const [driverName, setDriverName] = useState('');
  const [carModel, setCarModel] = useState('');
  const [email, setEmail] = useState('');
  const [emailConfirm, setEmailConfirm] = useState('');
  const [phone, setPhone] = useState('');
  const [visitors, setVisitors] = useState<string[]>([]);
  const [agreeRules, setAgreeRules] = useState(false);
  const [agreeData, setAgreeData] = useState(false);
  const [agreeLegal, setAgreeLegal] = useState(false);
  const [hp, setHp] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketUrl, setTicketUrl] = useState<string | null>(null);

  const base = isMember ? ts.withCar.memberPrice : ts.withCar.nonMemberPrice;
  const total = base + visitors.length * ts.withCar.addVisitorPrice;
  const errFallback = tr.error ?? 'Neizdevās nosūtīt pieteikumu. Mēģini vēlreiz.';

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        if (email.trim().toLowerCase() !== emailConfirm.trim().toLowerCase()) {
          setError(tr.emailMismatch ?? 'E-pasta adreses nesakrīt. Pārbaudi abus laukus.');
          return;
        }
        setSubmitting(true);
        try {
          const res = await fetch('/api/treninu-pieteikums', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'car',
              locale,
              driverName,
              carModel,
              email,
              phone,
              isMember,
              dateId,
              visitors,
              agreeRules,
              agreeData,
              agreeLegal,
              hp,
            }),
          });
          const data = await res.json();
          if (!res.ok || !data.ok) {
            throw new Error(data.error || errFallback);
          }
          // When online payment is live the API returns a hosted checkout URL — go pay.
          if (data.checkoutUrl) {
            window.location.href = data.checkoutUrl;
            return;
          }
          setTicketUrl(data.ticketUrl ?? null);
          setSubmitted(true);
        } catch (err) {
          setError(err instanceof Error ? err.message : errFallback);
        } finally {
          setSubmitting(false);
        }
      }}
      className="space-y-7"
    >
      <Honeypot value={hp} onChange={setHp} />
      {/* Header card */}
      <div className="rounded-xl border border-white/10 bg-gradient-to-br from-orange-500/10 to-transparent p-5">
        <h3 className="text-xl font-bold text-white">{ts.withCar.title}</h3>
        {ts.withCar.subtitle && <p className="text-gray-400 text-sm">{ts.withCar.subtitle}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
            <span className="text-gray-400">{tr.memberTag ?? 'Biedram:'}&nbsp;</span>
            <span className="text-white font-semibold">{ts.withCar.memberPrice} €</span>
          </span>
          <Link
            href={localizedHref('/klut-par-biedru', locale)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#00d4ff]/40 text-[#00d4ff] px-3 py-2 text-sm font-medium hover:bg-[#00d4ff]/10 transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            {tr.becomeMember ?? 'Kļūt par biedru'}
          </Link>
          <span className="inline-flex items-center rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
            <span className="text-gray-400">{tr.nonMemberTag ?? 'Citiem:'}&nbsp;</span>
            <span className="text-white font-semibold">{ts.withCar.nonMemberPrice} €</span>
          </span>
        </div>
      </div>

      {/* Member toggle */}
          <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isMember}
                onChange={(e) => setIsMember(e.target.checked)}
                className="accent-[#ff6b00] w-5 h-5 flex-shrink-0"
              />
              <span className="text-white text-sm font-medium">
                {format(tr.memberToggle ?? 'Esmu biedrs (cena {member} € vietā {nonMember} €)', {
                  member: ts.withCar.memberPrice,
                  nonMember: ts.withCar.nonMemberPrice,
                })}
                {ts.withCar.memberNote && <span className="text-[#ff6b00]"> *</span>}
              </span>
            </label>
            {ts.withCar.memberNote && (
              <p className="mt-2 pl-8 text-xs text-gray-400 leading-relaxed">
                <span className="text-[#ff6b00]">*</span> {ts.withCar.memberNote}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={tr.driverName ?? 'Vārds, uzvārds'} value={driverName} onChange={setDriverName} />
            <Field label={tr.carModel ?? 'Auto marka un modelis'} value={carModel} onChange={setCarModel} />
            <Field label={tr.email ?? 'E-pasts'} value={email} onChange={setEmail} type="email" />
            <Field
              label={tr.emailConfirm ?? 'Apstiprini e-pastu'}
              value={emailConfirm}
              onChange={setEmailConfirm}
              type="email"
            />
            <Field label={tr.phone ?? 'Telefons'} value={phone} onChange={setPhone} type="tel" />
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">
              {tr.visitorsHeadingCar ?? 'Līdzbraucēji (kopā ar Tevi)'}
            </h4>
            <VisitorList names={visitors} setNames={setVisitors} pricePer={ts.withCar.addVisitorPrice} />
          </div>

          <RulesAndConsent
            ts={ts}
            agreeRules={agreeRules}
            setAgreeRules={setAgreeRules}
            agreeData={agreeData}
            setAgreeData={setAgreeData}
            agreeLegal={agreeLegal}
            setAgreeLegal={setAgreeLegal}
          />

          {/* Total */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-5 py-4">
            <span className="text-gray-300">{tr.total ?? 'Kopā'}</span>
            <span className="text-2xl font-bold text-white">{total} €</span>
          </div>

          {error && <ErrorNotice message={error} />}
          {submitted ? (
            <SubmittedNotice total={total} ticketUrl={ticketUrl} />
          ) : (
            <PayButton total={total} submitting={submitting} payEnabled={SEB_ENABLED} disabled={!dateId} />
          )}
    </form>
  );
}

function VisitorForm({ ts, dateId }: { ts: TrainingConfig; dateId: string }) {
  const { tr, locale } = useTraining();
  const [ownName, setOwnName] = useState('');
  const [companionOf, setCompanionOf] = useState('');
  const [email, setEmail] = useState('');
  const [emailConfirm, setEmailConfirm] = useState('');
  const [phone, setPhone] = useState('');
  // Extra companions beyond the signer (who is companion #1 via ownName).
  const [extra, setExtra] = useState<string[]>([]);
  const [agreeRules, setAgreeRules] = useState(false);
  const [agreeData, setAgreeData] = useState(false);
  const [agreeLegal, setAgreeLegal] = useState(false);
  const [hp, setHp] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketUrl, setTicketUrl] = useState<string | null>(null);

  const total = (1 + extra.length) * ts.asVisitor.price;
  const errFallback = tr.error ?? 'Neizdevās nosūtīt pieteikumu. Mēģini vēlreiz.';

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        if (email.trim().toLowerCase() !== emailConfirm.trim().toLowerCase()) {
          setError(tr.emailMismatch ?? 'E-pasta adreses nesakrīt. Pārbaudi abus laukus.');
          return;
        }
        setSubmitting(true);
        try {
          const res = await fetch('/api/treninu-pieteikums', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'visitor',
              locale,
              companionOf,
              email,
              phone,
              dateId,
              visitors: [ownName, ...extra],
              agreeRules,
              agreeData,
              agreeLegal,
              hp,
            }),
          });
          const data = await res.json();
          if (!res.ok || !data.ok) {
            throw new Error(data.error || errFallback);
          }
          // When online payment is live the API returns a hosted checkout URL — go pay.
          if (data.checkoutUrl) {
            window.location.href = data.checkoutUrl;
            return;
          }
          setTicketUrl(data.ticketUrl ?? null);
          setSubmitted(true);
        } catch (err) {
          setError(err instanceof Error ? err.message : errFallback);
        } finally {
          setSubmitting(false);
        }
      }}
      className="space-y-7"
    >
      <Honeypot value={hp} onChange={setHp} />
      {/* Header card */}
      <div className="rounded-xl border border-white/10 bg-gradient-to-br from-cyan-400/10 to-transparent p-5">
        <h3 className="text-xl font-bold text-white">{ts.asVisitor.title}</h3>
        {ts.asVisitor.subtitle && <p className="text-gray-400 text-sm">{ts.asVisitor.subtitle}</p>}
        <div className="mt-4">
          <span className="inline-flex items-center rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm">
            <span className="text-gray-400">{tr.priceLabel ?? 'Cena:'}&nbsp;</span>
            <span className="text-white font-semibold">
              {ts.asVisitor.price} € {tr.perPerson ?? '/ personai'}
            </span>
          </span>
        </div>
      </div>

      {/* Your own name first, then the participant you are accompanying
              (free text — deliberately NOT verified against anything). */}
          <Field
            label={tr.yourName ?? 'Tavs vārds, uzvārds'}
            value={ownName}
            onChange={setOwnName}
            placeholder="Vārds Uzvārds"
          />
          <Field
            label={tr.companionOfLabel ?? 'Dalībnieka vārds, uzvārds, kam esi līdzbraucējs'}
            value={companionOf}
            onChange={setCompanionOf}
            placeholder="Vārds Uzvārds"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={tr.email ?? 'E-pasts'} value={email} onChange={setEmail} type="email" />
            <Field
              label={tr.emailConfirm ?? 'Apstiprini e-pastu'}
              value={emailConfirm}
              onChange={setEmailConfirm}
              type="email"
            />
            <Field label={tr.phone ?? 'Telefons'} value={phone} onChange={setPhone} type="tel" />
          </div>

          <div>
            <h4 className="text-white font-semibold mb-3">
              {tr.moreCompanions ?? 'Vēl līdzbraucēji (ja piesakies arī par citiem)'}
            </h4>
            <VisitorList names={extra} setNames={setExtra} pricePer={ts.asVisitor.price} startIndex={1} />
          </div>

          <RulesAndConsent
            ts={ts}
            agreeRules={agreeRules}
            setAgreeRules={setAgreeRules}
            agreeData={agreeData}
            setAgreeData={setAgreeData}
            agreeLegal={agreeLegal}
            setAgreeLegal={setAgreeLegal}
          />

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-5 py-4">
            <span className="text-gray-300">{tr.total ?? 'Kopā'}</span>
            <span className="text-2xl font-bold text-white">{total} €</span>
          </div>

          {error && <ErrorNotice message={error} />}
          {submitted ? (
            <SubmittedNotice total={total} ticketUrl={ticketUrl} />
          ) : (
            <PayButton total={total} submitting={submitting} payEnabled={SEB_ENABLED} disabled={!dateId} />
          )}
    </form>
  );
}

// Shown when the visitor comes back from the SEB checkout. EveryPay redirects
// here whatever the outcome; the webhook e-mails the receipt + ticket once the
// payment is confirmed, so the notice must not claim success on its own.
function PaymentReturnNotice() {
  const { tr } = useTraining();
  return (
    <div
      role="status"
      className="glass-card rounded-2xl border border-[#00d4ff]/30 bg-[#00d4ff]/5 p-5 md:p-6 mb-6"
    >
      <div className="flex items-start gap-3">
        <CircleCheckBig className="w-6 h-6 text-[#00d4ff] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-white font-semibold mb-1">
            {tr.paymentReturnTitle ?? 'Paldies! Pārbaudām tavu maksājumu.'}
          </p>
          <p className="text-gray-300 text-sm leading-relaxed">
            {tr.paymentReturnText ??
              'Ja apmaksa izdevās, kvīti un biļeti ar QR kodu dažu minūšu laikā nosūtīsim uz pieteikumā norādīto e-pastu — atkārtoti pieteikties nav nepieciešams.'}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function TrainingSignup() {
  const { content } = useContent();
  const tr = content?.ui?.training ?? {};
  const ts: TrainingConfig = { ...defaults, ...(content?.trainingSignup as Partial<TrainingConfig>) };
  const dates = useTrainingDates();
  const [mode, setMode] = useState<'car' | 'visitor' | null>(null);
  const [dateId, setDateId] = useState('');

  const hasUpcoming = (dates || []).some((d) => !d.past);
  const selected = (dates || []).find((d) => d.id === dateId) || null;
  const carFull = Boolean(selected?.full);

  // Back from the SEB checkout (?status=return; EveryPay also appends
  // payment_reference / order_reference). Clear the query so a refresh does
  // not show the notice again.
  const [returnedFromPayment, setReturnedFromPayment] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('status') === 'return' || sp.has('payment_reference') || sp.has('order_reference')) {
      setReturnedFromPayment(true);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  // Step-by-step: each step replaces the previous view ("new window" feel) —
  // scroll back to the top of the flow on every transition.
  const boxRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    boxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [dateId, mode]);

  return (
    <section className="relative pt-6 md:pt-10 pb-16 md:pb-24 lg:pb-32 section-gradient overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-24 -right-24 w-80 h-80 bg-orange-500 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
        <div className="absolute bottom-24 -left-24 w-96 h-96 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
      </div>

      <div ref={boxRef} className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl scroll-mt-32">
        {returnedFromPayment && <PaymentReturnNotice />}

        {/* STEP 1 — calendar (only view until a day is picked) */}
        {!dateId && (
          <>
            {/* Venue + navigation shortcuts */}
            <div className="glass-card rounded-2xl border border-white/10 bg-[#0a0a0f]/60 p-4 md:p-5 mb-6 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <div className="flex items-center gap-2.5 flex-grow">
                <MapPin className="w-5 h-5 text-[#ff6b00] flex-shrink-0" />
                <span className="text-white text-sm font-semibold leading-snug">
                  {tr.venueAddress ?? '«Ķīvītes», Grobiņas pagasts, Dienvidkurzemes novads'}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Liepājas RAS, Ķīvītes, Grobiņas pagasts')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 bg-white/5 text-white text-sm font-medium hover:border-[#ff6b00]/60 hover:bg-white/10 transition-all"
                >
                  <Navigation className="w-4 h-4 text-[#ff6b00]" />
                  Google Maps
                </a>
                <a
                  href={`https://waze.com/ul?q=${encodeURIComponent('Liepājas RAS, Ķīvītes, Grobiņas pagasts')}&navigate=yes`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 bg-white/5 text-white text-sm font-medium hover:border-[#00d4ff]/60 hover:bg-white/10 transition-all"
                >
                  <Navigation className="w-4 h-4 text-[#00d4ff]" />
                  Waze
                </a>
              </div>
            </div>

            <div className="relative overflow-hidden glass-card rounded-2xl border border-white/10 bg-[#0a0a0f]/60 p-6 md:p-8">
            {/* Looping drone footage from a real training as the calendar background
                (muted + playsInline so it autoplays on mobile too). */}
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              src="/kalendars-fons.mp4"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
            <div className="absolute inset-0 bg-[#0a0a0f]/75" />
            <div className="relative z-10">
              <DateSelector dates={dates} value={dateId} onChange={setDateId} />
              {hasUpcoming && (
                <p className="flex items-center gap-2 text-sm text-[#00d4ff] mt-4">
                  <Info className="w-4 h-4 flex-shrink-0" />
                  {tr.pickDayHint ?? 'Izvēlies treniņa dienu kalendārā, lai turpinātu.'}
                </p>
              )}
            </div>
            </div>
          </>
        )}

        {/* STEP 2 — training info + auto day programme + role choice */}
        {dateId && mode === null && (
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => setDateId('')}
              className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {tr.backToCalendar ?? 'Atpakaļ uz kalendāru'}
            </button>

            <div className="glass-card rounded-2xl border border-white/10 bg-[#0a0a0f]/60 p-6 md:p-8">
              <div className="rounded-lg border border-[#ff6b00] bg-[#ff6b00]/10 px-4 py-3">
                <span className="text-white font-bold text-lg">
                  {tr.calEventName ?? 'Drifta treniņš'} — {selected?.label}
                </span>
                {selected?.time && <span className="block text-gray-300">{selected.time}</span>}
                {selected?.location && <span className="block text-gray-400 text-sm">{selected.location}</span>}
              </div>
            </div>

            <h3 className="text-white font-semibold text-lg text-center">
              {tr.choosePrompt ?? 'Kā piedalīsies?'}
            </h3>
            <div className="grid sm:grid-cols-2 gap-5">
              <button
                type="button"
                onClick={() => setMode('car')}
                disabled={carFull}
                aria-describedby={carFull ? 'car-full-note' : undefined}
                className={`group glass-card rounded-2xl p-8 border border-white/10 bg-gradient-to-br from-orange-500/10 to-transparent text-left transition-all duration-300 ${
                  carFull ? 'cursor-not-allowed' : 'hover:border-orange-500/40 hover:-translate-y-1'
                }`}
              >
                {/* Only the option itself is dimmed when full — the note below stays readable. */}
                <span
                  className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-orange-500/25 to-cyan-400/10 text-orange-500 mb-5 transition-transform ${
                    carFull ? 'opacity-50' : 'group-hover:scale-110'
                  }`}
                >
                  <Car className="w-7 h-7" />
                </span>
                <h2 className={`text-2xl font-bold text-white mb-2 ${carFull ? 'opacity-50' : ''}`}>
                  {tr.chooseCarTitle ?? 'Ar automašīnu'}
                </h2>
                <p className={`text-gray-400 text-sm leading-relaxed ${carFull ? 'opacity-50' : ''}`}>
                  {format(
                    tr.chooseCarText ??
                      'Drifta treniņš — automašīna + vadītājs. Biedram {member} €, citiem {nonMember} €.',
                    { member: ts.withCar.memberPrice, nonMember: ts.withCar.nonMemberPrice }
                  )}
                </p>
                {carFull && (
                  <p id="car-full-note" className="mt-4 flex items-start gap-2 text-sm font-medium text-[#ff6b00]">
                    <TriangleAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    {tr.carFull ??
                      'Visas vietas ar automašīnu šim treniņam ir aizņemtas. Vari pieteikties kā līdzbraucējs vai izvēlēties citu datumu.'}
                  </p>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMode('visitor')}
                className="group glass-card rounded-2xl p-8 border border-white/10 bg-gradient-to-br from-cyan-400/10 to-transparent text-left transition-all duration-300 hover:border-[#00d4ff]/40 hover:-translate-y-1"
              >
                <span className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-400/25 to-orange-500/10 text-[#00d4ff] mb-5 group-hover:scale-110 transition-transform">
                  <Users className="w-7 h-7" />
                </span>
                <h2 className="text-2xl font-bold text-white mb-2">{tr.chooseVisitorTitle ?? 'Kā līdzbraucējam'}</h2>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {format(tr.chooseVisitorText ?? 'Dalībnieka līdzbraucējs — {price} € par personu.', {
                    price: ts.asVisitor.price,
                  })}
                </p>
              </button>
            </div>

            {/* Day programme — below the role choice */}
            <div className="glass-card rounded-2xl border border-white/10 bg-[#0a0a0f]/60 p-6 md:p-8">
              <ProgramTimeline time={selected?.time} />
            </div>
          </div>
        )}

        {/* STEP 3 — the form itself */}
        {dateId && mode !== null && (
          <div className="glass-card rounded-2xl border border-white/10 bg-[#0a0a0f]/60 p-6 md:p-8">
            <button
              type="button"
              onClick={() => setMode(null)}
              className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {tr.backToChoice ?? 'Atpakaļ uz izvēli'}
            </button>
            {mode === 'car' ? (
              <CarForm ts={ts} dateId={dateId} />
            ) : (
              <VisitorForm ts={ts} dateId={dateId} />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
