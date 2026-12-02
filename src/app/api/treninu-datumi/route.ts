import { NextResponse } from 'next/server';
import { asc } from 'drizzle-orm';
import { getDb, isDbConfigured, schema } from '@/lib/db';
import { isTrainingFull, isTrainingUpcoming, paidCarPlaces } from '@/lib/trainingEvents';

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
    const published = rows.filter((e) => e.published);
    // Paid car places — pending sign-ups do not reserve a place.
    const taken = await paidCarPlaces(
      published.filter((e) => e.capacity && isTrainingUpcoming(e, now)).map((e) => e.id)
    );
    // Published events, both upcoming and already-finished — the calendar in
    // the signup form shows past trainings greyed-out (not clickable) and
    // upcoming ones orange/clickable. Only upcoming ones can be registered
    // for (the signup API re-validates independently).
    const dates = published
      .map((e) => ({
        id: e.id,
        label: e.label,
        date: e.eventDate || undefined,
        time: e.timeText || undefined,
        location: e.location || undefined,
        capacity: e.capacity || undefined,
        past: !isTrainingUpcoming(e, now) || undefined,
        // No more car places (companions can still sign up).
        full: isTrainingFull(e.capacity, taken.get(e.id) ?? 0) || undefined,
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
