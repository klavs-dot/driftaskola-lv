'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CircleCheckBig, TriangleAlert } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import LegalConsent from '@/components/LegalConsent';
import PayMethodIcons from '@/components/PayMethodIcons';
import Honeypot from '@/components/Honeypot';
import { localizedHref } from '@/i18n/config';

// Standalone "Kļūt par biedru" page form (replaces the old pop-up modal).
// Online membership payment (SEB) is created server-side by /api/biedri when a
// fee is set AND SEB creds are configured; until then the form saves the
// application as `pending` (no redirect).

const inputClass =
  'w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#00d4ff] focus:ring-2 focus:ring-[#00d4ff]/20 transition-all duration-300';

function TextField({
  label,
  name,
  value,
  onChange,
  type = 'text',
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-white text-sm font-semibold mb-2">
        {label} <span className="text-[#ff6b00]">*</span>
      </label>
      <input type={type} name={name} value={value} onChange={onChange} required className={inputClass} />
    </div>
  );
}

const emptyForm = {
  type: 'fiziska',
  vards: '',
  uzvards: '',
  deklaretaAdrese: '',
  personasKods: '',
  organizacija: '',
  regNumurs: '',
  juridiskaAdrese: '',
  parstavjaVards: '',
  parstavjaUzvards: '',
  parstavjaPersonasKods: '',
  epasts: '',
  epastsApstiprinat: '',
  telefons: '',
  publicity: 'publicet',
  consent: false,
  consentLegal: false,
};

