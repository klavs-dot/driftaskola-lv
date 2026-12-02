import { and, count, eq, inArray } from 'drizzle-orm';
import { getDb, schema } from '@/lib/db';
import { rigaDateISO } from '@/lib/rigaDate';

type TrainingTiming = {
  endsAt: Date | string | null;
  eventDate: string | null;
};

/**
 * Whether a training can still be signed up for. Shared by the public calendar
 * (`/api/treninu-datumi`) and the signup API so both agree on what is "past".
 *
 * - With an explicit end time: until that moment.
 * - Without one: through the end of the event day in Riga.
 * - Without any date: treated as open (legacy rows).
 */
export function isTrainingUpcoming(event: TrainingTiming, now: Date = new Date()): boolean {
  if (event.endsAt) return new Date(event.endsAt) > now;
  if (event.eventDate) return event.eventDate >= rigaDateISO(now);
  return true;
}

/**
 * Places taken per training: PAID registrations with a car. Pending
 * (unpaid) sign-ups and companions do not take a place — the same count the
 * admin shows as "Izpirktas / vietas kopā".
 */
export async function paidCarPlaces(eventIds: string[]): Promise<Map<string, number>> {
  const taken = new Map<string, number>();
  if (eventIds.length === 0) return taken;
  const { registrations } = schema;
  const rows = await getDb()
    .select({ eventId: registrations.eventId, places: count() })
    .from(registrations)
    .where(
      and(
        inArray(registrations.eventId, eventIds),
        eq(registrations.status, 'paid'),
        eq(registrations.type, 'car')
      )
    )
    .groupBy(registrations.eventId);
  for (const row of rows) {
    if (row.eventId) taken.set(row.eventId, Number(row.places));
  }
  return taken;
}

/** A training with a capacity is full once that many paid car places are taken. */
export function isTrainingFull(capacity: number | null, taken: number): boolean {
  return capacity !== null && capacity > 0 && taken >= capacity;
}
