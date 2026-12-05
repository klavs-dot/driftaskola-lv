import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb, isDbConfigured, schema } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/adminAccess';
import { emailRegistrationDocs, emailMemberDocs } from '@/lib/invoice/issue';
import { isEmailConfigured } from '@/lib/email';

/**
 * LOCAL-ONLY: manually e-mail the invoice/receipt (+ ticket for trainings) to a
 * registration's or member's e-mail. Same guard + auth as the other admin
 * routes. The auto-after-payment path uses the same `issue.ts` functions.
 */


export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: 'Nav autorizēts' }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Datu bāze nav konfigurēta.' }, { status: 503 });
  }
  if (!isEmailConfigured()) {
    return NextResponse.json(
      { error: 'E-pasts nav konfigurēts (pievieno SMTP_* mainīgos .env.local).' },
      { status: 503 }
    );
  }

  let body: { registrationId?: string; memberId?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Nederīgs pieprasījums.' }, { status: 400 });
  }
  const registrationId = (body.registrationId || '').trim();
  const memberId = (body.memberId || '').trim();
  if (!registrationId && !memberId) {
    return NextResponse.json({ error: 'Trūkst pieteikuma vai biedra id.' }, { status: 400 });
  }

  try {
    const db = getDb();
    let result;
    let to: string | null = null;

    if (memberId) {
      const [mem] = await db.select().from(schema.members).where(eq(schema.members.id, memberId)).limit(1);
      if (!mem) return NextResponse.json({ error: 'Biedrs nav atrasts.' }, { status: 404 });
      to = mem.email;
      result = await emailMemberDocs(mem);
    } else {
      const [reg] = await db
        .select()
        .from(schema.registrations)
        .where(eq(schema.registrations.id, registrationId))
        .limit(1);
      if (!reg) return NextResponse.json({ error: 'Pieteikums nav atrasts.' }, { status: 404 });
      to = reg.email;
      result = await emailRegistrationDocs(reg);
    }

    if (!result.sent) {
      return NextResponse.json(
        { ok: false, error: result.error || 'Neizdevās nosūtīt e-pastu.' },
        { status: 502 }
      );
    }
    return NextResponse.json({ ok: true, to, number: result.number });
  } catch (err) {
    return NextResponse.json({ error: 'Sūtīšana neizdevās: ' + String(err) }, { status: 500 });
  }
}
