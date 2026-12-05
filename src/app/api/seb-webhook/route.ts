import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb, isDbConfigured } from '@/lib/db';
import { payments, registrations, members, donations } from '@/lib/db/schema';
import {
  isSebConfigured,
  getSebPaymentStatus,
  isSebPaid,
  isSebFailed,
  isSebCancelled,
} from '@/lib/seb';
import { issueDocumentsForPaidPayment } from '@/lib/invoice/issue';

export const dynamic = 'force-dynamic';

// SEB / EveryPay server-to-server payment notification.
// EveryPay POSTs here (the Callback URL is configured in the merchant portal)
// when a payment changes state, and also appends `payment_reference` when
// redirecting the customer back. We NEVER trust the payload — we take the
// payment_reference and re-fetch the authoritative status via the API before
// marking anything paid.
async function handle(request: NextRequest): Promise<NextResponse> {
  if (!isDbConfigured() || !isSebConfigured()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  // payment_reference may arrive as a query param, JSON body, or form body.
  let ref = request.nextUrl.searchParams.get('payment_reference');
  if (!ref) {
    const raw = await request.text().catch(() => '');
    if (raw) {
      try {
        const j = JSON.parse(raw) as { payment_reference?: string };
        ref = j.payment_reference ?? null;
      } catch {
        ref = new URLSearchParams(raw).get('payment_reference');
      }
    }
  }
  if (!ref) {
    return NextResponse.json({ ok: false, error: 'no payment_reference' }, { status: 400 });
  }

  try {
    const state = await getSebPaymentStatus(ref);
    const db = getDb();

    const [pay] = await db
      .select()
      .from(payments)
      .where(eq(payments.providerPurchaseId, ref))
      .limit(1);

    if (!pay) {
      return NextResponse.json({ ok: false, error: 'unknown payment' }, { status: 404 });
    }

    const now = new Date();
    if (isSebPaid(state)) {
      await db
        .update(payments)
        .set({ status: 'paid', paidAt: now, updatedAt: now })
        .where(eq(payments.id, pay.id));
      if (pay.registrationId) {
        await db
          .update(registrations)
          .set({ status: 'paid' })
          .where(eq(registrations.id, pay.registrationId));
      }
      // Membership payment → approve the member so they appear in the public
      // "Atbalsta biedri" list.
      if (pay.memberId) {
        await db
          .update(members)
          .set({ status: 'supporter', updatedAt: now })
          .where(eq(members.id, pay.memberId));
      }
      // Donation → mark it paid (the receipt is e-mailed below).
      if (pay.donationId) {
        await db
          .update(donations)
          .set({ status: 'paid', paidAt: now })
          .where(eq(donations.id, pay.donationId));
      }
      // Invoice is generated only AFTER a successful payment: record its number
      // and e-mail the receipt (+ ticket for trainings). Best-effort — never
      // fail the webhook because of document/e-mail generation.
      try {
        await issueDocumentsForPaidPayment(pay);
      } catch (issueErr) {
        console.error('issueDocumentsForPaidPayment failed:', issueErr);
      }
    } else if (isSebFailed(state)) {
      await db
        .update(payments)
        .set({ status: 'failed', updatedAt: now })
        .where(eq(payments.id, pay.id));
    } else if (isSebCancelled(state)) {
      await db
        .update(payments)
        .set({ status: 'cancelled', updatedAt: now })
        .where(eq(payments.id, pay.id));
    }

    // Always 200 so EveryPay doesn't keep retrying a callback we've processed.
    return NextResponse.json({ ok: true, state });
  } catch (err) {
    console.error('seb-webhook error:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  return handle(request);
}

export async function GET(request: NextRequest) {
  return handle(request);
}
