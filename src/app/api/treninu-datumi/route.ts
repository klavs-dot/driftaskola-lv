import { NextResponse } from 'next/server';
import { asc } from 'drizzle-orm';
import { getDb, isDbConfigured, schema } from '@/lib/db';
import { isTrainingUpcoming } from '@/lib/trainingEvents';

/**
 * PUBLIC: upcoming training dates for the signup form.
 *
 * Returns only published events whose end time has not passed yet — once a
 * training is over it disappears automatically and the form shows
 * "Nākošais treniņš tiks izziņots drīzumā."
 */

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: true, dates: [] });
  }
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.trainingEvents)
      .orderBy(asc(schema.trainingEvents.eventDate), asc(schema.trainingEvents.createdAt));

    const now = new Date();
    // Published events, both upcoming and already-finished — the calendar in
    // the signup form shows past trainings greyed-out (not clickable) and
    // upcoming ones orange/clickable. Only upcoming ones can be registered
    // for (the signup API re-validates independently).
    const dates = rows
      .filter((e) => e.published)
      .map((e) => ({
        id: e.id,
        label: e.label,
        date: e.eventDate || undefined,
        time: e.timeText || undefined,
        location: e.location || undefined,
        capacity: e.capacity || undefined,
        past: !isTrainingUpcoming(e, now) || undefined,
      }));

    return NextResponse.json(
      { ok: true, dates },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('treninu-datumi failed:', err);
    return NextResponse.json({ ok: false, dates: [] }, { status: 500 });
  }
}
