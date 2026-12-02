'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import initialContent from '@/data/content.json';
import {
  LogOut,
  Save,
  Check,
  AlertCircle,
  ChevronRight,
  Plus,
  Trash2,
  Menu,
  X,
  Upload,
  RefreshCw,
  CreditCard,
  ClipboardList,
  Users,
  FileText,
  Search,
  Ticket,
  Mail,
  Heart,
  CalendarDays,
} from 'lucide-react';

interface Toast {
  id: string;
  type: 'success' | 'error';
  message: string;
}

interface ContentData {
  [key: string]: any;
}

// Content sections (edit content.json). Order = sidebar order.
const SECTIONS = {
  hero: 'Hero sekcija',
  about: 'Par biedrību',
  programs: 'Programmas',
  members: 'Biedri (komanda)',
  musuDraugi: 'Mūsu draugi (partneri)',
  trainingSignup: 'Treniņu pieteikšanās',
  mission: 'Misija un vērtības',
  activities: 'Aktivitātes',
  whyMatters: 'Kāpēc svarīgi',
  inclusive: 'Iekļaušana',
  youth: 'Nodarbības',
  simulator: 'Simulators',
  tricycles: 'Tricikli',
  callToAction: 'Aicinājums',
  contact: 'Kontakti',
};

// Special non-content sections: live data from the database.
// Pieteikumi = trainings + registrations; Maksājumi = payments/donations/members/export.
const PIETEIKUMI_SECTION = '__pieteikumi__';
const DATA_SECTION = '__maksajumi__';

// Field keys that should render an image uploader instead of a textarea.
const IMAGE_KEY_RE = /^(image|logo|photo|avatar|cover|imageurl|logourl|photourl)$/i;

function seedArrayItem(path: string[]): unknown {
  let seed: unknown = initialContent;
  for (const key of path) {
    if (Array.isArray(seed)) {
      seed = seed[0];
    } else if (seed && typeof seed === 'object') {
      seed = (seed as Record<string, unknown>)[key];
    } else {
      return undefined;
    }
  }
  return Array.isArray(seed) ? seed[0] : undefined;
}

function blankContentItem(value: unknown): unknown {
  if (typeof value === 'string') return '';
  if (typeof value === 'boolean') return false;
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, blankContentItem(child)])
    );
  }
  return value;
}

function eur(cents: number | null | undefined): string {
  const n = typeof cents === 'number' ? cents : 0;
  return (n / 100).toLocaleString('lv-LV', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
}

function fmtDate(value: string | null | undefined): string {
  if (!value) return '—';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString('lv-LV', { dateStyle: 'short', timeStyle: 'short' });
}

const STATUS_STYLES: Record<string, string> = {
  paid: 'bg-green-500/15 text-green-300 border-green-500/30',
  active: 'bg-green-500/15 text-green-300 border-green-500/30',
  pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  failed: 'bg-red-500/15 text-red-300 border-red-500/30',
  cancelled: 'bg-white/10 text-white/50 border-white/15',
  rejected: 'bg-red-500/15 text-red-300 border-red-500/30',
  supporter: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
};

function StatusBadge({ status }: { status: string }) {
  const cls = STATUS_STYLES[status] || 'bg-white/10 text-white/60 border-white/15';
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {status}
    </span>
  );
}

// ------------------------------------------------------------------
// Image field — text input + preview + local upload
// ------------------------------------------------------------------
function ImageField({
  value,
  label,
  onChange,
  onToast,
}: {
  value: string;
  label: string;
  onChange: (v: string) => void;
  onToast: (message: string, type: 'success' | 'error') => void;
}) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.path) {
        onChange(data.path);
        onToast('Attēls augšupielādēts', 'success');
      } else {
        onToast(data.error || 'Augšupielāde neizdevās', 'error');
      }
    } catch {
      onToast('Savienojuma kļūda augšupielādējot', 'error');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-orange-400 mb-2">{label}</label>
      <div className="flex items-start gap-3">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={value}
            alt=""
            className="w-20 h-20 rounded-lg object-cover border border-white/10 bg-white/5 flex-shrink-0"
          />
        ) : (
          <div className="w-20 h-20 rounded-lg border border-dashed border-white/15 bg-white/5 flex items-center justify-center text-white/30 text-[10px] text-center px-1 flex-shrink-0">
            Nav attēla
          </div>
        )}
        <div className="flex-1 space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/attels.jpg vai augšupielādējiet failu"
            className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-orange-500/20 text-orange-300 hover:bg-orange-500/30 transition-colors disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-orange-300/40 border-t-orange-300 rounded-full animate-spin" />
                  Augšupielādē…
                </>
              ) : (
                <>
                  <Upload size={15} /> Augšupielādēt attēlu
                </>
              )}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="text-xs text-red-400 hover:text-red-300"
              >
                Noņemt
              </button>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFile}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// Data view — read-only payments / registrations / members
// ------------------------------------------------------------------
interface AdminData {
  dbConfigured?: boolean;
  registrations: any[];
  payments: any[];
  members: any[];
  donations?: any[];
  trainings?: any[];
}

