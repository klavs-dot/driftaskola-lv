/**
 * Calendar date in Latvia (Europe/Riga), independent of the server time zone.
 *
 * Vercel functions run in UTC, so `new Date().toISOString()` or `getDate()`
 * would put documents issued between midnight and 02:00/03:00 Riga time on the
 * previous day. Invoice numbers (DDMMGG-N) and document dates use this instead.
 */

const rigaDateFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Riga',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export type RigaDateParts = { year: string; month: string; day: string };

export function rigaDateParts(date: Date = new Date()): RigaDateParts {
  const parts: Partial<RigaDateParts> = {};
  for (const part of rigaDateFormat.formatToParts(date)) {
    if (part.type === 'year' || part.type === 'month' || part.type === 'day') {
      parts[part.type] = part.value;
    }
  }
  if (!parts.year || !parts.month || !parts.day) {
    throw new Error('Could not resolve the Riga calendar date');
  }
  return parts as RigaDateParts;
}

/** "YYYY-MM-DD" for the given moment in Riga. */
export function rigaDateISO(date: Date = new Date()): string {
  const { year, month, day } = rigaDateParts(date);
  return `${year}-${month}-${day}`;
}

const rigaHourFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Riga',
  hour: '2-digit',
  hourCycle: 'h23',
});

/**
 * The moment a Riga calendar day ("YYYY-MM-DD") starts, or `null` for an
 * invalid date. Riga changes clocks at 03:00/04:00, so midnight is unambiguous
 * and is either +02:00 (winter) or +03:00 (summer).
 */
export function rigaDayStart(dateISO: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return null;
  for (const offset of ['+02:00', '+03:00']) {
    const candidate = new Date(`${dateISO}T00:00:00${offset}`);
    if (Number.isNaN(candidate.getTime())) return null;
    if (rigaDateISO(candidate) === dateISO && Number(rigaHourFormat.format(candidate)) === 0) {
      return candidate;
    }
  }
  return null;
}

/** The moment the Riga calendar day after `dateISO` starts (exclusive end bound). */
export function rigaNextDayStart(dateISO: string): Date | null {
  const start = rigaDayStart(dateISO);
  if (!start) return null;
  const [y, m, d] = dateISO.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return rigaDayStart(next.toISOString().slice(0, 10));
}
