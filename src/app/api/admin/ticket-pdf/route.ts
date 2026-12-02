import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb, isDbConfigured, schema } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/adminAccess';
import { generateTicketPdf } from '@/lib/invoice/generateTicket';

/**
 * LOCAL-ONLY: download a printable event-ticket PDF (with QR) for a
 * registration. Mirrors the other admin routes' guard + auth.
 */


export const dynamic = 'force-dynamic';

const SITE_URL = (process.env.SITE_URL || 'https://www.driftaskola.lv').replace(/\/$/, '');

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: 'Nav autorizēts' }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Datu bāze nav konfigurēta.' }, { status: 503 });
  }

  let body: { registrationId?: string };
  try {
    body = (await request.json()) as { registrationId?: string };
  } catch {
    return NextResponse.json({ error: 'Nederīgs pieprasījums.' }, { status: 400 });
  }
  const id = (body.registrationId || '').trim();
  if (!id) {
    return NextResponse.json({ error: 'Trūkst pieteikuma id.' }, { status: 400 });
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
    if (!reg.ticketToken) {
      return NextResponse.json({ error: 'Šim pieteikumam nav biļetes.' }, { status: 400 });
    }

    const partySize = reg.type === 'car' ? 1 + reg.visitorCount : reg.visitorCount;
    const paid = reg.status === 'paid';
    const pdf = await generateTicketPdf({
      name: reg.driverName || reg.email || '—',
      eventLabel: reg.eventLabel,
      typeLabel: reg.type === 'car' ? 'Ar automašīnu' : 'Līdzbraucējs',
      partySize,
      statusLabel: paid ? 'Apmaksāts' : reg.status === 'cancelled' ? 'Atcelts' : 'Gaida apmaksu',
      paid,
      ticketToken: reg.ticketToken,
      ticketUrl: `${SITE_URL}/bilete/${reg.ticketToken}`,
    });

    return new NextResponse(Buffer.from(pdf), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="bilete-${reg.ticketToken.slice(0, 8)}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Neizdevās izveidot biļeti: ' + String(err) },
      { status: 500 }
    );
  }
}
