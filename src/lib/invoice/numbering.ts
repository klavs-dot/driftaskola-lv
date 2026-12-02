import { like, eq, and, ne, notLike } from 'drizzle-orm';
import { getDb, schema } from '@/lib/db';
import { rigaDateParts } from '@/lib/rigaDate';

/**
 * Sequential, persisted invoice numbering in the form DDMMGG-N
 * (day, month, 2-digit year, and a per-day running counter), e.g. 040626-1.
 *
 * Numbers are PERSISTED in the `invoices` table so the sequence is stable:
 *  - Re-downloading an invoice for the same registration/member reuses its
 *    existing number (an invoice is issued once).
 *  - A new entity gets the next free number for today.
 * The `invoices.number` UNIQUE constraint guards against races (we retry).
 */

// The day is taken in Riga time — the server (Vercel) runs in UTC.
function todayPrefix(d = new Date()): string {
  const { year, month, day } = rigaDateParts(d);
  return `${day}${month}${year.slice(-2)}`;
}

export type InvoiceRef = {
  registrationId?: string | null;
  memberId?: string | null;
  donationId?: string | null;
  paymentId?: string | null;
  recipientName?: string | null;
  recipientEmail?: string | null;
  amountCents: number;
  paid?: boolean;
};

export async function getOrCreateInvoiceNumber(ref: InvoiceRef): Promise<string> {
  const db = getDb();

  // 1) Reuse an existing (non-cancelled) invoice for the same entity.
  if (ref.registrationId) {
    const ex = await db
      .select()
      .from(schema.invoices)
      .where(
        and(
          eq(schema.invoices.registrationId, ref.registrationId),
          notLike(schema.invoices.number, 'K%'),
          ne(schema.invoices.status, 'cancelled')
        )
      )
      .limit(1);
    if (ex[0]) return ex[0].number;
  } else if (ref.memberId) {
    const ex = await db
      .select()
      .from(schema.invoices)
      .where(
        and(
          eq(schema.invoices.memberId, ref.memberId),
          notLike(schema.invoices.number, 'K%'),
          ne(schema.invoices.status, 'cancelled')
        )
      )
      .limit(1);
    if (ex[0]) return ex[0].number;
  } else if (ref.donationId) {
    const ex = await db
      .select()
      .from(schema.invoices)
      .where(
        and(
          eq(schema.invoices.donationId, ref.donationId),
          notLike(schema.invoices.number, 'K%'),
          ne(schema.invoices.status, 'cancelled')
        )
      )
      .limit(1);
    if (ex[0]) return ex[0].number;
  }

  // 2) Assign the next DDMMGG-N for today, persisting it. Retry on collision.
  const prefix = todayPrefix();
  for (let attempt = 0; attempt < 25; attempt++) {
    const rows = await db
      .select({ number: schema.invoices.number })
      .from(schema.invoices)
      .where(like(schema.invoices.number, `${prefix}-%`));
    let maxN = 0;
    for (const r of rows) {
      const m = /-(\d+)$/.exec(r.number);
      if (m) maxN = Math.max(maxN, parseInt(m[1], 10));
    }
    const number = `${prefix}-${maxN + 1}`;
    try {
      await db.insert(schema.invoices).values({
        number,
        registrationId: ref.registrationId ?? null,
        memberId: ref.memberId ?? null,
        donationId: ref.donationId ?? null,
        paymentId: ref.paymentId ?? null,
        recipientName: ref.recipientName ?? null,
        recipientEmail: ref.recipientEmail ?? null,
        amountCents: ref.amountCents,
        status: ref.paid ? 'paid' : 'issued',
        issuedAt: new Date(),
      });
      return number;
    } catch {
      // Likely a UNIQUE collision on `number` from a concurrent issue — recompute.
      continue;
    }
  }
  throw new Error('Neizdevās piešķirt rēķina numuru.');
}

/**
 * Sequential, persisted CREDIT-NOTE numbering: a separate `K`-prefixed series
 * (KDDMMGG-N, e.g. K090626-1) so credit notes never collide with invoices and
 * are easy to tell apart for accounting. Reused per entity (one credit note per
 * registration/member); a fresh number is assigned otherwise.
 */
export async function getOrCreateCreditNoteNumber(ref: InvoiceRef): Promise<string> {
  const db = getDb();

  // 1) Reuse an existing (non-cancelled) credit note for the same entity.
  if (ref.registrationId) {
    const ex = await db
      .select()
      .from(schema.invoices)
      .where(
        and(
          eq(schema.invoices.registrationId, ref.registrationId),
          like(schema.invoices.number, 'K%'),
          ne(schema.invoices.status, 'cancelled')
        )
      )
      .limit(1);
    if (ex[0]) return ex[0].number;
  } else if (ref.memberId) {
    const ex = await db
      .select()
      .from(schema.invoices)
      .where(
        and(
          eq(schema.invoices.memberId, ref.memberId),
          like(schema.invoices.number, 'K%'),
          ne(schema.invoices.status, 'cancelled')
        )
      )
      .limit(1);
    if (ex[0]) return ex[0].number;
  }

  // 2) Assign the next KDDMMGG-N for today, persisting it. Retry on collision.
  const prefix = `K${todayPrefix()}`;
  for (let attempt = 0; attempt < 25; attempt++) {
    const rows = await db
      .select({ number: schema.invoices.number })
      .from(schema.invoices)
      .where(like(schema.invoices.number, `${prefix}-%`));
    let maxN = 0;
    for (const r of rows) {
      const m = /-(\d+)$/.exec(r.number);
      if (m) maxN = Math.max(maxN, parseInt(m[1], 10));
    }
    const number = `${prefix}-${maxN + 1}`;
    try {
      await db.insert(schema.invoices).values({
        number,
        registrationId: ref.registrationId ?? null,
        memberId: ref.memberId ?? null,
        donationId: ref.donationId ?? null,
        paymentId: ref.paymentId ?? null,
        recipientName: ref.recipientName ?? null,
        recipientEmail: ref.recipientEmail ?? null,
        amountCents: ref.amountCents,
        status: 'issued',
        issuedAt: new Date(),
      });
      return number;
    } catch {
      continue;
    }
  }
  throw new Error('Neizdevās piešķirt kredītrēķina numuru.');
}

/** The stored invoice row for a number (its recipient snapshot is the accounting record). */
export async function getInvoiceByNumber(number: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(schema.invoices)
    .where(eq(schema.invoices.number, number))
    .limit(1);
  return row ?? null;
}
