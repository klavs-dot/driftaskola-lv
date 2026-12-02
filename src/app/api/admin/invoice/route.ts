import { NextRequest, NextResponse } from 'next/server';
import { eq, desc } from 'drizzle-orm';
import { getDb, isDbConfigured, schema } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/adminAccess';
import { generateInvoicePdf } from '@/lib/invoice/generateInvoice';
import { getInvoiceByNumber, getOrCreateInvoiceNumber } from '@/lib/invoice/numbering';
import { isAnonymizedMember } from '@/lib/members';
import type { InvoiceData, InvoiceLineItem } from '@/lib/invoice/types';
import content from '@/data/content.json';
import { rigaDateISO } from '@/lib/rigaDate';

// Annual membership fee (EUR) from content (source of truth). Used for member
// invoices when there's no payment row to take the exact amount from.
const MEMBER_FEE_EUR =
  Number((content as { members?: { membershipFee?: number } }).members?.membershipFee ?? 0) || 10;

/**
 * LOCAL-ONLY: generate a downloadable invoice/receipt PDF for a registration.
 *
 * NOTE (legal): document numbering here is PROVISIONAL (derived from the
 * registration id + year), the document is NOT persisted, and the rēķins/kvīts
 * wording + PVN note should be confirmed by an accountant. Persisted sequential
 * numbering + e-mail delivery is planned for Phase 5. docType defaults to
 * 'receipt' (KVĪTS) for paid registrations and 'invoice' (RĒĶINS) for unpaid,
 * and can be overridden via the request body.
 */


export const dynamic = 'force-dynamic';

type Registration = typeof schema.registrations.$inferSelect;

function buildItems(reg: Registration): InvoiceLineItem[] {
  const items: InvoiceLineItem[] = [];
  const eventSuffix = reg.eventLabel ? ` (${reg.eventLabel})` : '';

  if (reg.type === 'car') {
    items.push({
      description: `Drifta treniņš${eventSuffix}`,
      qty: 1,
      unitPriceCents: reg.basePriceCents,
      sumCents: reg.basePriceCents,
    });
    const visitorsTotal = reg.totalCents - reg.basePriceCents;
    if (reg.visitorCount > 0 && visitorsTotal > 0) {
      items.push({
        description: 'Līdzbraucēji',
        qty: reg.visitorCount,
        unitPriceCents: Math.round(visitorsTotal / reg.visitorCount),
        sumCents: visitorsTotal,
      });
    }
  } else {
    const unit =
      reg.visitorCount > 0
        ? Math.round(reg.totalCents / reg.visitorCount)
        : reg.totalCents;
    items.push({
      description: `Līdzbraucēji${eventSuffix}`,
      qty: reg.visitorCount || 1,
      unitPriceCents: unit,
      sumCents: reg.totalCents,
    });
  }
  return items;
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: 'Nav autorizēts' }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Datu bāze nav konfigurēta.' }, { status: 503 });
  }

  let body: { registrationId?: string; memberId?: string; docType?: 'invoice' | 'receipt' };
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

    // ---- Member (biedra nauda) invoice / receipt ----
    if (memberId) {
      const mrows = await db
        .select()
        .from(schema.members)
        .where(eq(schema.members.id, memberId))
        .limit(1);
      const mem = mrows[0];
      if (!mem) {
        return NextResponse.json({ error: 'Biedrs nav atrasts.' }, { status: 404 });
      }
      // Use the exact amount from the member's latest payment row if present,
      // else the annual fee from content.
      const prows = await db
        .select()
        .from(schema.payments)
        .where(eq(schema.payments.memberId, memberId))
        .orderBy(desc(schema.payments.createdAt))
        .limit(1);
      const pay = prows[0];
      const feeCents = pay?.amountCents ?? Math.round(MEMBER_FEE_EUR * 100);
      const isPaid = pay?.status === 'paid';
      const docType: 'invoice' | 'receipt' =
        body.docType === 'invoice' || body.docType === 'receipt'
          ? body.docType
          : isPaid
            ? 'receipt'
            : 'invoice';
      const year = (mem.createdAt ? new Date(mem.createdAt) : new Date()).getFullYear();
      const recipientName =
        (mem.type === 'juridiska'
          ? mem.orgName || mem.fullName
          : mem.fullName || mem.orgName) ||
        mem.email ||
        '—';
      // DDMMGG-N sequential, persisted number (reused on re-download).
      const number = await getOrCreateInvoiceNumber({
        memberId,
        recipientName,
        recipientEmail: mem.email || null,
        amountCents: feeCents,
        paid: isPaid,
      });
      // An anonymised member's documents keep the recipient recorded on the
      // issued invoice (accounting record), not the erased member fields.
      const issued = isAnonymizedMember(mem) ? await getInvoiceByNumber(number) : null;

      const data: InvoiceData = {
        docType,
        number,
        dateISO: rigaDateISO(),
        recipientName: issued?.recipientName || recipientName,
        recipientEmail: (issued ? issued.recipientEmail : mem.email) || undefined,
        items: [
          {
            description: `Biedra nauda par ${year}. gadu`,
            qty: 1,
            unitPriceCents: feeCents,
            sumCents: feeCents,
          },
        ],
        totalCents: feeCents,
        paidNote: isPaid ? 'Apmaksāts' : undefined,
      };

      const pdfBytes = await generateInvoicePdf(data);
      const prefix = docType === 'receipt' ? 'kvits' : 'rekins';
      return new NextResponse(Buffer.from(pdfBytes), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${prefix}-biedrs-${number}.pdf"`,
          'Cache-Control': 'no-store',
        },
      });
    }

    // ---- Registration (treniņš) invoice / receipt ----
    const rows = await db
      .select()
      .from(schema.registrations)
      .where(eq(schema.registrations.id, registrationId))
      .limit(1);
    const reg = rows[0];
    if (!reg) {
      return NextResponse.json({ error: 'Pieteikums nav atrasts.' }, { status: 404 });
    }

    const isPaid = reg.status === 'paid';
    const docType: 'invoice' | 'receipt' =
      body.docType === 'invoice' || body.docType === 'receipt'
        ? body.docType
        : isPaid
          ? 'receipt'
          : 'invoice';

    const dateISO = rigaDateISO();
    // DDMMGG-N sequential, persisted number (reused on re-download).
    const number = await getOrCreateInvoiceNumber({
      registrationId,
      recipientName: reg.driverName || reg.email || null,
      recipientEmail: reg.email || null,
      amountCents: reg.totalCents,
      paid: isPaid,
    });

    const data: InvoiceData = {
      docType,
      number,
      dateISO,
      recipientName: reg.driverName || reg.email || '—',
      recipientEmail: reg.email || undefined,
      items: buildItems(reg),
      totalCents: reg.totalCents,
      paidNote: isPaid ? 'Apmaksāts' : undefined,
    };

    const pdfBytes = await generateInvoicePdf(data);
    const prefix = docType === 'receipt' ? 'kvits' : 'rekins';

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${prefix}-${number}.pdf"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Neizdevās izveidot PDF: ' + String(err) },
      { status: 500 }
    );
  }
}
