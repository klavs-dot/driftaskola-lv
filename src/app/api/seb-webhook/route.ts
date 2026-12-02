import { NextRequest, NextResponse } from 'next/server';
import { and, eq, ne } from 'drizzle-orm';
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
import { ANONYMIZED_MEMBER_NAME } from '@/lib/members';

export const dynamic = 'force-dynamic';

// EveryPay callbacks are tiny; anything larger is not a payment notification.
const MAX_CALLBACK_BYTES = 16 * 1024;
const MAX_REFERENCE_LENGTH = 256;

async function readPaymentReference(request: NextRequest): Promise<string | null> {
  const fromQuery = request.nextUrl.searchParams.get('payment_reference');
  if (fromQuery) return fromQuery;

  const declared = Number(request.headers.get('content-length') || 0);
  if (declared > MAX_CALLBACK_BYTES) return null;
  const raw = await request.text().catch(() => '');
  if (!raw || raw.length > MAX_CALLBACK_BYTES) return null;

  try {
    const json = JSON.parse(raw) as { payment_reference?: unknown };
    return typeof json.payment_reference === 'string' ? json.payment_reference : null;
  } catch {
    return new URLSearchParams(raw).get('payment_reference');
  }
}

// SEB / EveryPay server-to-server payment notification.
// EveryPay POSTs here (the Callback URL is configured in the merchant portal)
// when a payment changes state, and also appends `payment_reference` when
// redirecting the customer back. We NEVER trust the payload — we take the
// payment_reference and re-fetch the authoritative status via the API before
// marking anything paid.
//
// The handler is idempotent: EveryPay retries callbacks and anyone can replay
// a known payment_reference, so the linked registration / member / donation is
// updated and the receipt e-mailed only by the request that actually moves the
// payment to `paid`. A paid payment is never downgraded by a later callback.
async function handle(request: NextRequest): Promise<NextResponse> {
  if (!isDbConfigured() || !isSebConfigured()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const ref = await readPaymentReference(request);
  if (!ref || ref.length > MAX_REFERENCE_LENGTH) {
    return NextResponse.json({ ok: false, error: 'no payment_reference' }, { status: 400 });
  }

  try {
    const db = getDb();

    // Only payments we created can be processed — check before calling EveryPay.
    const [pay] = await db
      .select()
      .from(payments)
      .where(eq(payments.providerPurchaseId, ref))
      .limit(1);

    if (!pay) {
      return NextResponse.json({ ok: false, error: 'unknown payment' }, { status: 404 });
    }

    const state = await getSebPaymentStatus(ref);
    const now = new Date();

    if (isSebPaid(state)) {
      // Atomic transition: concurrent or repeated callbacks cannot both win.
      const [transitioned] = await db
        .update(payments)
        .set({ status: 'paid', paidAt: now, updatedAt: now })
        .where(and(eq(payments.id, pay.id), ne(payments.status, 'paid')))
        .returning();

      if (transitioned) {
        if (transitioned.registrationId) {
          await db
            .update(registrations)
            .set({ status: 'paid' })
            .where(eq(registrations.id, transitioned.registrationId));
        }
        // Membership payment → approve the member so they appear in the public
        // "Atbalsta biedri" list (never an anonymised member).
        if (transitioned.memberId) {
          await db
            .update(members)
            .set({ status: 'supporter', updatedAt: now })
            .where(
              and(
                eq(members.id, transitioned.memberId),
                ne(members.fullName, ANONYMIZED_MEMBER_NAME)
              )
            );
        }
        // Donation → mark it paid (the receipt is e-mailed below).
        if (transitioned.donationId) {
          await db
            .update(donations)
            .set({ status: 'paid', paidAt: now })
            .where(eq(donations.id, transitioned.donationId));
        }
        // Invoice is generated only AFTER a successful payment: record its
        // number and e-mail the receipt (+ ticket for trainings). Best-effort —
        // never fail the webhook because of document/e-mail generation.
        try {
          await issueDocumentsForPaidPayment(transitioned);
        } catch (issueErr) {
          console.error('issueDocumentsForPaidPayment failed:', issueErr);
        }
      }
    } else if (isSebFailed(state)) {
      await db
        .update(payments)
        .set({ status: 'failed', updatedAt: now })
        .where(and(eq(payments.id, pay.id), eq(payments.status, 'pending')));
    } else if (isSebCancelled(state)) {
      await db
        .update(payments)
        .set({ status: 'cancelled', updatedAt: now })
        .where(and(eq(payments.id, pay.id), eq(payments.status, 'pending')));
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
