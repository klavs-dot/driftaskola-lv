import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb, isDbConfigured, schema } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/adminAccess';

/**
 * Admin: manage training dates (create / update / delete / publish toggle).
 *
 * Mirrors the auth + production-lockout pattern of /api/admin/data. Data lives
 * in the `training_events` table, so (unlike content.json edits) this works
 * from the production admin too.
 */


export const dynamic = 'force-dynamic';

type Body = {
  action?: 'create' | 'update' | 'delete' | 'setPublished';
  id?: string;
  /** YYYY-MM-DD */
  date?: string;
  /** HH:MM */
  timeFrom?: string;
  /** HH:MM */
  timeTo?: string;
  location?: string;
  capacity?: number | null;
  published?: boolean;
  /** End moment as ISO string, computed client-side in the admin's timezone. */
  endsAtISO?: string;
};

/** "2026-08-14" → "14.08.2026." (label shown to customers + on invoices). */
function labelFromDate(date: string): string {
  const [y, m, d] = date.split('-');
  return `${d}.${m}.${y}.`;
}

function buildFields(body: Body) {
  const date = (body.date || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { error: 'Norādi treniņa datumu.' } as const;
  }
  const timeFrom = (body.timeFrom || '').trim();
  const timeTo = (body.timeTo || '').trim();
  const timeText = timeFrom && timeTo ? `${timeFrom}–${timeTo}` : timeFrom || null;

  // Preferred: exact ISO computed in the admin's browser (Latvian local time).
  // Fallback: end of chosen time (or day) with the Riga summer offset.
  let endsAt: Date | null = null;
  if (body.endsAtISO) {
    const d = new Date(body.endsAtISO);
    if (!isNaN(d.getTime())) endsAt = d;
  }
  if (!endsAt) {
    endsAt = new Date(`${date}T${timeTo || '23:59'}:00+03:00`);
    if (isNaN(endsAt.getTime())) endsAt = new Date(`${date}T23:59:59+03:00`);
  }

  const capacity =
    typeof body.capacity === 'number' && body.capacity > 0 ? Math.round(body.capacity) : null;

  return {
    fields: {
      label: labelFromDate(date),
      eventDate: date,
      timeText,
      location: (body.location || '').trim() || null,
      capacity,
      published: body.published !== false,
      endsAt,
    },
  } as const;
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: 'Nav autorizēts' }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Datu bāze nav konfigurēta.' }, { status: 503 });
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ error: 'Nederīgs pieprasījums.' }, { status: 400 });
  }

  const db = getDb();

  try {
    if (body.action === 'create') {
      const built = buildFields(body);
      if ('error' in built) return NextResponse.json({ error: built.error }, { status: 400 });
      const [row] = await db.insert(schema.trainingEvents).values(built.fields).returning();
      return NextResponse.json({ ok: true, event: row });
    }

    if (!body.id) {
      return NextResponse.json({ error: 'Trūkst ieraksta id.' }, { status: 400 });
    }

    if (body.action === 'update') {
      const built = buildFields(body);
      if ('error' in built) return NextResponse.json({ error: built.error }, { status: 400 });
      const [row] = await db
        .update(schema.trainingEvents)
        .set(built.fields)
        .where(eq(schema.trainingEvents.id, body.id))
        .returning();
      if (!row) return NextResponse.json({ error: 'Ieraksts nav atrasts.' }, { status: 404 });
      return NextResponse.json({ ok: true, event: row });
    }

    if (body.action === 'setPublished') {
      const [row] = await db
        .update(schema.trainingEvents)
        .set({ published: Boolean(body.published) })
        .where(eq(schema.trainingEvents.id, body.id))
        .returning();
      if (!row) return NextResponse.json({ error: 'Ieraksts nav atrasts.' }, { status: 404 });
      return NextResponse.json({ ok: true, event: row });
    }

    if (body.action === 'delete') {
      try {
        await db.delete(schema.trainingEvents).where(eq(schema.trainingEvents.id, body.id));
        return NextResponse.json({ ok: true });
      } catch {
        // Registrations reference this event (FK) — keep history, just hide it.
        await db
          .update(schema.trainingEvents)
          .set({ published: false })
          .where(eq(schema.trainingEvents.id, body.id));
        return NextResponse.json({
          ok: true,
          note: 'Šim treniņam jau ir pieteikumi, tāpēc ieraksts saglabāts vēsturei un noņemts no publiskās formas.',
        });
      }
    }

    return NextResponse.json({ error: 'Nederīga darbība.' }, { status: 400 });
  } catch (err) {
    console.error('admin/trainings failed:', err);
    return NextResponse.json({ error: 'Darbība neizdevās: ' + String(err) }, { status: 500 });
  }
}
