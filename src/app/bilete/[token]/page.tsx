import QRCode from 'qrcode';
import { getDb, isDbConfigured } from '@/lib/db';
import { registrations } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export const metadata = {
  title: 'Biļete — DriftaSkola.lv',
  robots: { index: false, follow: false },
};

const SITE_URL = (process.env.SITE_URL || 'https://www.driftaskola.lv').replace(/\/$/, '');

/* ------------------------------------------------------------------ */
/* Shared shell                                                        */
/* ------------------------------------------------------------------ */

function Wordmark() {
  return (
    <div className="text-center leading-none mb-8 select-none">
      <span className="block text-xs font-semibold tracking-[0.35em] text-orange-500">DRIFTA</span>
      <span className="block text-xs font-semibold tracking-[0.35em] text-white">SKOLA</span>
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#050508] text-white flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Wordmark />
        {children}
      </div>
    </main>
  );
}

function MessageCard({
  title,
  message,
  tone = 'neutral',
}: {
  title: string;
  message: string;
  tone?: 'neutral' | 'error';
}) {
  return (
    <div
      className={`rounded-2xl border bg-[#0a0a0f]/80 p-8 text-center ${
        tone === 'error' ? 'border-red-500/30' : 'border-white/10'
      }`}
    >
      <h1 className="text-2xl font-bold mb-3">{title}</h1>
      <p className="text-gray-400 leading-relaxed">{message}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function formatRiga(value: Date | string): string {
  const d = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat('lv-LV', {
    timeZone: 'Europe/Riga',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

function StatusBadge({ status }: { status: 'pending' | 'paid' | 'cancelled' }) {
  const map = {
    paid: { label: 'Apmaksāts', cls: 'border-green-500/40 bg-green-500/10 text-green-300' },
    pending: { label: 'Gaida apmaksu', cls: 'border-amber-500/40 bg-amber-500/10 text-amber-300' },
    cancelled: { label: 'Atcelts', cls: 'border-red-500/40 bg-red-500/10 text-red-300' },
  } as const;
  const s = map[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${s.cls}`}
    >
      {s.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  if (!isDbConfigured()) {
    return (
      <Shell>
        <MessageCard
          title="Biļešu sistēma šobrīd nav pieejama."
          message="Lūdzu, mēģini vēlāk vai sazinies ar organizatoriem."
        />
      </Shell>
    );
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(registrations)
    .where(eq(registrations.ticketToken, token))
    .limit(1);
  const reg = rows[0];

  if (!reg) {
    return (
      <Shell>
        <MessageCard
          title="Biļete nav atrasta"
          message="Šī biļete neeksistē vai saite ir nepareiza. Pārbaudi saiti vai sazinies ar organizatoriem."
          tone="error"
        />
      </Shell>
    );
  }

  const partySize = reg.type === 'car' ? 1 + reg.visitorCount : reg.visitorCount;
  const heading = reg.eventLabel || 'Drifta treniņš';
  const displayName = reg.type === 'car' ? reg.driverName : 'Līdzbraucēji';

  const qrDataUrl = await QRCode.toDataURL(`${SITE_URL}/bilete/${token}`, {
    width: 320,
    margin: 1,
    color: { dark: '#0a0a0f', light: '#ffffff' },
  });

  return (
    <Shell>
      <div className="rounded-2xl border border-white/10 bg-[#0a0a0f]/80 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-orange-500/15 to-transparent px-6 pt-6 pb-5 border-b border-white/10">
          <p className="text-xs uppercase tracking-widest text-orange-500 font-semibold mb-1">
            Biļete
          </p>
          <h1 className="text-2xl font-bold leading-tight">{heading}</h1>
        </div>

        {/* Details */}
        <div className="px-6 py-5 space-y-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-500 mb-0.5">
              {reg.type === 'car' ? 'Vadītājs' : 'Reģistrēja'}
            </p>
            <p className="text-lg font-semibold">{displayName || '—'}</p>
            {reg.email && <p className="text-sm text-gray-500 mt-0.5">{reg.email}</p>}
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500 mb-0.5">Personu skaits</p>
              <p className="text-lg font-semibold">{partySize}</p>
            </div>
            <StatusBadge status={reg.status} />
          </div>

          <div className="pt-1">
            {reg.checkedInAt ? (
              <p className="text-sm font-medium text-green-300">
                Reģistrēts: {formatRiga(reg.checkedInAt)}
              </p>
            ) : (
              <p className="text-sm text-gray-500">Vēl nav reģistrēts</p>
            )}
          </div>
        </div>

        {/* QR */}
        <div className="px-6 pb-6">
          <div className="rounded-xl bg-white p-4 flex flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl}
              alt="Biļetes QR kods"
              width={260}
              height={260}
              className="rounded-xl"
            />
          </div>
          <p className="text-center text-sm text-gray-400 mt-3">
            Uzrādi šo QR kodu pasākumā ieejā.
          </p>

          {reg.status !== 'paid' && (
            <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              Biļete kļūs derīga pēc apmaksas.
            </div>
          )}
        </div>
      </div>
    </Shell>
  );
}