// One member row in the admin "Biedru pieteikumi" table. Collapsed it shows a
// summary + quick status select; expanded it shows ALL fields in an editable
// form with Save / Delete. Calls the LOCAL-only /api/admin/member endpoint.
function MemberRow({
  m,
  onToast,
  onReload,
}: {
  m: any;
  onToast: (message: string, type: 'success' | 'error') => void;
  onReload: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<any>(m);
  useEffect(() => {
    setForm(m);
  }, [m]);

  const mtd = 'px-3 py-2 text-sm text-white/80 align-top';
  const inp =
    'w-full mt-1 px-2 py-1.5 bg-white/5 border border-white/10 rounded text-white text-sm focus:outline-none focus:border-orange-500/60';

  const post = async (payload: any, okMsg: string | ((json: any) => string)) => {
    setBusy(true);
    try {
      const res = await fetch('/api/admin/member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: m.id, ...payload }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        onToast(typeof okMsg === 'function' ? okMsg(json) : okMsg, 'success');
        onReload();
      } else {
        onToast(json.error || 'Darbība neizdevās', 'error');
      }
    } catch {
      onToast('Savienojuma kļūda', 'error');
    } finally {
      setBusy(false);
    }
  };

  const downloadInvoice = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/admin/invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: m.id }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        onToast(j.error || 'Neizdevās izveidot PDF', 'error');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const cd = res.headers.get('Content-Disposition') || '';
      const mm = /filename="([^"]+)"/.exec(cd);
      a.download = mm ? mm[1] : `rekins-biedrs-${m.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onToast('Rēķins izveidots', 'success');
    } catch {
      onToast('Savienojuma kļūda', 'error');
    } finally {
      setBusy(false);
    }
  };

  const emailDocs = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/admin/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: m.id }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        onToast(`Nosūtīts uz ${json.to || 'e-pastu'}`, 'success');
      } else {
        onToast(json.error || 'Neizdevās nosūtīt e-pastu', 'error');
      }
    } catch {
      onToast('Savienojuma kļūda', 'error');
    } finally {
      setBusy(false);
    }
  };

  const creditNote = async () => {
    if (!confirm('Nosūtīt kredītrēķinu (naudas atgriešanas rēķinu) šim biedram?')) return;
    setBusy(true);
    try {
      const res = await fetch('/api/admin/credit-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: m.id }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        onToast(`Kredītrēķins ${json.number || ''} nosūtīts uz ${json.to || 'e-pastu'}`, 'success');
      } else {
        onToast(json.error || 'Neizdevās nosūtīt kredītrēķinu', 'error');
      }
    } catch {
      onToast('Savienojuma kļūda', 'error');
    } finally {
      setBusy(false);
    }
  };

  const save = () =>
    post(
      {
        action: 'update',
        fields: {
          type: form.type,
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          personalCode: form.personalCode,
          declaredAddress: form.declaredAddress,
          orgName: form.orgName,
          regNumber: form.regNumber,
          legalAddress: form.legalAddress,
          repName: form.repName,
          repPersonalCode: form.repPersonalCode,
          publicityMode: form.publicityMode,
          notes: form.notes,
        },
      },
      'Saglabāts'
    );

  const del = () => {
    if (
      confirm(
        'Dzēst šī biedra personas datus?\n\n' +
          'Ja biedram ir rēķini vai maksājumi, tie paliek grāmatvedībai, bet vārds, kontakti, personas kods un adreses tiek anonimizēti. ' +
          'Ja to nav, ieraksts tiek dzēsts pilnībā. Darbība ir neatgriezeniska.'
      )
    ) {
      post({ action: 'delete' }, (json) =>
        json.result === 'anonymized'
          ? 'Personas dati anonimizēti; rēķini saglabāti'
          : 'Biedrs dzēsts'
      );
    }
  };

  const field = (label: string, key: string) => (
    <label className="block">
      <span className="text-white/50 text-xs">{label}</span>
      <input value={form[key] ?? ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={inp} />
    </label>
  );

  return (
    <>
      <tr>
        <td className={mtd}>{fmtDate(m.createdAt)}</td>
        <td className={mtd}>{m.orgName || m.fullName || '—'}</td>
        <td className={mtd}>
          <span className="block">{m.email || '—'}</span>
          {m.phone ? <span className="block text-white/40 text-xs">{m.phone}</span> : null}
        </td>
        <td className={mtd}>{m.type === 'juridiska' ? 'Juridiska' : 'Fiziska'}</td>
        <td className={mtd}>
          <StatusBadge status={m.status} />
        </td>
        <td className={mtd}>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setOpen((o) => !o)}
              disabled={busy}
              className="px-2.5 py-1 text-xs rounded-lg bg-white/10 hover:bg-white/15 text-white disabled:opacity-50"
            >
              {open ? 'Aizvērt' : 'Atvērt'}
            </button>
            <select
              value={m.status}
              onChange={(e) => post({ action: 'setStatus', status: e.target.value }, 'Statuss atjaunināts')}
              disabled={busy}
              className="px-2 py-1 bg-white/5 border border-white/10 rounded text-white text-xs"
            >
              <option value="pending">pending</option>
              <option value="active">active</option>
              <option value="supporter">supporter</option>
              <option value="rejected">rejected</option>
            </select>
            <button
              onClick={downloadInvoice}
              disabled={busy}
              className="px-2.5 py-1 text-xs rounded-lg bg-white/10 hover:bg-white/15 text-white disabled:opacity-50"
              title="Lejupielādēt biedra naudas rēķinu (PDF)"
            >
              Rēķins
            </button>
            <button
              onClick={emailDocs}
              disabled={busy}
              className="px-2.5 py-1 text-xs rounded-lg bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 disabled:opacity-50"
              title="Nosūtīt biedra naudas rēķinu uz e-pastu"
            >
              E-pasts
            </button>
            <button
              onClick={creditNote}
              disabled={busy}
              className="px-2.5 py-1 text-xs rounded-lg bg-purple-500/15 text-purple-300 hover:bg-purple-500/25 disabled:opacity-50"
              title="Nosūtīt kredītrēķinu (naudas atgriešanu) uz e-pastu"
            >
              Kredītrēķins
            </button>
          </div>
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={6} className="px-4 py-4 bg-white/[0.02]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <label className="block">
                <span className="text-white/50 text-xs">Veids</span>
                <select
                  value={form.type ?? 'fiziska'}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className={inp}
                >
                  <option value="fiziska">Fiziska persona</option>
                  <option value="juridiska">Juridiska persona</option>
                </select>
              </label>
              {field('Vārds Uzvārds', 'fullName')}
              {field('E-pasts', 'email')}
              {field('Telefons', 'phone')}
              {field('Personas kods', 'personalCode')}
              {field('Deklarētā adrese', 'declaredAddress')}
              {field('Organizācija', 'orgName')}
              {field('Reģistrācijas numurs', 'regNumber')}
              {field('Juridiskā adrese', 'legalAddress')}
              {field('Pārstāvis', 'repName')}
              {field('Pārstāvja personas kods', 'repPersonalCode')}
              <label className="block">
                <span className="text-white/50 text-xs">Publiskošana sarakstā</span>
                <select
                  value={form.publicityMode ?? 'cenzet'}
                  onChange={(e) => setForm({ ...form, publicityMode: e.target.value })}
                  className={inp}
                >
                  <option value="cenzet">Cenzēt (Kl*** A***)</option>
                  <option value="publicet">Publicēt pilnu vārdu</option>
                </select>
              </label>
              <label className="block sm:col-span-2 lg:col-span-3">
                <span className="text-white/50 text-xs">Piezīmes</span>
                <textarea
                  value={form.notes ?? ''}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={2}
                  className={inp}
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              <button
                onClick={save}
                disabled={busy}
                className="px-3 py-1.5 text-sm rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:opacity-50"
              >
                Saglabāt
              </button>
              <button
                onClick={del}
                disabled={busy}
                className="px-3 py-1.5 text-sm rounded-lg bg-red-600/80 hover:bg-red-600 text-white font-medium disabled:opacity-50"
              >
                Dzēst datus
              </button>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// Training-date management (create/edit/delete rows in `training_events`).
// After a training's end time passes it drops off the public form automatically
// and visitors see "Nākošais treniņš tiks izziņots drīzumā."
function TrainingsManager({
  trainings,
  onToast,
  onReload,
  onOpen,
  openId,
  paidCounts,
}: {
  trainings: any[];
  onToast: (message: string, type: 'success' | 'error') => void;
  onReload: () => void;
  onOpen?: (id: string) => void;
  openId?: string | null;
  /** eventId → paid driver registrations (seats taken). */
  paidCounts?: Record<string, number>;
}) {
  const [date, setDate] = useState('');
  const [timeFrom, setTimeFrom] = useState('12:00');
  const [timeTo, setTimeTo] = useState('18:00');
  const [location, setLocation] = useState('Liepāja, Ganību iela 197/205');
  const [capacity, setCapacity] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const resetForm = () => {
    setDate('');
    setTimeFrom('12:00');
    setTimeTo('18:00');
    setLocation('Liepāja, Ganību iela 197/205');
    setCapacity('');
    setEditingId(null);
  };

  const post = async (payload: any, okMsg: string) => {
    setBusy(true);
    try {
      const res = await fetch('/api/admin/trainings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        onToast(json.note || okMsg, 'success');
        onReload();
        return true;
      }
      onToast(json.error || 'Darbība neizdevās', 'error');
      return false;
    } catch {
      onToast('Savienojuma kļūda', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    if (!date) {
      onToast('Norādi treniņa datumu', 'error');
      return;
    }
    // End moment in the admin's (Latvian) local time → exact ISO for the server.
    const endsAtISO = new Date(`${date}T${timeTo || '23:59'}`).toISOString();
    const payload = {
      action: editingId ? 'update' : 'create',
      id: editingId || undefined,
      date,
      timeFrom,
      timeTo,
      location,
      capacity: capacity ? Number(capacity) : null,
      endsAtISO,
    };
    const ok = await post(payload, editingId ? 'Treniņš atjaunināts' : 'Treniņš pievienots');
    if (ok) resetForm();
  };

  const startEdit = (t: any) => {
    setEditingId(t.id);
    setDate(t.eventDate || '');
    const [from = '', to = ''] = (t.timeText || '').split('–');
    setTimeFrom(from);
    setTimeTo(to);
    setLocation(t.location || '');
    setCapacity(t.capacity ? String(t.capacity) : '');
  };

  const now = new Date();
  const inp =
    'block mt-1 px-2 py-1.5 bg-white/5 border border-white/10 rounded text-white text-sm focus:outline-none focus:border-orange-500/60 [color-scheme:dark]';
  const th = 'text-left text-xs font-semibold uppercase tracking-wide text-white/40 px-3 py-2';
  const td = 'px-3 py-2 text-sm text-white/80 align-top';

  return (
    <section className="bg-white/5 border border-white/10 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <CalendarDays size={18} className="text-cyan-400" />
        <h3 className="text-lg font-bold text-white">Treniņu datumi</h3>
        <span className="text-white/40 text-sm">({trainings.length})</span>
      </div>
      <p className="text-white/40 text-sm mb-3">
        Pievieno datumus, uz kuriem var pieteikties. Pēc treniņa beigu laika datums pazūd no formas
        automātiski, un lapas apmeklētāji redz «Nākošais treniņš tiks izziņots drīzumā».
      </p>

      {/* Create / edit form */}
      <div className="flex flex-wrap items-end gap-3 mb-4">
        <label className="block">
          <span className="text-white/50 text-xs">Datums</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inp} />
        </label>
        <label className="block">
          <span className="text-white/50 text-xs">No</span>
          <input type="time" value={timeFrom} onChange={(e) => setTimeFrom(e.target.value)} className={inp} />
        </label>
        <label className="block">
          <span className="text-white/50 text-xs">Līdz</span>
          <input type="time" value={timeTo} onChange={(e) => setTimeTo(e.target.value)} className={inp} />
        </label>
        <label className="block">
          <span className="text-white/50 text-xs">Vieta</span>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={`${inp} w-64`}
          />
        </label>
        <label className="block">
          <span className="text-white/50 text-xs">Vietu skaits (neoblig.)</span>
          <input
            type="number"
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className={`${inp} w-28`}
          />
        </label>
        <button
          onClick={submit}
          disabled={busy}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-medium disabled:opacity-50"
        >
          <Plus size={15} /> {editingId ? 'Saglabāt izmaiņas' : 'Pievienot treniņu'}
        </button>
        {editingId && (
          <button
            onClick={resetForm}
            disabled={busy}
            className="px-3 py-2 text-sm rounded-lg bg-white/10 hover:bg-white/15 text-white/70"
          >
            Atcelt
          </button>
        )}
      </div>

      {trainings.length === 0 ? (
        <p className="text-white/40 text-sm bg-white/5 border border-white/10 rounded-xl p-4">
          Nav neviena treniņa datuma — formā rādās «Nākošais treniņš tiks izziņots drīzumā».
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full min-w-[680px]">
            <thead className="bg-white/5">
              <tr>
                <th className={th}>Datums</th>
                <th className={th}>Laiks</th>
                <th className={th}>Vieta</th>
                <th className={th}>Vietas</th>
                <th className={th}>Statuss</th>
                <th className={th}>Darbības</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {trainings.map((t) => {
                const ended = t.endsAt ? new Date(t.endsAt) <= now : false;
                return (
                  <tr
                    key={t.id}
                    className={`${ended || !t.published ? 'opacity-50' : ''} ${
                      openId === t.id ? 'bg-cyan-500/10' : ''
                    }`}
                  >
                    <td className={td}>{t.label}</td>
                    <td className={td}>{t.timeText || '—'}</td>
                    <td className={td}>{t.location || '—'}</td>
                    <td className={td} title="Izpirktas / vietas kopā">
                      <span className="text-orange-300 font-semibold">{paidCounts?.[t.id] ?? 0}</span>
                      <span className="text-white/40"> / {t.capacity || '—'}</span>
                    </td>
                    <td className={td}>
                      {!t.published ? (
                        <span className="inline-block px-2 py-0.5 rounded-full text-xs bg-white/10 text-white/50">
                          Nepublicēts
                        </span>
                      ) : ended ? (
                        <span className="inline-block px-2 py-0.5 rounded-full text-xs bg-white/10 text-white/50">
                          Beidzies
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-full text-xs bg-green-500/15 text-green-300">
                          Aktīvs
                        </span>
                      )}
                    </td>
                    <td className={td}>
                      <div className="flex flex-wrap gap-1.5">
                        {onOpen && (
                          <button
                            onClick={() => onOpen(t.id)}
                            disabled={busy}
                            className="px-2.5 py-1 text-xs rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 font-medium disabled:opacity-50"
                          >
                            {openId === t.id ? 'Aizvērt' : 'Atvērt'}
                          </button>
                        )}
                        <button
                          onClick={() => startEdit(t)}
                          disabled={busy}
                          className="px-2.5 py-1 text-xs rounded-lg bg-white/10 hover:bg-white/15 text-white disabled:opacity-50"
                        >
                          Rediģēt
                        </button>
                        <button
                          onClick={() =>
                            post(
                              { action: 'setPublished', id: t.id, published: !t.published },
                              t.published ? 'Noņemts no formas' : 'Publicēts formā'
                            )
                          }
                          disabled={busy}
                          className="px-2.5 py-1 text-xs rounded-lg bg-white/10 hover:bg-white/15 text-white disabled:opacity-50"
                        >
                          {t.published ? 'Noņemt' : 'Publicēt'}
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Dzēst treniņu ${t.label}?`)) {
                              post({ action: 'delete', id: t.id }, 'Treniņš dzēsts');
                              if (editingId === t.id) resetForm();
                            }
                          }}
                          disabled={busy}
                          className="px-2.5 py-1 text-xs rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 disabled:opacity-50"
                        >
                          Dzēst
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

