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
