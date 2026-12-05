import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb, isDbConfigured } from '@/lib/db';
import { donations, payments } from '@/lib/db/schema';
import { isSebConfigured, createSebPayment } from '@/lib/seb';

/**
 * Donation flow. Creates a donation record + (when SEB is configured) a hosted
 * SEB payment, returning the checkout URL to redirect the donor to. The SEB
 * webhook marks the donation paid and e-mails a ziedojuma kvīts (receipt).
 */

export const dynamic = 'force-dynamic';

const SITE_URL = (process.env.SITE_URL || 'https://www.driftaskola.lv').replace(/\/$/, '');

type Body = {
  amountCents?: number;
  amountEur?: number;
  email?: string;
  donorName?: string;
  message?: string;
};

export async function POST(request: NextRequest) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Datu bāze vēl nav pieslēgta — ziedojumus pagaidām nevar pieņemt.' },
      { status: 503 }
    );
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: 'Nederīgs pieprasījums.' }, { status: 400 });
  }

  // Amount in integer cents (accept amountCents or amountEur).
  let cents = 0;
  if (typeof body.amountCents === 'number') cents = Math.round(body.amountCents);
  else if (typeof body.amountEur === 'number') cents = Math.round(body.amountEur * 100);
  if (!Number.isFinite(cents) || cents < 100) {
    return NextResponse.json({ ok: false, error: 'Norādi ziedojuma summu (vismaz 1 €).' }, { status: 400 });
  }
  if (cents > 1_000_000) {
    return NextResponse.json({ ok: false, error: 'Summa ir pārāk liela.' }, { status: 400 });
  }

  const email = (body.email || '').trim();
  if (!email || !email.includes('@')) {
    return NextResponse.json(
      { ok: false, error: 'Norādi derīgu e-pastu (uz to nosūtīsim ziedojuma kvīti).' },
      { status: 400 }
    );
  }
  const donorName = (body.donorName || '').trim() || null;
  const message = (body.message || '').trim() || null;

  try {
    const db = getDb();
    const [don] = await db
      .insert(donations)
      .values({ amountCents: cents, donorName, email, message, status: 'pending', provider: 'seb' })
      .returning({ id: donations.id });

    if (isSebConfigured()) {
      try {
        const [pay] = await db
          .insert(payments)
          .values({
            donationId: don.id,
            provider: 'seb',
            amountCents: cents,
            currency: 'EUR',
            status: 'pending',
            reference: don.id,
          })
          .returning({ id: payments.id });

        const fwd = request.headers.get('x-forwarded-for');
        const customerIp = fwd ? fwd.split(',')[0].trim() : undefined;

        const payment = await createSebPayment({
          reference: pay.id,
          amountCents: cents,
          email,
          customerUrl: `${SITE_URL}/ziedot?status=return`,
          customerIp,
          locale: 'lv',
        });

        await db
          .update(payments)
          .set({ providerPurchaseId: payment.payment_reference, checkoutUrl: payment.payment_link, updatedAt: new Date() })
          .where(eq(payments.id, pay.id));
        await db
          .update(donations)
          .set({ providerPurchaseId: payment.payment_reference, checkoutUrl: payment.payment_link })
          .where(eq(donations.id, don.id));

        return NextResponse.json({ ok: true, donationId: don.id, checkoutUrl: payment.payment_link });
      } catch (payErr) {
        console.error('SEB donation payment failed:', payErr);
        return NextResponse.json(
          { ok: false, error: 'Neizdevās izveidot maksājumu. Mēģini vēlreiz vai sazinies ar mums.' },
          { status: 502 }
        );
      }
    }

    // Interim (SEB not configured): donation saved as `pending`.
    return NextResponse.json({ ok: true, donationId: don.id });
  } catch (err) {
    console.error('ziedot insert failed:', err);
    return NextResponse.json({ ok: false, error: 'Neizdevās saglabāt ziedojumu. Mēģini vēlreiz.' }, { status: 500 });
  }
}