export default function MembershipForm() {
  const { content, locale } = useContent();
  const t = content?.ui?.membersModal ?? {};
  const fee = Number(content?.members?.membershipFee ?? 0) || 0;

  const [form, setForm] = useState(emptyForm);
  const [hp, setHp] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.epasts.trim().toLowerCase() !== form.epastsApstiprinat.trim().toLowerCase()) {
      setError(t.emailMismatch ?? 'E-pasta adreses nesakrīt. Pārbaudiet abus laukus.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/biedri', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: form.type,
          locale,
          vards: form.vards,
          uzvards: form.uzvards,
          deklaretaAdrese: form.deklaretaAdrese,
          personasKods: form.personasKods,
          organizacija: form.organizacija,
          regNumurs: form.regNumurs,
          juridiskaAdrese: form.juridiskaAdrese,
          parstavjaVards: form.parstavjaVards,
          parstavjaUzvards: form.parstavjaUzvards,
          parstavjaPersonasKods: form.parstavjaPersonasKods,
          epasts: form.epasts,
          telefons: form.telefons,
          publicity: form.publicity,
          consent: form.consent,
          consentLegal: form.consentLegal,
          hp,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || t.error || 'Neizdevās nosūtīt pieteikumu. Mēģiniet vēlreiz.');
      }
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.error || 'Neizdevās nosūtīt pieteikumu.');
    } finally {
      setSubmitting(false);
    }
  };

  const isFiziska = form.type === 'fiziska';

  return (
    <section className="relative py-16 md:py-24 lg:py-32 section-gradient overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-24 -right-24 w-80 h-80 bg-orange-500 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
        <div className="absolute bottom-24 -left-24 w-96 h-96 bg-cyan-400 rounded-full mix-blend-screen filter blur-3xl opacity-10" />
      </div>

      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 gradient-text inline-block">
            {t.title ?? 'Kļūt par biedru'}
          </h1>
          <div className="h-1 w-20 bg-gradient-to-r from-orange-500 to-cyan-400 mx-auto rounded-full mb-6" />
          {t.subtitle && (
            <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">{t.subtitle}</p>
          )}
        </div>

        {submitted ? (
          <div className="glass-card rounded-2xl border border-[#00d4ff]/30 bg-[#00d4ff]/5 p-8 md:p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/15 text-green-400 mb-6">
              <CircleCheckBig className="w-8 h-8" />
            </div>
            <p className="text-xl md:text-2xl font-semibold text-white leading-relaxed max-w-md mx-auto">
              {t.successText ?? 'Paldies! Jūsu pieteikums ir saņemts. Mēs ar Jums sazināsimies.'}
            </p>
            <Link
              href={localizedHref('/biedri', locale)}
              className="mt-8 inline-flex items-center justify-center px-8 py-3 bg-gradient-to-r from-[#ff6b00] to-[#ff6b00]/80 hover:from-[#ff6b00]/90 hover:to-[#ff6b00]/70 text-white font-semibold rounded-lg transition-all duration-300 active:scale-95"
            >
              {t.back ?? 'Atpakaļ uz «Biedri»'}
            </Link>
          </div>
        ) : (
          <div className="glass-card rounded-2xl border border-white/10 bg-[#0a0a0f]/60 p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <Honeypot value={hp} onChange={setHp} />
              {/* Pieteikuma veids */}
              <fieldset>
                <legend className="text-white font-semibold mb-3">{t.typeLegend ?? 'Pieteikuma veids'}</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { value: 'fiziska', label: t.typeFiziska ?? 'Fiziska persona' },
                    { value: 'juridiska', label: t.typeJuridiska ?? 'Juridiska persona' },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                        form.type === opt.value
                          ? 'border-[#ff6b00] bg-[#ff6b00]/10'
                          : 'border-white/10 bg-white/5 hover:border-white/20'
                      }`}
                    >
                      <input
                        type="radio"
                        name="type"
                        value={opt.value}
                        checked={form.type === opt.value}
                        onChange={handleChange}
                        className="accent-[#ff6b00] w-4 h-4"
                      />
                      <span className="text-white text-sm font-medium">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {isFiziska ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField label={t.vards ?? 'Vārds'} name="vards" value={form.vards} onChange={handleChange} />
                  <TextField label={t.uzvards ?? 'Uzvārds'} name="uzvards" value={form.uzvards} onChange={handleChange} />
                  <div className="sm:col-span-2">
                    <TextField
                      label={t.deklaretaAdrese ?? 'Deklarētā adrese'}
                      name="deklaretaAdrese"
                      value={form.deklaretaAdrese}
                      onChange={handleChange}
                    />
                  </div>
                  <TextField
                    label={t.personasKods ?? 'Personas kods'}
                    name="personasKods"
                    value={form.personasKods}
                    onChange={handleChange}
                  />
                  <TextField label={t.epasts ?? 'E-pasts'} name="epasts" type="email" value={form.epasts} onChange={handleChange} />
                  <TextField
                    label={t.epastsApstiprinat ?? 'Apstipriniet e-pastu'}
                    name="epastsApstiprinat"
                    type="email"
                    value={form.epastsApstiprinat}
                    onChange={handleChange}
                  />
                  <TextField label={t.telefons ?? 'Telefona numurs'} name="telefons" type="tel" value={form.telefons} onChange={handleChange} />
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <TextField
                      label={t.organizacija ?? 'Organizācijas / uzņēmuma nosaukums'}
                      name="organizacija"
                      value={form.organizacija}
                      onChange={handleChange}
                    />
                  </div>
                  <TextField label={t.regNumurs ?? 'Reģistrācijas numurs'} name="regNumurs" value={form.regNumurs} onChange={handleChange} />
                  <TextField label={t.juridiskaAdrese ?? 'Juridiskā adrese'} name="juridiskaAdrese" value={form.juridiskaAdrese} onChange={handleChange} />
                  <TextField label={t.parstavjaVards ?? 'Pārstāvja vārds'} name="parstavjaVards" value={form.parstavjaVards} onChange={handleChange} />
                  <TextField label={t.parstavjaUzvards ?? 'Pārstāvja uzvārds'} name="parstavjaUzvards" value={form.parstavjaUzvards} onChange={handleChange} />
                  <div className="sm:col-span-2">
                    <TextField
                      label={t.parstavjaPersonasKods ?? 'Pārstāvja personas kods'}
                      name="parstavjaPersonasKods"
                      value={form.parstavjaPersonasKods}
                      onChange={handleChange}
                    />
                  </div>
                  <TextField label={t.epasts ?? 'E-pasts'} name="epasts" type="email" value={form.epasts} onChange={handleChange} />
                  <TextField
                    label={t.epastsApstiprinat ?? 'Apstipriniet e-pastu'}
                    name="epastsApstiprinat"
                    type="email"
                    value={form.epastsApstiprinat}
                    onChange={handleChange}
                  />
                  <TextField label={t.telefons ?? 'Telefona numurs'} name="telefons" type="tel" value={form.telefons} onChange={handleChange} />
                </div>
              )}

              {/* Publicēšana */}
              <fieldset>
                <legend className="text-white font-semibold mb-3">
                  {t.publicityLegend ?? 'Publiskošana sadaļā «Komanda & Biedri»'}
                </legend>
                <div className="space-y-3">
                  {[
                    {
                      value: 'publicet',
                      label: isFiziska
                        ? (t.publicityPublicet ?? 'Lai mans vārds un uzvārds ir publisks sadaļā «Biedri»')
                        : (t.publicityPublicetOrg ?? 'Lai mūsu nosaukums ir publisks sadaļā «Biedri»'),
                    },
                    {
                      value: 'cenzet',
                      label: isFiziska
                        ? (t.publicityCenzet ?? 'Cenzēt manu vārdu un uzvārdu sadaļā «Biedri»')
                        : (t.publicityCenzetOrg ?? 'Cenzēt mūsu nosaukumu sadaļā «Biedri»'),
                    },
                  ].map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-start gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-all duration-200 ${
                        form.publicity === opt.value
                          ? 'border-[#00d4ff]/60 bg-[#00d4ff]/5'
                          : 'border-white/10 bg-white/5 hover:border-white/20'
                      }`}
                    >
                      <input
                        type="radio"
                        name="publicity"
                        value={opt.value}
                        checked={form.publicity === opt.value}
                        onChange={handleChange}
                        className="accent-[#00d4ff] w-4 h-4 mt-0.5 flex-shrink-0"
                      />
                      <span className="text-gray-200 text-sm leading-relaxed">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Consent */}
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="consent"
                  checked={form.consent}
                  onChange={(e) => setForm((prev) => ({ ...prev, consent: e.target.checked }))}
                  required
                  className="accent-[#ff6b00] w-5 h-5 mt-0.5 flex-shrink-0"
                />
                <span className="text-gray-300 text-sm leading-relaxed">
                  {t.consent ??
                    'Apliecinu, ka sniegtā informācija ir patiesa un piekrītu, ka biedrība «Iespēju Sabiedrība» apstrādā manus datus biedra pieteikuma izvērtēšanai un saziņai.'}
                </span>
              </label>

              {/* Legal documents consent */}
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="consentLegal"
                  checked={form.consentLegal}
                  onChange={(e) => setForm((prev) => ({ ...prev, consentLegal: e.target.checked }))}
                  required
                  className="accent-[#ff6b00] w-5 h-5 mt-0.5 flex-shrink-0"
                />
                <span className="text-gray-300 text-sm leading-relaxed">
                  <LegalConsent />
                </span>
              </label>

              {/* Membership fee — shown only when configured */}
              {fee > 0 && (
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-5 py-4">
                  <span className="text-gray-300">{t.feeLabel ?? 'Biedra maksa'}</span>
                  <span className="text-2xl font-bold text-white">{fee} €</span>
                </div>
              )}

              {error && (
                <div className="flex items-start gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  <TriangleAlert className="w-5 h-5 flex-shrink-0 text-red-400 mt-0.5" />
                  <span className="leading-relaxed">{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-gradient-to-r from-[#ff6b00] to-[#ff6b00]/80 hover:from-[#ff6b00]/90 hover:to-[#ff6b00]/70 text-white font-semibold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-[#ff6b00]/40 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {submitting ? (
                  (t.submitting ?? 'Nosūta…')
                ) : (
                  <span className="flex flex-col items-center gap-2">
                    <span>{t.submit ?? 'Apmaksāt & Iestāties par biedru'}</span>
                    <PayMethodIcons />
                  </span>
                )}
              </button>
              {fee > 0 && (
                <p className="text-xs text-gray-400 text-center leading-relaxed">
                  {t.payRedirectNote ??
                    '*Aizpildot anketu, nākamajā solī uzreiz tiksiet novirzīts uz biedru naudas apmaksu.'}
                </p>
              )}
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
