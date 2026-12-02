import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb, isDbConfigured } from '@/lib/db';
import { donations, payments } from '@/lib/db/schema';
import { isSebConfigured, createSebPayment } from '@/lib/seb';
import {
  FIELD_LIMITS,
  FormInputError,
  HONEYPOT_ERROR,
  isHoneypotFilled,
  isSingleEmail,
  readFormBody,
  textField,
} from '@/lib/formInput';
import { paymentReturnUrl, requestLocale } from '@/lib/paymentReturn';
import { DONATION_LIMIT, clientIp, consumeRateLimit, tooManyRequests } from '@/lib/rateLimit';

/**
 * Donation flow. Creates a donation record + (when SEB is configured) a hosted
 * SEB payment, returning the checkout URL to redirect the donor to. The SEB
 * webhook marks the donation paid and e-mails a ziedojuma kvīts (receipt).
 */

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Datu bāze vēl nav pieslēgta — ziedojumus pagaidām nevar pieņemt.' },
      { status: 503 }
    );
  }

  const retryAfter = consumeRateLimit(DONATION_LIMIT, clientIp(request));
  if (retryAfter) return tooManyRequests(retryAfter, { ok: false });

  // Public endpoint: bounded body, typed fields and length limits.
  let body: Record<string, unknown>;
  let email: string;
  let donorNameInput: string;
  let messageInput: string;
  try {
    body = await readFormBody(request);
    if (isHoneypotFilled(body)) {
      return NextResponse.json({ ok: false, error: HONEYPOT_ERROR }, { status: 400 });
    }
    email = textField(body.email, FIELD_LIMITS.email);
    donorNameInput = textField(body.donorName, FIELD_LIMITS.name);
    messageInput = textField(body.message, FIELD_LIMITS.message);
  } catch (error) {
    if (error instanceof FormInputError) {
      return NextResponse.json({ ok: false, error: error.message }, { status: error.status });
    }
    throw error;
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

  if (!isSingleEmail(email)) {
    return NextResponse.json(
      { ok: false, error: 'Norādi derīgu e-pastu (uz to nosūtīsim ziedojuma kvīti).' },
      { status: 400 }
    );
  }
  const donorName = donorNameInput || null;
  const message = messageInput || null;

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
          customerUrl: paymentReturnUrl('/ziedot', requestLocale(body.locale)),
          customerIp,
          locale: requestLocale(body.locale),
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
