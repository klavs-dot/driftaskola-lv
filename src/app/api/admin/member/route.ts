import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb, isDbConfigured, schema } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/adminAccess';
import { ANONYMIZED_MEMBER_NAME } from '@/lib/members';
import { rigaDateISO } from '@/lib/rigaDate';

/**
 * Admin mutations on a member (biedrs). Requires a signed administrator
 * session (same guard as the other admin routes). Actions:
 *   - setStatus → pending | active | supporter | rejected
 *               (status 'supporter'/'active' makes the member appear in the
 *                public "Atbalsta biedri" list)
 *   - update    → edit member fields (only provided string fields change)
 *   - delete    → without payments or invoices: remove the member row.
 *                 With them: anonymise the member instead. Issued invoices and
 *                 payments are accounting records and stay untouched (their
 *                 recipient snapshot is kept for the legally required period);
 *                 every personal field on the member row is erased and the
 *                 member leaves the public list and member-price matching.
 */


export const dynamic = 'force-dynamic';

type Action = 'setStatus' | 'update' | 'delete';
const STATUSES = ['pending', 'active', 'supporter', 'rejected'] as const;
type Status = (typeof STATUSES)[number];

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: 'Nav autorizēts' }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Datu bāze nav konfigurēta.' }, { status: 503 });
  }

  let body: { id?: string; action?: Action; status?: string; fields?: Record<string, unknown> };
  try {
    body = (await request.json()) as typeof body;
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
      .from(schema.members)
      .where(eq(schema.members.id, id))
      .limit(1);
    if (!rows[0]) {
      return NextResponse.json({ error: 'Biedrs nav atrasts.' }, { status: 404 });
    }
    const now = new Date();

    if (action === 'setStatus') {
      const status = body.status as Status | undefined;
      if (!status || !STATUSES.includes(status)) {
        return NextResponse.json({ error: 'Nederīgs statuss.' }, { status: 400 });
      }
      await db
        .update(schema.members)
        .set({ status, updatedAt: now })
        .where(eq(schema.members.id, id));
    } else if (action === 'update') {
      const f = body.fields || {};
      const str = (v: unknown) => (typeof v === 'string' ? v : undefined);
      const type =
        f.type === 'juridiska' ? 'juridiska' : f.type === 'fiziska' ? 'fiziska' : undefined;
      const publicityMode =
        f.publicityMode === 'publicet'
          ? 'publicet'
          : f.publicityMode === 'cenzet'
            ? 'cenzet'
            : undefined;
      const status =
        typeof f.status === 'string' && STATUSES.includes(f.status as Status)
          ? (f.status as Status)
          : undefined;
      // drizzle omits keys whose value is `undefined`, so only the fields the
      // admin actually edited are written.
      await db
        .update(schema.members)
        .set({
          type,
          fullName: str(f.fullName),
          email: str(f.email),
          phone: str(f.phone),
          personalCode: str(f.personalCode),
          declaredAddress: str(f.declaredAddress),
          orgName: str(f.orgName),
          regNumber: str(f.regNumber),
          legalAddress: str(f.legalAddress),
          repName: str(f.repName),
          repPersonalCode: str(f.repPersonalCode),
          notes: str(f.notes),
          publicityMode,
          status,
          updatedAt: now,
        })
        .where(eq(schema.members.id, id));
    } else if (action === 'delete') {
      const [invoice] = await db
        .select({ id: schema.invoices.id })
        .from(schema.invoices)
        .where(eq(schema.invoices.memberId, id))
        .limit(1);
      const [payment] = await db
        .select({ id: schema.payments.id })
        .from(schema.payments)
        .where(eq(schema.payments.memberId, id))
        .limit(1);

      if (!invoice && !payment) {
        await db.delete(schema.members).where(eq(schema.members.id, id));
        return NextResponse.json({ ok: true, result: 'deleted' });
      }

      await db
        .update(schema.members)
        .set({
          fullName: ANONYMIZED_MEMBER_NAME,
          email: null,
          phone: null,
          personalCode: null,
          declaredAddress: null,
          orgName: null,
          regNumber: null,
          legalAddress: null,
          repName: null,
          repPersonalCode: null,
          notes: `Personas dati anonimizēti ${rigaDateISO(now)}. Rēķini un maksājumi saglabāti grāmatvedībai.`,
          status: 'rejected',
          publicityConsent: false,
          publicityMode: 'cenzet',
          updatedAt: now,
        })
        .where(eq(schema.members.id, id));
      return NextResponse.json({ ok: true, result: 'anonymized' });
    } else {
      return NextResponse.json({ error: 'Nezināma darbība.' }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: 'Darbība neizdevās: ' + String(err) }, { status: 500 });
  }
}