// One opened training: two columns — paid drivers and paid companions — each
// with a downloadable branded PDF list.
function EventDetail({
  event,
  registrations,
  onToast,
}: {
  event: any;
  registrations: any[];
  onToast: (message: string, type: 'success' | 'error') => void;
}) {
  const [busyKind, setBusyKind] = useState<string | null>(null);

  const evRegs = registrations.filter((r) => r.eventId === event.id);
  const paid = evRegs.filter((r) => r.status === 'paid');
  const drivers = paid.filter((r) => r.type === 'car');
  const companions: { name: string; at: string | null }[] = [];
  for (const r of paid) {
    for (const n of r.participantNames || []) {
      companions.push({ name: n, at: r.driverName || null });
    }
  }
  const pendingCount = evRegs.filter((r) => r.status === 'pending').length;

  const download = async (kind: 'drivers' | 'companions') => {
    setBusyKind(kind);
    try {
      const res = await fetch('/api/admin/event-list-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: event.id, kind }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        onToast(j.error || 'Neizdevās izveidot PDF', 'error');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const cd = res.headers.get('Content-Disposition') || '';
      const m = /filename="([^"]+)"/.exec(cd);
      a.download = m ? m[1] : `${kind}-${event.eventDate || 'trenins'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onToast('Saraksts lejupielādēts', 'success');
    } catch {
      onToast('Savienojuma kļūda', 'error');
    } finally {
      setBusyKind(null);
    }
  };

  const pdfBtn = (kind: 'drivers' | 'companions') => (
    <button
      onClick={() => download(kind)}
      disabled={busyKind !== null}
      className="inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg bg-orange-500/15 text-orange-300 hover:bg-orange-500/25 disabled:opacity-50 font-medium"
    >
      {busyKind === kind ? (
        <>
          <div className="w-3 h-3 border-2 border-orange-300/40 border-t-orange-300 rounded-full animate-spin" />
          Sagatavo…
        </>
      ) : (
        <>
          <FileText size={13} /> Lejupielādēt PDF
        </>
      )}
    </button>
  );

  const colCls = 'bg-white/5 border border-white/10 rounded-xl p-4';

  return (
    <section className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-4">
      <div className="flex flex-wrap items-center gap-2 mb-1">
        <CalendarDays size={18} className="text-cyan-400" />
        <h3 className="text-lg font-bold text-white">{event.label}</h3>
        <span className="text-white/40 text-sm">
          {[event.timeText, event.location].filter(Boolean).join(' · ')}
        </span>
      </div>
      <p className="text-white/40 text-xs mb-4">
        Sarakstos redzami tikai <span className="text-green-300">apmaksātie</span> pieteikumi
        {pendingCount > 0 ? ` (vēl ${pendingCount} gaida apmaksu)` : ''}.
      </p>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Braucēji */}
        <div className={colCls}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h4 className="font-bold text-white">
              Braucēji <span className="text-white/40 font-normal">({drivers.length})</span>
            </h4>
            {pdfBtn('drivers')}
          </div>
          {drivers.length === 0 ? (
            <p className="text-white/40 text-sm">Nav apmaksātu braucēju.</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {drivers.map((r) => (
                <li key={r.id} className="py-2 text-sm">
                  <span className="text-white font-medium">{r.driverName || r.email}</span>
                  {r.carModel ? <span className="text-white/40"> · {r.carModel}</span> : null}
                  {r.visitorCount > 0 ? (
                    <span className="text-orange-300 font-medium"> + {r.visitorCount} līdzbraucēji</span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Līdzbraucēji */}
        <div className={colCls}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h4 className="font-bold text-white">
              Līdzbraucēji <span className="text-white/40 font-normal">({companions.length})</span>
            </h4>
            {pdfBtn('companions')}
          </div>
          {companions.length === 0 ? (
            <p className="text-white/40 text-sm">Nav apmaksātu līdzbraucēju.</p>
          ) : (
            <ul className="divide-y divide-white/5">
              {companions.map((c, i) => (
                <li key={i} className="py-2 text-sm">
                  <span className="text-white font-medium">{c.name}</span>
                  {c.at ? <span className="text-white/40"> · pie: {c.at}</span> : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function PieteikumiView({
  data,
  loading,
  error,
  onReload,
  onToast,
}: {
  data: AdminData | null;
  loading: boolean;
  error: string;
  onReload: () => void;
  onToast: (message: string, type: 'success' | 'error') => void;
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'paid' | 'cancelled'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [openEventId, setOpenEventId] = useState<string | null>(null);

  const doAction = async (id: string, action: string, okMsg: string) => {
    setBusyId(id);
    try {
      const res = await fetch('/api/admin/registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        onToast(okMsg, 'success');
        onReload();
      } else {
        onToast(json.error || 'Darbība neizdevās', 'error');
      }
    } catch {
      onToast('Savienojuma kļūda', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const doInvoice = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch('/api/admin/invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId: id }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        onToast(json.error || 'Neizdevās izveidot PDF', 'error');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const cd = res.headers.get('Content-Disposition') || '';
      const m = /filename="([^"]+)"/.exec(cd);
      a.download = m ? m[1] : `dokuments-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onToast('PDF izveidots', 'success');
    } catch {
      onToast('Savienojuma kļūda', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const doTicket = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch('/api/admin/ticket-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId: id }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        onToast(json.error || 'Neizdevās izveidot biļeti', 'error');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const cd = res.headers.get('Content-Disposition') || '';
      const m = /filename="([^"]+)"/.exec(cd);
      a.download = m ? m[1] : `bilete-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onToast('Biļete izveidota', 'success');
    } catch {
      onToast('Savienojuma kļūda', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const doSendEmail = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch('/api/admin/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId: id }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        onToast(`Nosūtīts uz ${json.to || 'e-pastu'}`, 'success');
      } else {
        onToast(json.error || 'Neizdevās nosūtīt e-pastu', 'error');
      }
    } catch {
      onToast('Savienojuma kļūda', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const doCreditNote = async (id: string) => {
    if (!confirm('Nosūtīt kredītrēķinu (naudas atgriešanas rēķinu) šim pieteikumam?')) return;
    setBusyId(id);
    try {
      const res = await fetch('/api/admin/credit-note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationId: id }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        onToast(`Kredītrēķins ${json.number || ''} nosūtīts uz ${json.to || 'e-pastu'}`, 'success');
      } else {
        onToast(json.error || 'Neizdevās nosūtīt kredītrēķinu', 'error');
      }
    } catch {
      onToast('Savienojuma kļūda', 'error');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 text-white/60 py-12">
        <div className="w-6 h-6 border-2 border-orange-500/30 border-t-orange-500 rounded-full animate-spin" />
        Ielādē datus…
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/30 border border-red-500/30 rounded-xl p-5 text-red-200">
        <p className="font-semibold mb-3">{error}</p>
        <button
          onClick={onReload}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-white/10 hover:bg-white/15"
        >
          <RefreshCw size={15} /> Mēģināt vēlreiz
        </button>
      </div>
    );
  }

  const registrations = data?.registrations || [];
  const trainings = data?.trainings || [];
  const openEvent = openEventId ? trainings.find((t) => t.id === openEventId) : null;

  const filteredRegistrations = registrations.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      const hay = [r.driverName, r.email, r.phone, r.carModel, r.eventLabel]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const th = 'text-left text-xs font-semibold uppercase tracking-wide text-white/40 px-3 py-2';
  const td = 'px-3 py-2 text-sm text-white/80 align-top';

  return (
    <div className="space-y-10">
      <div className="flex justify-end">
        <button
          onClick={onReload}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-white/10 hover:bg-white/15 text-white/80"
        >
          <RefreshCw size={15} /> Atjaunot
        </button>
      </div>

      {/* Treniņu izveide + saraksts (arī pagājušie) — «Atvērt» rāda dalībnieku sarakstus */}
      <TrainingsManager
        trainings={trainings}
        onToast={onToast}
        onReload={onReload}
        onOpen={(id) => setOpenEventId((cur) => (cur === id ? null : id))}
        openId={openEventId}
        paidCounts={registrations.reduce((acc: Record<string, number>, r: any) => {
          if (r.eventId && r.status === 'paid' && r.type === 'car') {
            acc[r.eventId] = (acc[r.eventId] || 0) + 1;
          }
          return acc;
        }, {})}
      />

      {/* Atvērtais treniņš — braucēju un līdzbraucēju kolonnas ar PDF sarakstiem */}
      {openEvent && (
        <EventDetail
          event={openEvent}
          registrations={registrations}
          onToast={onToast}
        />
      )}

      {data && data.dbConfigured === false && (
        <div className="bg-amber-900/20 border border-amber-500/30 rounded-xl p-4 text-amber-200 text-sm">
          Datu bāze nav konfigurēta (trūkst DATABASE_URL). Kad būs pievienots
          savienojums, šeit parādīsies pieteikumi un maksājumi.
        </div>
      )}

      {/* Pieteikumi (registrations) */}
      <section>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <ClipboardList size={18} className="text-cyan-400" />
          <h3 className="text-lg font-bold text-white">Treniņu pieteikumi</h3>
          <span className="text-white/40 text-sm">
            ({filteredRegistrations.length}
            {filteredRegistrations.length !== registrations.length ? ` / ${registrations.length}` : ''})
          </span>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Meklēt (vārds, e-pasts…)"
                className="pl-8 pr-3 py-1.5 text-sm bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/50 w-56"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="py-1.5 px-2 text-sm bg-white/5 border border-white/10 rounded-lg text-white/80 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            >
              <option value="all">Visi statusi</option>
              <option value="pending">Gaida</option>
              <option value="paid">Apmaksāts</option>
              <option value="cancelled">Atcelts</option>
            </select>
          </div>
        </div>
        {registrations.length === 0 ? (
          <p className="text-white/40 text-sm bg-white/5 border border-white/10 rounded-xl p-4">
            Vēl nav neviena pieteikuma.
          </p>
        ) : filteredRegistrations.length === 0 ? (
          <p className="text-white/40 text-sm bg-white/5 border border-white/10 rounded-xl p-4">
            Nav rezultātu ar šo filtru.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[920px]">
              <thead className="bg-white/5">
                <tr>
                  <th className={th}>Datums</th>
                  <th className={th}>Veids</th>
                  <th className={th}>Vārds</th>
                  <th className={th}>Kontakti</th>
                  <th className={th}>Pasākums</th>
                  <th className={th}>Summa</th>
                  <th className={th}>Statuss</th>
                  <th className={th}>Ielaide</th>
                  <th className={th}>Darbības</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredRegistrations.map((r) => (
                  <tr key={r.id}>
                    <td className={td}>{fmtDate(r.createdAt)}</td>
                    <td className={td}>{r.type === 'car' ? 'Ar auto' : 'Līdzbraucējs'}</td>
                    <td className={td}>
                      {r.driverName || '—'}
                      {r.carModel ? <span className="block text-white/40 text-xs">{r.carModel}</span> : null}
                      {r.visitorCount ? <span className="block text-white/40 text-xs">{r.visitorCount} līdzbraucēji</span> : null}
                    </td>
                    <td className={td}>
                      <span className="block">{r.email}</span>
                      {r.phone ? <span className="block text-white/40 text-xs">{r.phone}</span> : null}
                    </td>
                    <td className={td}>{r.eventLabel || '—'}</td>
                    <td className={td}>{eur(r.totalCents)}</td>
                    <td className={td}><StatusBadge status={r.status} /></td>
                    <td className={td}>
                      {r.checkedInAt ? (
                        <span className="text-green-300 text-xs whitespace-nowrap">{fmtDate(r.checkedInAt)}</span>
                      ) : (
                        <span className="text-white/30 text-xs">—</span>
                      )}
                      {r.ticketToken ? (
                        <a
                          href={`/bilete/${r.ticketToken}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 text-xs"
                        >
                          <Ticket size={12} /> Biļete
                        </a>
                      ) : null}
                    </td>
                    <td className={td}>
                      <div className="flex flex-wrap gap-1">
                        {r.status !== 'paid' && (
                          <button
                            onClick={() => doAction(r.id, 'markPaid', 'Atzīmēts kā apmaksāts')}
                            disabled={busyId === r.id}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md bg-green-500/15 text-green-300 hover:bg-green-500/25 disabled:opacity-50"
                          >
                            <Check size={12} /> Apmaksāts
                          </button>
                        )}
                        {r.status !== 'cancelled' && (
                          <button
                            onClick={() => doAction(r.id, 'markCancelled', 'Pieteikums atcelts')}
                            disabled={busyId === r.id}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md bg-red-500/15 text-red-300 hover:bg-red-500/25 disabled:opacity-50"
                          >
                            <X size={12} /> Atcelt
                          </button>
                        )}
                        {r.status === 'cancelled' && (
                          <button
                            onClick={() => doAction(r.id, 'markPending', 'Atjaunots uz “gaida”')}
                            disabled={busyId === r.id}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md bg-white/10 text-white/70 hover:bg-white/15 disabled:opacity-50"
                          >
                            <RefreshCw size={12} /> Atjaunot
                          </button>
                        )}
                        <button
                          onClick={() => doInvoice(r.id)}
                          disabled={busyId === r.id}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md bg-orange-500/15 text-orange-300 hover:bg-orange-500/25 disabled:opacity-50"
                          title="Lejupielādēt rēķinu/kvīti (PDF)"
                        >
                          <FileText size={12} /> Rēķins
                        </button>
                        {r.ticketToken && (
                          <button
                            onClick={() => doTicket(r.id)}
                            disabled={busyId === r.id}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 disabled:opacity-50"
                            title="Lejupielādēt biļeti ar QR (PDF)"
                          >
                            <Ticket size={12} /> Biļete PDF
                          </button>
                        )}
                        <button
                          onClick={() => doSendEmail(r.id)}
                          disabled={busyId === r.id}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 disabled:opacity-50"
                          title="Nosūtīt rēķinu/kvīti + biļeti uz klienta e-pastu"
                        >
                          <Mail size={12} /> E-pasts
                        </button>
                        <button
                          onClick={() => doCreditNote(r.id)}
                          disabled={busyId === r.id}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md bg-purple-500/15 text-purple-300 hover:bg-purple-500/25 disabled:opacity-50"
                          title="Nosūtīt kredītrēķinu (naudas atgriešanu) uz e-pastu"
                        >
                          <FileText size={12} /> Kredītrēķins
                        </button>
                        {r.checkedInAt && (
                          <button
                            onClick={() => doAction(r.id, 'resetCheckin', 'Ielaide atiestatīta')}
                            disabled={busyId === r.id}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md bg-white/10 text-white/60 hover:bg-white/15 disabled:opacity-50"
                          >
                            <RefreshCw size={12} /> Ielaide
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
}

// Maksājumi — finanšu skats: maksājumi, biedru pieteikumi, ziedojumi un
// grāmatvedības eksports. Vienmēr pēdējā sadaļa sānu izvēlnē.
function MaksajumiView({
  data,
  loading,
  error,
  onReload,
  onToast,
}: {
  data: AdminData | null;
  loading: boolean;
  error: string;
  onReload: () => void;
  onToast: (message: string, type: 'success' | 'error') => void;
}) {
  const [exportFrom, setExportFrom] = useState('');
  const [exportTo, setExportTo] = useState('');
  const [exportBasis, setExportBasis] = useState<'created' | 'paid'>('created');
  const [exporting, setExporting] = useState(false);

  const doExport = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (exportFrom) params.set('from', exportFrom);
      if (exportTo) params.set('to', exportTo);
      params.set('basis', exportBasis);
      const res = await fetch(`/api/admin/invoices-export?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        onToast(j.error || 'Neizdevās izveidot PDF', 'error');
        return;
      }
      const count = res.headers.get('X-Invoice-Count');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const cd = res.headers.get('Content-Disposition') || '';
      const mm = /filename="([^"]+)"/.exec(cd);
      a.download = mm ? mm[1] : 'apmaksatie-rekini.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onToast(`Lejupielādēti ${count || ''} apmaksāti rēķini`, 'success');
    } catch {
      onToast('Savienojuma kļūda', 'error');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-3 text-white/60 py-12">
        <div className="w-6 h-6 border-2 border-orange-500/30 border-t-orange-500 rounded-full animate-spin" />
        Ielādē datus…
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/30 border border-red-500/30 rounded-xl p-5 text-red-200">
        <p className="font-semibold mb-3">{error}</p>
        <button
          onClick={onReload}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-white/10 hover:bg-white/15"
        >
          <RefreshCw size={15} /> Mēģināt vēlreiz
        </button>
      </div>
    );
  }

  const payments = data?.payments || [];
  const members = data?.members || [];
  const donations = data?.donations || [];

  const th = 'text-left text-xs font-semibold uppercase tracking-wide text-white/40 px-3 py-2';
  const td = 'px-3 py-2 text-sm text-white/80 align-top';

  return (
    <div className="space-y-10">
      <div className="flex justify-end">
        <button
          onClick={onReload}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg bg-white/10 hover:bg-white/15 text-white/80"
        >
          <RefreshCw size={15} /> Atjaunot
        </button>
      </div>

      {/* Grāmatvedības eksports — apmaksāto rēķinu lejupielāde par periodu */}
      <section className="bg-white/5 border border-white/10 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <FileText size={18} className="text-green-400" />
          <h3 className="text-lg font-bold text-white">Grāmatvedības eksports</h3>
        </div>
        <p className="text-white/40 text-sm mb-3">
          Lejupielādē visus apmaksātos rēķinus/kvītis par izvēlēto periodu kā vienu PDF (iesniegšanai grāmatvedībai).
          Periodu var attiecināt uz maksājuma izveides vai apmaksas datumu (Rīgas laikā).
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="text-white/50 text-xs">No</span>
            <input
              type="date"
              value={exportFrom}
              onChange={(e) => setExportFrom(e.target.value)}
              className="block mt-1 px-2 py-1.5 bg-white/5 border border-white/10 rounded text-white text-sm focus:outline-none focus:border-orange-500/60 [color-scheme:dark]"
            />
          </label>
          <label className="block">
            <span className="text-white/50 text-xs">Līdz</span>
            <input
              type="date"
              value={exportTo}
              onChange={(e) => setExportTo(e.target.value)}
              className="block mt-1 px-2 py-1.5 bg-white/5 border border-white/10 rounded text-white text-sm focus:outline-none focus:border-orange-500/60 [color-scheme:dark]"
            />
          </label>
          <label className="block">
            <span className="text-white/50 text-xs">Periods pēc</span>
            <select
              value={exportBasis}
              onChange={(e) => setExportBasis(e.target.value === 'paid' ? 'paid' : 'created')}
              className="block mt-1 px-2 py-1.5 bg-white/5 border border-white/10 rounded text-white text-sm focus:outline-none focus:border-orange-500/60 [color-scheme:dark]"
            >
              <option value="created">maksājuma izveides datuma</option>
              <option value="paid">apmaksas datuma</option>
            </select>
          </label>
          <button
            onClick={doExport}
            disabled={exporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-green-500/20 text-green-300 hover:bg-green-500/30 disabled:opacity-50 font-medium"
          >
            {exporting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-green-300/40 border-t-green-300 rounded-full animate-spin" />
                Sagatavo…
              </>
            ) : (
              <>
                <FileText size={15} /> Lejupielādēt apmaksātos (PDF)
              </>
            )}
          </button>
        </div>
      </section>

      {/* Maksājumi */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <CreditCard size={18} className="text-orange-400" />
          <h3 className="text-lg font-bold text-white">Maksājumi</h3>
          <span className="text-white/40 text-sm">({payments.length})</span>
        </div>
        {payments.length === 0 ? (
          <p className="text-white/40 text-sm bg-white/5 border border-white/10 rounded-xl p-4">
            Vēl nav neviena maksājuma.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[640px]">
              <thead className="bg-white/5">
                <tr>
                  <th className={th}>Datums</th>
                  <th className={th}>Summa</th>
                  <th className={th}>Statuss</th>
                  <th className={th}>Veids</th>
                  <th className={th}>Atsauce</th>
                  <th className={th}>Apmaksāts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className={td}>{fmtDate(p.createdAt)}</td>
                    <td className={td}>{eur(p.amountCents)}</td>
                    <td className={td}><StatusBadge status={p.status} /></td>
                    <td className={td}>{p.provider}</td>
                    <td className={td}>{p.reference || '—'}</td>
                    <td className={td}>{fmtDate(p.paidAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Biedru pieteikumi */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Users size={18} className="text-orange-400" />
          <h3 className="text-lg font-bold text-white">Biedru pieteikumi</h3>
          <span className="text-white/40 text-sm">({members.length})</span>
        </div>
        {members.length === 0 ? (
          <p className="text-white/40 text-sm bg-white/5 border border-white/10 rounded-xl p-4">
            Vēl nav neviena biedra pieteikuma.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[640px]">
              <thead className="bg-white/5">
                <tr>
                  <th className={th}>Datums</th>
                  <th className={th}>Vārds / Organizācija</th>
                  <th className={th}>Kontakti</th>
                  <th className={th}>Veids</th>
                  <th className={th}>Statuss</th>
                  <th className={th}>Darbības</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {members.map((m) => (
                  <MemberRow key={m.id} m={m} onToast={onToast} onReload={onReload} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Ziedojumi */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Heart size={18} className="text-orange-400" />
          <h3 className="text-lg font-bold text-white">Ziedojumi</h3>
          <span className="text-white/40 text-sm">({donations.length})</span>
        </div>
        {donations.length === 0 ? (
          <p className="text-white/40 text-sm bg-white/5 border border-white/10 rounded-xl p-4">
            Vēl nav neviena ziedojuma.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full min-w-[720px]">
              <thead className="bg-white/5">
                <tr>
                  <th className={th}>Datums</th>
                  <th className={th}>Summa</th>
                  <th className={th}>Ziedotājs</th>
                  <th className={th}>Ziņa / novēlējums</th>
                  <th className={th}>Statuss</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {donations.map((d) => (
                  <tr key={d.id}>
                    <td className={td}>{fmtDate(d.createdAt)}</td>
                    <td className={td}>{eur(d.amountCents)}</td>
                    <td className={td}>
                      <span className="block">{d.donorName || '—'}</span>
                      {d.email ? <span className="block text-white/40 text-xs">{d.email}</span> : null}
                    </td>
                    <td className={td}>
                      {d.message ? (
                        <span className="block max-w-xs whitespace-pre-wrap text-white/70 text-xs">{d.message}</span>
                      ) : (
                        <span className="text-white/30">—</span>
                      )}
                    </td>
                    <td className={td}>
                      <StatusBadge status={d.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [content, setContent] = useState<ContentData>({});
  // Land on Pieteikumi — the most-used view since the sidebar restructure.
  const [selectedSection, setSelectedSection] = useState<string>(PIETEIKUMI_SECTION);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [textsOpen, setTextsOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const editVersion = useRef(0);
  const [data, setData] = useState<AdminData | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState('');

  // Check auth and load content on mount
  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        const authResponse = await fetch('/api/auth', { cache: 'no-store' });
        if (!authResponse.ok) {
          router.replace('/admin');
          return;
        }

        // Load content
        const contentResponse = await fetch('/api/content');
        if (!contentResponse.ok) {
          addToast('Kļūda ielādējot saturu', 'error');
          return;
        }

        const contentData = await contentResponse.json();
        setContent(contentData);
        // The dashboard now lands on Pieteikumi — load the live data right away.
        loadData();
      } catch {
        addToast('Kļūda inicializējot paneli', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    initializeDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const addToast = useCallback((message: string, type: 'success' | 'error') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth', { method: 'DELETE' });
      if (!response.ok) {
        addToast('Neizdevās izrakstīties', 'error');
        return;
      }
      setData(null);
      router.replace('/admin');
    } catch {
      addToast('Savienojuma kļūda izrakstoties', 'error');
    }
  };

  const loadData = useCallback(async () => {
    setDataLoading(true);
    setDataError('');
    try {
      const res = await fetch('/api/admin/data', { cache: 'no-store' });
      const json = await res.json();
      if (res.ok) {
        setData(json);
      } else {
        setDataError(json.error || 'Neizdevās ielādēt datus');
      }
    } catch {
      setDataError('Savienojuma kļūda ielādējot datus');
    } finally {
      setDataLoading(false);
    }
  }, []);

  const openLiveSection = (key: string) => {
    setSelectedSection(key);
    setSidebarOpen(false);
    loadData();
  };

  const handleSave = async () => {
    const saveVersion = editVersion.current;
    setIsSaving(true);
    try {
      const response = await fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });

      const result = await response.json();
      if (response.ok) {
        addToast('Saturs veiksmīgi saglabāts!', 'success');
        if (editVersion.current === saveVersion) setHasUnsavedChanges(false);
      } else {
        addToast(result.error || 'Kļūda saglabājot saturu', 'error');
      }
    } catch {
      addToast('Savienojuma kļūda', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const updateContent = useCallback(
    (path: string[], value: any) => {
      const newContent = JSON.parse(JSON.stringify(content));
      let current = newContent;

      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }

      current[path[path.length - 1]] = value;
      setContent(newContent);
      editVersion.current += 1;
      setHasUnsavedChanges(true);
    },
    [content]
  );

  const addArrayItem = useCallback(
    (path: string[], template: any) => {
      const newContent = JSON.parse(JSON.stringify(content));
      let current = newContent;

      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }

      if (!Array.isArray(current[path[path.length - 1]])) {
        current[path[path.length - 1]] = [];
      }

      current[path[path.length - 1]].push(template);
      setContent(newContent);
      editVersion.current += 1;
      setHasUnsavedChanges(true);
    },
    [content]
  );

  const removeArrayItem = useCallback(
    (path: string[], index: number) => {
      const newContent = JSON.parse(JSON.stringify(content));
      let current = newContent;

      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }

      const array = current[path[path.length - 1]];
      if (Array.isArray(array)) {
        array.splice(index, 1);
      }

      setContent(newContent);
      editVersion.current += 1;
      setHasUnsavedChanges(true);
    },
    [content]
  );

  const renderField = useCallback(
    (value: any, path: string[], label: string): React.ReactNode => {
      if (typeof value === 'string') {
        const key = path[path.length - 1];
        if (IMAGE_KEY_RE.test(key)) {
          return (
            <ImageField
              key={path.join('.')}
              value={value}
              label={label}
              onChange={(v) => updateContent(path, v)}
              onToast={addToast}
            />
          );
        }
        return (
          <div key={path.join('.')} className="mb-4">
            <label className="block text-sm font-semibold text-orange-400 mb-2">
              {label}
            </label>
            <textarea
              value={value}
              onChange={(e) => updateContent(path, e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 p-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
              rows={3}
            />
          </div>
        );
      }

      if (Array.isArray(value)) {
        const seedItem = seedArrayItem(path);
        const firstItem = value[0] ?? seedItem;

        if (typeof firstItem === 'string') {
          return (
            <div key={path.join('.')} className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold text-orange-400">
                  {label}
                </label>
                <button
                  onClick={() => addArrayItem(path, '')}
                  className="flex items-center gap-1 text-orange-400 hover:text-orange-300 text-sm"
                >
                  <Plus size={16} /> Pievienot
                </button>
              </div>
              <div className="space-y-2">
                {value.map((item: string, index: number) => (
                  <div key={index} className="flex gap-2">
                    <textarea
                      value={item}
                      onChange={(e) =>
                        updateContent(
                          path,
                          value.map((v: string, i: number) =>
                            i === index ? e.target.value : v
                          )
                        )
                      }
                      className="flex-1 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 p-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                      rows={2}
                    />
                    <button
                      onClick={() => removeArrayItem(path, index)}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (typeof firstItem === 'object' && firstItem !== null) {
          return (
            <div key={path.join('.')} className="mb-4">
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-semibold text-orange-400">
                  {label}
                </label>
                <button
                  onClick={() => addArrayItem(path, blankContentItem(seedItem ?? firstItem))}
                  className="flex items-center gap-1 text-orange-400 hover:text-orange-300 text-sm"
                >
                  <Plus size={16} /> Pievienot
                </button>
              </div>
              <div className="space-y-3">
                {value.map((item: any, index: number) => (
                  <div
                    key={index}
                    className="bg-white/5 border border-white/10 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-white/60 text-sm">
                        Pozīcija {index + 1}
                      </span>
                      <button
                        onClick={() => removeArrayItem(path, index)}
                        className="p-1 text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="space-y-3">
                      {Object.entries(item).map(([key, val]) =>
                        renderField(
                          val,
                          [...path, index.toString(), key],
                          key.charAt(0).toUpperCase() +
                            key
                              .slice(1)
                              .replace(/([A-Z])/g, ' $1')
                              .trim()
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }
      }

      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        return (
          <fieldset
            key={path.join('.')}
            className="mb-4 bg-white/5 border border-white/10 rounded-lg p-4"
          >
            <legend className="text-sm font-semibold text-orange-400 mb-3">
              {label}
            </legend>
            <div className="space-y-3">
              {Object.entries(value).map(([key, val]) =>
                renderField(
                  val,
                  [...path, key],
                  key.charAt(0).toUpperCase() +
                    key
                      .slice(1)
                      .replace(/([A-Z])/g, ' $1')
                      .trim()
                )
              )}
            </div>
          </fieldset>
        );
      }

      return null;
    },
    [updateContent, addArrayItem, removeArrayItem, addToast]
  );

  if (isLoading) {
    return (
      <div className="h-screen bg-gradient-to-br from-[#050508] to-[#1a1a1f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-orange-500/30 border-t-orange-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60">Ielādē saturu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#050508] to-[#1a1a1f]">
      {/* Top Bar */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-black/40 backdrop-blur-xl border-b border-white/5 z-40">
        <div className="h-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors lg:hidden"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="text-white font-bold text-xl">DriftaSkola.lv Admin</h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Iziet</span>
          </button>
        </div>
      </div>

      <div className="flex pt-16">
        {/* Sidebar */}
        <div
          className={`fixed lg:static left-0 top-16 bottom-0 w-64 bg-black/20 backdrop-blur-xl border-r border-white/5 transform transition-transform lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } z-30 overflow-y-auto`}
        >
          <div className="p-4 space-y-2">
            {/* Pieteikumi — treniņu izveide un dalībnieku saraksti */}
            <button
              onClick={() => openLiveSection(PIETEIKUMI_SECTION)}
              className={`w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center justify-between ${
                selectedSection === PIETEIKUMI_SECTION
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="font-medium flex items-center gap-2">
                <CalendarDays size={16} /> Pieteikumi
              </span>
              {selectedSection === PIETEIKUMI_SECTION && <ChevronRight size={18} />}
            </button>

            {/* Sadaļu teksti — sakļaujams saraksts ar visām satura sadaļām */}
            <div className="pt-3 mt-3 border-t border-white/10">
              <button
                onClick={() => setTextsOpen((v) => !v)}
                className="w-full text-left px-4 py-2.5 rounded-lg flex items-center justify-between text-white/50 hover:text-white hover:bg-white/5 transition-colors"
              >
                <span className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2">
                  <FileText size={14} /> Sadaļu teksti
                </span>
                <ChevronRight
                  size={16}
                  className={`transition-transform ${textsOpen ? 'rotate-90' : ''}`}
                />
              </button>
              {textsOpen &&
                Object.entries(SECTIONS).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setSelectedSection(key);
                      setSidebarOpen(false);
                    }}
                    className={`w-full text-left pl-8 pr-4 py-2.5 rounded-lg transition-colors flex items-center justify-between ${
                      selectedSection === key
                        ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                        : 'text-white/70 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="font-medium text-sm">{label}</span>
                    {selectedSection === key && <ChevronRight size={16} />}
                  </button>
                ))}
            </div>

            {/* Maksājumi — vienmēr pēdējā sadaļa */}
            <div className="pt-3 mt-3 border-t border-white/10">
              <button
                onClick={() => openLiveSection(DATA_SECTION)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center justify-between ${
                  selectedSection === DATA_SECTION
                    ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="font-medium flex items-center gap-2">
                  <CreditCard size={16} /> Maksājumi
                </span>
                {selectedSection === DATA_SECTION && <ChevronRight size={18} />}
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">
                {selectedSection === PIETEIKUMI_SECTION
                  ? 'Pieteikumi'
                  : selectedSection === DATA_SECTION
                    ? 'Maksājumi'
                    : SECTIONS[selectedSection as keyof typeof SECTIONS]}
              </h2>
              <p className="text-white/40">
                {selectedSection === PIETEIKUMI_SECTION
                  ? 'Treniņu izveide, pieteikumi un dalībnieku saraksti'
                  : selectedSection === DATA_SECTION
                    ? 'Maksājumi, ziedojumi, biedri un grāmatvedības eksports'
                    : 'Rediģējiet šīs sadaļas saturu zemāk'}
              </p>
            </div>

            {selectedSection === PIETEIKUMI_SECTION ? (
              <PieteikumiView
                data={data}
                loading={dataLoading}
                error={dataError}
                onReload={loadData}
                onToast={addToast}
              />
            ) : selectedSection === DATA_SECTION ? (
              <MaksajumiView
                data={data}
                loading={dataLoading}
                error={dataError}
                onReload={loadData}
                onToast={addToast}
              />
            ) : (
              /* Form Content */
              <div className="space-y-4">
                {content[selectedSection] &&
                  Object.entries(content[selectedSection]).map(([key, value]) =>
                    renderField(
                      value,
                      [selectedSection, key],
                      key.charAt(0).toUpperCase() +
                        key
                          .slice(1)
                          .replace(/([A-Z])/g, ' $1')
                          .trim()
                    )
                  )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Save Button */}
      {selectedSection !== DATA_SECTION && selectedSection !== PIETEIKUMI_SECTION && (
        <button
          onClick={handleSave}
          disabled={!hasUnsavedChanges || isSaving}
          className={`fixed bottom-6 right-6 flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all ${
            hasUnsavedChanges
              ? 'bg-orange-500 hover:bg-orange-600 text-white shadow-lg hover:shadow-orange-500/50'
              : 'bg-white/10 text-white/40 cursor-not-allowed'
          } ${isSaving ? 'opacity-75' : ''}`}
        >
          {isSaving ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              Saglabā...
            </>
          ) : (
            <>
              <Save size={20} />
              Saglabāt
            </>
          )}
        </button>
      )}

      {/* Toast Notifications */}
      <div className="fixed top-20 right-6 space-y-3 max-w-sm z-50">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-5 py-4 rounded-xl shadow-2xl border animate-fade-in-up ${
              toast.type === 'success'
                ? 'bg-green-900/90 border-green-500/40 text-green-200'
                : 'bg-red-900/90 border-red-500/40 text-red-200'
            }`}
          >
            {toast.type === 'success' ? (
              <Check size={22} className="flex-shrink-0" />
            ) : (
              <AlertCircle size={22} className="flex-shrink-0" />
            )}
            <span className="font-semibold text-base">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
        />
      )}
    </div>
  );
}
