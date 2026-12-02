import { createHash, timingSafeEqual } from 'node:crypto';
import { and, eq, isNull } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDbConfigured } from '@/lib/db';
import { registrations } from '@/lib/db/schema';
import { HttpInputError, readJson } from '@/lib/read-json';

export const dynamic = 'force-dynamic';

const checkinFields = {
  driverName: registrations.driverName,
  type: registrations.type,
  eventLabel: registrations.eventLabel,
  visitorCount: registrations.visitorCount,
  status: registrations.status,
  checkedInAt: registrations.checkedInAt,
};

type CheckinRegistration = Pick<typeof registrations.$inferSelect, keyof typeof checkinFields>;
type CheckinResult = 'valid' | 'already' | 'unpaid' | 'notfound';

function digest(value: string) {
  return createHash('sha256').update(value, 'utf16le').digest();
}

function checkinResponse(result: CheckinResult, reg?: CheckinRegistration) {
  const registration = reg && {
    name: reg.driverName,
    type: reg.type,
    eventLabel: reg.eventLabel,
    partySize: reg.visitorCount + (reg.type === 'car' ? 1 : 0),
    status: reg.status,
    checkedInAt: reg.checkedInAt?.toISOString() ?? null,
  };

  return NextResponse.json(
    { ok: true, result, registration },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request: NextRequest) {
  const password = process.env.SCANNER_PASSWORD;
  if (!password || password.length < 16) {
    return NextResponse.json({ ok: false, error: 'Skeneris nav konfigurēts.' }, { status: 503 });
  }

  let body: { password?: unknown; action?: unknown; token?: unknown; force?: unknown };
  try {
    const payload = await readJson(request, 4096);
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new Error('Invalid payload');
    }
    body = payload;
  } catch (error) {
    const status = error instanceof HttpInputError ? error.status : 400;
    return NextResponse.json({ ok: false, error: 'Nederīgs pieprasījums.' }, { status });
  }

  if (typeof body.password !== 'string' || !timingSafeEqual(digest(body.password), digest(password))) {
    return NextResponse.json({ ok: false, error: 'Nepareiza skenera parole.' }, { status: 401 });
  }

  if (body.action === 'unlock') {
    return NextResponse.json({ ok: true });
  }

  const token = typeof body.token === 'string' ? body.token.trim() : '';
  if (!token) {
    return NextResponse.json({ ok: false, error: 'Trūkst biļetes koda.' }, { status: 400 });
  }

  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, error: 'Datu bāze nav pieejama.' }, { status: 503 });
  }

  try {
    const db = getDb();
    const [checkedIn] = await db
      .update(registrations)
      .set({ checkedInAt: new Date() })
      .where(and(
        eq(registrations.ticketToken, token),
        eq(registrations.status, 'paid'),
        isNull(registrations.checkedInAt)
      ))
      .returning(checkinFields);

    if (checkedIn) {
      return checkinResponse('valid', checkedIn);
    }

    // Read after the conditional update so a concurrent winning scan is visible.
    const [current] = await db
      .select(checkinFields)
      .from(registrations)
      .where(eq(registrations.ticketToken, token))
      .limit(1);

    if (!current) return checkinResponse('notfound');
    if (current.status !== 'paid') return checkinResponse('unpaid', current);
    if (current.checkedInAt) {
      return checkinResponse(body.force === true ? 'valid' : 'already', current);
    }

    return NextResponse.json(
      { ok: false, error: 'Biļetes statuss ir mainījies. Mēģini vēlreiz.' },
      { status: 409 }
    );
  } catch {
    console.error('ticket/checkin database operation failed');
    return NextResponse.json(
      { ok: false, error: 'Servera kļūda. Mēģini vēlreiz.' },
      { status: 500 }
    );
  }
}
