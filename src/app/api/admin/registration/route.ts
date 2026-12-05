import { NextRequest, NextResponse } from 'next/server';
import { eq, desc } from 'drizzle-orm';
import { getDb, isDbConfigured, schema } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/adminAccess';

/**
 * LOCAL-ONLY admin mutations on a training registration.
 *
 * Mirrors the auth + production-lockout pattern of /api/admin/data:
 *   - never runs on the Vercel host (returns 403)
 *   - signed administrator session
 *
 * Actions:
 *   - markPaid      → status='paid' + upsert a 'paid' payment row (so the
 *                     payments table and the customer's /bilete ticket reflect it)
 *   - markPending   → status='pending'
 *   - markCancelled → status='cancelled' + cancel related payments
 *   - resetCheckin  → clear checkedInAt (undo an accidental scan)
 */


export const dynamic = 'force-dynamic';

type Action = 'markPaid' | 'markPending' | 'markCancelled' | 'resetCheckin';

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: 'Nav autorizēts' }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Datu bāze nav konfigurēta.' }, { status: 503 });
  }

  let body: { id?: string; action?: Action };
  try {
    body = (await request.json()) as { id?: string; action?: Action };
  } catch {
    return NextResponse.json({ error: 'Nederīgs pieprasījums.' }, { status: 400 });
  }

  const id = (body.id || '').trim();
  const action = body.action;
  if (!id || !action) {
    return NextResponse.json({ error: 'Trūkst id vai darbības.' }, { status: 400 });
  }

  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.registrations)
      .where(eq(schema.registrations.id, id))
      .limit(1);
    const reg = rows[0];
    if (!reg) {
      return NextResponse.json({ error: 'Pieteikums nav atrasts.' }, { status: 404 });
    }

    const now = new Date();

    if (action === 'markPaid') {
      await db
        .update(schema.registrations)
        .set({ status: 'paid' })
        .where(eq(schema.registrations.id, id));

      // Reflect the manual payment in the payments table: update the latest
      // payment row if one exists, else insert a 'manual' one.
      const existing = await db
        .select()
        .from(schema.payments)
        .where(eq(schema.payments.registrationId, id))
        .orderBy(desc(schema.payments.createdAt))
        .limit(1);

      if (existing[0]) {
        await db
          .update(schema.payments)
          .set({ status: 'paid', paidAt: now, updatedAt: now })
          .where(eq(schema.payments.id, existing[0].id));
      } else {
        await db.insert(schema.payments).values({
          registrationId: id,
          provider: 'manual',
          amountCents: reg.totalCents,
          currency: 'EUR',
          status: 'paid',
          reference: id,
          paidAt: now,
        });
      }
    } else if (action === 'markPending') {
      await db
        .update(schema.registrations)
        .set({ status: 'pending' })
        .where(eq(schema.registrations.id, id));
    } else if (action === 'markCancelled') {
      await db
        .update(schema.registrations)
        .set({ status: 'cancelled' })
        .where(eq(schema.registrations.id, id));
      await db
        .update(schema.payments)
        .set({ status: 'cancelled', updatedAt: now })
        .where(eq(schema.payments.registrationId, id));
    } else if (action === 'resetCheckin') {
      await db
        .update(schema.registrations)
        .set({ checkedInAt: null })
        .where(eq(schema.registrations.id, id));
    } else {
      return NextResponse.json({ error: 'Nezināma darbība.' }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: 'Darbība neizdevās: ' + String(err) },
      { status: 500 }
    );
  }
}
