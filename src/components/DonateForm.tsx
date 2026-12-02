'use client';

import { useState, useEffect } from 'react';
import { Heart, CheckCircle2 } from 'lucide-react';
import { useContent } from '@/components/ContentProvider';
import PayMethodIcons from '@/components/PayMethodIcons';
import Honeypot from '@/components/Honeypot';
import { localizedHref } from '@/i18n/config';

const D = {
  heading: 'Ziedot',
  p1: 'Biedrība “Iespēju Sabiedrība” ir Latvijas Republikas apstiprināta sabiedriskā labuma organizācija, kas ar pateicību pieņem ziedojumus un atbalstu mūsu mērķu īstenošanai.',
  p2: 'Ar Jūsu atbalstu mēs varam veidot iekļaujošāku, atbildīgāku un cilvēcīgāku sabiedrību caur driftu un autosportu, palīdzot cilvēkiem attīstīties, iesaistīties un saskatīt iespējas tur, kur citi redz šķēršļus.',
  amountLabel: 'Ziedojuma summa (EUR)',
  amountPlaceholder: 'Ievadi summu, ko vēlies ziedot',
  emailLabel: 'E-pasts (uz to nosūtīsim ziedojuma kvīti)',
  nameLabel: 'Vārds (neobligāti)',
  messageLabel: 'Ziņa, mērķis vai novēlējums (neobligāti)',
  messagePlaceholder: 'Piem., kam novēli savu atbalstu…',
  button: 'Ziedot',
  privacyPre: 'Veicot ziedojumu, piekrīti ',
  privacyLink: 'privātuma politikai',
  privacyPost: '.',
  thanksTitle: 'Paldies par ziedojumu!',
  thanksText:
    'Tavs ziedojums ir saņemts. Ziedojuma kvīti nosūtīsim uz norādīto e-pastu. Tavs atbalsts palīdz mums veidot iekļaujošāku vidi caur driftu un autosportu.',
  errAmount: 'Norādi ziedojuma summu (vismaz 1 €).',
  errEmail: 'Norādi derīgu e-pastu.',
  errGeneric: 'Neizdevās. Mēģini vēlreiz vai sazinies ar mums.',
};

export default function DonateForm() {
  const { content, locale } = useContent();
  const z = (content?.ziedot ?? {}) as Record<string, unknown>;
  const t = (k: keyof typeof D): string => (typeof z[k] === 'string' ? (z[k] as string) : D[k]);
  const presets: number[] = Array.isArray(z.presets) && (z.presets as number[]).length ? (z.presets as number[]) : [10, 20, 50, 100, 500];
  const privacyHref = localizedHref('/privatuma-politika', locale);

  const [amount, setAmount] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [hp, setHp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [thanks, setThanks] = useState(false);

  // Thank-you state after returning from the SEB checkout.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('status') === 'return' || sp.has('payment_reference') || sp.has('order_reference')) {
      setThanks(true);
      window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const amountNum = parseFloat((amount || '').replace(',', '.'));
  const validAmount = Number.isFinite(amountNum) && amountNum >= 1;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validAmount) {
      setError(t('errAmount'));
      return;
    }
    if (!email.includes('@')) {
      setError(t('errEmail'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/ziedot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountCents: Math.round(amountNum * 100),
          locale,
          email: email.trim(),
          donorName: name.trim(),
          message: message.trim(),
          hp,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      if (res.ok && data.ok) {
        setThanks(true);
        return;
      }
      setError(data.error || t('errGeneric'));
    } catch {
      setError(t('errGeneric'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/40 p-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent';

  return (
    <section id="ziedot" className="relative py-20 px-4 md:px-8 lg:px-12 section-gradient">
      <div className="max-w-3xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#ff6b00] to-[#ff8a33] mb-5">
            <Heart className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold gradient-text inline-block">{t('heading')}</h1>
        </div>

        {/* Intro text */}
        <div className="space-y-4 text-gray-300 leading-relaxed text-center md:text-lg mb-10">
          <p>{t('p1')}</p>
          <p>{t('p2')}</p>
        </div>

        {thanks ? (
          <div className="glass-card border border-orange-500/30 rounded-2xl p-8 md:p-10 text-center bg-gradient-to-br from-orange-500/10 to-transparent">
            <CheckCircle2 className="w-14 h-14 text-orange-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-3">{t('thanksTitle')} 🧡</h2>
            <p className="text-gray-300 leading-relaxed">{t('thanksText')}</p>
          </div>
        ) : (
          <form
            onSubmit={submit}
            className="glass-card border border-white/10 rounded-2xl p-6 md:p-8 bg-gradient-to-br from-white/5 to-transparent space-y-6"
          >
            <Honeypot value={hp} onChange={setHp} />
            {/* Amount — free input on top (no default), quick-amount chips below */}
            <div>
              <label className="block text-sm font-semibold text-orange-400 mb-2">{t('amountLabel')}</label>
              <div className="relative mb-3">
                <input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`${inputCls} pr-12 text-lg`}
                  placeholder={t('amountPlaceholder')}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 font-semibold">€</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {presets.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAmount(String(p))}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      amount === String(p)
                        ? 'bg-orange-500 border-orange-500 text-white'
                        : 'bg-white/5 border-white/10 text-white/70 hover:border-orange-500/50 hover:text-white'
                    }`}
                  >
                    {p} €
                  </button>
                ))}
              </div>
            </div>

            {/* Email + name */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-orange-400 mb-2">{t('emailLabel')}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                  placeholder="vards@epasts.lv"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-orange-400 mb-2">{t('nameLabel')}</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                  placeholder="Vārds Uzvārds"
                />
              </div>
            </div>

            {/* Message — directly above the Ziedot button */}
            <div>
              <label className="block text-sm font-semibold text-orange-400 mb-2">{t('messageLabel')}</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className={`${inputCls} resize-none`}
                placeholder={t('messagePlaceholder')}
              />
            </div>

            {error && (
              <p className="text-red-300 text-sm bg-red-500/10 border border-red-500/30 rounded-lg p-3">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting || !validAmount}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-[#ff6b00] to-[#ff8a33] hover:from-[#ff6b00]/90 hover:to-[#ff8a33]/90 text-white font-bold text-lg rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-[#ff6b00]/40 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  …
                </>
              ) : (
                <span className="flex flex-col items-center gap-2">
                  <span className="inline-flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    {t('button')} {validAmount ? `${amountNum.toLocaleString('lv-LV')} €` : ''}
                  </span>
                  <PayMethodIcons />
                </span>
              )}
            </button>

            <p className="text-xs text-gray-400 text-center">
              {t('privacyPre')}
              <a href={privacyHref} target="_blank" rel="noopener noreferrer" className="text-[#00d4ff] hover:underline">
                {t('privacyLink')}
              </a>
              {t('privacyPost')}
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
