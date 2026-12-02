'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type ScanResult = 'valid' | 'already' | 'unpaid' | 'notfound';

interface Registration {
  name: string | null;
  type: 'car' | 'visitor';
  eventLabel: string | null;
  partySize: number;
  status: 'pending' | 'paid' | 'cancelled';
  checkedInAt: string | null;
}

interface CheckinResponse {
  ok: boolean;
  result?: ScanResult;
  registration?: Registration;
  error?: string;
}

// Minimal shape of the html5-qrcode instance we use (avoids a hard type import).
interface QrScanner {
  start: (
    cameraConfig: { facingMode: string },
    config: { fps: number; qrbox: number },
    onSuccess: (decodedText: string) => void,
    onError: ((errorMessage: string) => void) | undefined
  ) => Promise<void>;
  stop: () => Promise<void>;
  clear: () => void;
}

const RESCAN_COOLDOWN_MS = 4000;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function extractToken(decodedText: string): string {
  const text = decodedText.trim();
  if (!text.includes('/')) return text;
  const segments = text.split('/').filter(Boolean);
  return segments[segments.length - 1] || text;
}

function formatRiga(value: string): string {
  const d = new Date(value);
  return new Intl.DateTimeFormat('lv-LV', {
    timeZone: 'Europe/Riga',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

/* ------------------------------------------------------------------ */
/* Password gate                                                            */
/* ------------------------------------------------------------------ */

function PasswordForm({
  onSubmit,
  error,
  submitting,
}: {
  onSubmit: (password: string) => void;
  error: string | null;
  submitting: boolean;
}) {
  const [value, setValue] = useState('');

  return (
    <main className="min-h-screen bg-[#050508] text-white flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center leading-none mb-8 select-none">
          <span className="block text-xs font-semibold tracking-[0.35em] text-orange-500">
            DRIFTA
          </span>
          <span className="block text-xs font-semibold tracking-[0.35em] text-white">SKOLA</span>
        </div>
        <form
          method="post"
          action="/api/ticket/checkin"
          onSubmit={(e) => {
            e.preventDefault();
            if (!submitting && value.length >= 16) onSubmit(value);
          }}
          className="rounded-2xl border border-white/10 bg-[#0a0a0f]/80 p-6 space-y-5"
        >
          <div>
            <h1 className="text-xl font-bold mb-1">Skeneris</h1>
            <p className="text-sm text-gray-400">Ievadi paroli, lai sāktu biļešu skenēšanu.</p>
          </div>
          <input
            type="password"
            autoComplete="current-password"
            aria-label="Skenera parole"
            minLength={16}
            required
            disabled={submitting}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Skenera parole"
            className="w-full px-4 py-4 text-center text-2xl tracking-widest bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
          />
          {error && (
            <p role="alert" className="text-center text-sm text-red-300 font-medium">{error}</p>
          )}
          <button
            type="submit"
            disabled={submitting || value.length < 16}
            className="w-full py-4 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-500/90 hover:to-orange-600/90 text-white font-bold text-lg rounded-xl transition-all active:scale-95 disabled:opacity-50"
          >
            {submitting ? 'Pārbauda paroli…' : 'Sākt'}
          </button>
        </form>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Result panel                                                        */
/* ------------------------------------------------------------------ */

function ResultPanel({
  result,
  registration,
  onNext,
}: {
  result: ScanResult;
  registration?: Registration;
  onNext: () => void;
}) {
  const config = {
    valid: {
      wrap: 'bg-green-600',
      title: '✓ DERĪGS',
    },
    already: {
      wrap: 'bg-amber-500',
      title: 'JAU REĢISTRĒTS',
    },
    unpaid: {
      wrap: 'bg-red-600',
      title: 'NAV APMAKSĀTS',
    },
    notfound: {
      wrap: 'bg-red-600',
      title: 'BIĻETE NAV ATRASTA',
    },
  }[result];

  return (
    <main className={`min-h-screen ${config.wrap} text-white flex flex-col px-5 py-8`}>
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <h1 className="text-5xl font-black tracking-tight mb-6">{config.title}</h1>

        {registration && (
          <div className="space-y-2 text-white/95">
            {registration.name && (
              <p className="text-3xl font-bold">{registration.name}</p>
            )}
            {result !== 'unpaid' && (
              <p className="text-2xl font-semibold">
                Personu skaits: {registration.partySize}
              </p>
            )}
            {registration.eventLabel && (
              <p className="text-xl text-white/90">{registration.eventLabel}</p>
            )}
            {result === 'valid' && (
              <p className="text-lg text-white/90 pt-2">Reģistrēts iekšā</p>
            )}
            {result === 'already' && registration.checkedInAt && (
              <p className="text-lg text-white/90 pt-2">
                {formatRiga(registration.checkedInAt)}
              </p>
            )}
            {result === 'unpaid' && (
              <p className="text-xl text-white/90 pt-2">Statuss: {registration.status}</p>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onNext}
        className="w-full py-5 bg-black/25 hover:bg-black/35 text-white font-bold text-xl rounded-2xl transition-all active:scale-95"
      >
        Skenēt nākamo
      </button>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Scanner                                                             */
/* ------------------------------------------------------------------ */

export default function Scanner() {
  const [unlocked, setUnlocked] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  const [result, setResult] = useState<ScanResult | null>(null);
  const [registration, setRegistration] = useState<Registration | undefined>(undefined);
  const [scanError, setScanError] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualToken, setManualToken] = useState('');
  const [checking, setChecking] = useState(false);
  const [cameraCycle, setCameraCycle] = useState(0);

  const scannerRef = useRef<QrScanner | null>(null);
  const busyRef = useRef(false);
  const lastScanRef = useRef<{ token: string; at: number } | null>(null);
  const passwordRef = useRef<string | null>(null);

  useEffect(() => {
    sessionStorage.removeItem('scanner_pin');
  }, []);

  async function handleUnlock(password: string) {
    setUnlocking(true);
    setPasswordError(null);
    try {
      const response = await fetch('/api/ticket/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unlock', password }),
      });
      const data: CheckinResponse = await response.json();

      if (!response.ok || !data.ok) {
        setPasswordError(data.error || 'Neizdevās atbloķēt skeneri.');
        return;
      }

      passwordRef.current = password;
      setUnlocked(true);
    } catch {
      setPasswordError('Savienojuma kļūda. Mēģini vēlreiz.');
    } finally {
      setUnlocking(false);
    }
  }

  const lockScanner = useCallback(() => {
    passwordRef.current = null;
    setUnlocked(false);
    setPasswordError('Nepareiza skenera parole.');
  }, []);

  const stopCamera = useCallback(async () => {
    const scanner = scannerRef.current;
    scannerRef.current = null;
    if (!scanner) return;
    try {
      await scanner.stop();
      scanner.clear();
    } catch {
      /* already stopped */
    }
  }, []);

  const submitToken = useCallback(
    async (token: string) => {
      const password = passwordRef.current;
      if (!token || !password) return;
      setChecking(true);
      setScanError(null);
      try {
        const res = await fetch('/api/ticket/checkin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, password }),
        });

        if (res.status === 401) {
          lockScanner();
          return;
        }

        const data: CheckinResponse = await res.json();

        if (!res.ok || !data.ok || !data.result) {
          setScanError(data.error || 'Neizdevās pārbaudīt biļeti. Mēģini vēlreiz.');
          setCameraCycle((cycle) => cycle + 1);
          return;
        }

        setRegistration(data.registration);
        setResult(data.result);
      } catch {
        setScanError('Savienojuma kļūda. Mēģini vēlreiz.');
        setCameraCycle((cycle) => cycle + 1);
      } finally {
        setChecking(false);
        busyRef.current = false;
      }
    },
    [lockScanner]
  );

  const onScan = useCallback(
    async (decodedText: string) => {
      if (busyRef.current) return;
      const token = extractToken(decodedText);
      if (!token) return;

      // Ignore rapid re-scans of the same token.
      const last = lastScanRef.current;
      const now = Date.now();
      if (last && last.token === token && now - last.at < RESCAN_COOLDOWN_MS) {
        return;
      }
      lastScanRef.current = { token, at: now };
      busyRef.current = true;

      await stopCamera();
      await submitToken(token);
    },
    [stopCamera, submitToken]
  );

  // Start / stop the camera based on gate + result state.
  useEffect(() => {
    // Only run the camera when authenticated and no result is showing.
    if (!unlocked || result !== null) return;

    let cancelled = false;

    (async () => {
      try {
        setCameraError(null);
        const { Html5Qrcode } = await import('html5-qrcode');
        if (cancelled) return;
        const scanner = new Html5Qrcode('qr-reader') as unknown as QrScanner;
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: 250 },
          (decodedText) => {
            void onScan(decodedText);
          },
          undefined
        );
        if (cancelled) {
          // Component unmounted / state changed mid-start: tear down.
          await stopCamera();
        }
      } catch {
        if (!cancelled) {
          setCameraError(
            'Nevar piekļūt kamerai. Atļauj kameras lietošanu vai izmanto manuālo ievadi.'
          );
        }
      }
    })();

    return () => {
      cancelled = true;
      void stopCamera();
    };
  }, [unlocked, result, onScan, stopCamera, cameraCycle]);

  const handleNext = useCallback(() => {
    setResult(null);
    setRegistration(undefined);
    setScanError(null);
    busyRef.current = false;
    lastScanRef.current = null;
  }, []);

  if (!unlocked) {
    return <PasswordForm onSubmit={handleUnlock} error={passwordError} submitting={unlocking} />;
  }

  if (result !== null) {
    return <ResultPanel result={result} registration={registration} onNext={handleNext} />;
  }

  return (
    <main className="min-h-screen bg-[#050508] text-white flex flex-col px-4 py-6">
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col">
        <div className="text-center leading-none mb-5 select-none">
          <span className="block text-xs font-semibold tracking-[0.35em] text-orange-500">
            DRIFTA
          </span>
          <span className="block text-xs font-semibold tracking-[0.35em] text-white">SKOLA</span>
        </div>

        <h1 className="text-2xl font-bold text-center mb-1">Skeneris</h1>
        <p className="text-sm text-gray-400 text-center mb-5">
          Pavērs kameru pret biļetes QR kodu.
        </p>

        {/* Camera viewport */}
        <div className="rounded-2xl overflow-hidden border border-white/10 bg-black aspect-square mb-4">
          <div id="qr-reader" className="w-full h-full" />
        </div>

        {checking && (
          <p className="text-center text-orange-400 font-medium mb-4">Pārbauda biļeti…</p>
        )}

        {cameraError && (
          <div className="mb-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {cameraError}
          </div>
        )}

        {scanError && (
          <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {scanError}
          </div>
        )}

        {/* Manual fallback */}
        <div className="mt-auto pt-4 border-t border-white/10">
          <p className="text-sm text-gray-400 mb-2">Manuālā ievade (ja kamera nedarbojas):</p>
          <form
            method="post"
            onSubmit={(e) => {
              e.preventDefault();
              const token = extractToken(manualToken);
              if (!token || busyRef.current) return;
              busyRef.current = true;
              void (async () => {
                await stopCamera();
                await submitToken(token);
              })();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="Biļetes kods"
              className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
            />
            <button
              type="submit"
              disabled={checking || !manualToken.trim()}
              className="px-5 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100"
            >
              Pārbaudīt
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
