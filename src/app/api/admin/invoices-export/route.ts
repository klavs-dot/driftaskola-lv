import { NextRequest, NextResponse } from 'next/server';
import { and, eq, gte, lt, asc } from 'drizzle-orm';
import { PDFDocument } from 'pdf-lib';
import { getDb, isDbConfigured, schema } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/adminAccess';
import { generateInvoicePdf } from '@/lib/invoice/generateInvoice';
import { getInvoiceByNumber, getOrCreateInvoiceNumber } from '@/lib/invoice/numbering';
import { isAnonymizedMember } from '@/lib/members';
import type { InvoiceData, InvoiceLineItem } from '@/lib/invoice/types';
import content from '@/data/content.json';
import { rigaDateISO, rigaDayStart, rigaNextDayStart } from '@/lib/rigaDate';

/**
 * Admin: download ALL paid invoices/receipts in a calendar period as ONE merged
 * PDF, for submitting to accounting. Driven by the PAID payments in the range
 * (the actual money events); each payment's receipt is generated and merged.
 *
 * `basis` chooses which payment date the period applies to:
 *   - `created` (default, the original behaviour) — when the payment was started;
 *   - `paid` — when the payment was confirmed (`paidAt`).
 */

const MEMBER_FEE_EUR =
  Number((content as { members?: { membershipFee?: number } }).members?.membershipFee ?? 0) || 10;


export const dynamic = 'force-dynamic';

type Registration = typeof schema.registrations.$inferSelect;
type Member = typeof schema.members.$inferSelect;
type Payment = typeof schema.payments.$inferSelect;
type Donation = typeof schema.donations.$inferSelect;

function regItems(reg: Registration): InvoiceLineItem[] {
  const eventSuffix = reg.eventLabel ? ` (${reg.eventLabel})` : '';
  if (reg.type === 'car') {
    const items: InvoiceLineItem[] = [
      { description: `Drifta treniņš${eventSuffix}`, qty: 1, unitPriceCents: reg.basePriceCents, sumCents: reg.basePriceCents },
    ];
    const visitorsTotal = reg.totalCents - reg.basePriceCents;
    if (reg.visitorCount > 0 && visitorsTotal > 0) {
      items.push({
        description: 'Līdzbraucēji',
        qty: reg.visitorCount,
        unitPriceCents: Math.round(visitorsTotal / reg.visitorCount),
        sumCents: visitorsTotal,
      });
    }
    return items;
  }
  const unit = reg.visitorCount > 0 ? Math.round(reg.totalCents / reg.visitorCount) : reg.totalCents;
  return [{ description: `Līdzbraucēji${eventSuffix}`, qty: reg.visitorCount || 1, unitPriceCents: unit, sumCents: reg.totalCents }];
}

async function receiptForReg(reg: Registration): Promise<Uint8Array> {
  const number = await getOrCreateInvoiceNumber({
    registrationId: reg.id,
    recipientName: reg.driverName || reg.email || null,
    recipientEmail: reg.email || null,
    amountCents: reg.totalCents,
    paid: true,
  });
  const data: InvoiceData = {
    docType: 'receipt',
    number,
    dateISO: rigaDateISO(),
    recipientName: reg.driverName || reg.email || '—',
    recipientEmail: reg.email || undefined,
    items: regItems(reg),
    totalCents: reg.totalCents,
    paidNote: 'Apmaksāts',
  };
  return generateInvoicePdf(data);
}

async function receiptForMember(mem: Member, pay: Payment): Promise<Uint8Array> {
  const feeCents = pay.amountCents ?? Math.round(MEMBER_FEE_EUR * 100);
  const year = (mem.createdAt ? new Date(mem.createdAt) : new Date()).getFullYear();
  const recipientName =
    (mem.type === 'juridiska' ? mem.orgName || mem.fullName : mem.fullName || mem.orgName) ||
    mem.email ||
    '—';
  const number = await getOrCreateInvoiceNumber({
    memberId: mem.id,
    paymentId: pay.id,
    recipientName,
    recipientEmail: mem.email || null,
    amountCents: feeCents,
    paid: true,
  });
  // Anonymised member: use the recipient recorded on the issued invoice.
  const issued = isAnonymizedMember(mem) ? await getInvoiceByNumber(number) : null;
  const data: InvoiceData = {
    docType: 'receipt',
    number,
    dateISO: rigaDateISO(),
    recipientName: issued?.recipientName || recipientName,
    recipientEmail: (issued ? issued.recipientEmail : mem.email) || undefined,
    items: [{ description: `Biedra nauda par ${year}. gadu`, qty: 1, unitPriceCents: feeCents, sumCents: feeCents }],
    totalCents: feeCents,
    paidNote: 'Apmaksāts',
  };
  return generateInvoicePdf(data);
}

async function receiptForDonation(don: Donation): Promise<Uint8Array> {
  const recipientName = don.donorName || don.email || 'Ziedotājs';
  const number = await getOrCreateInvoiceNumber({
    donationId: don.id,
    recipientName,
    recipientEmail: don.email || null,
    amountCents: don.amountCents,
    paid: true,
  });
  const data: InvoiceData = {
    docType: 'receipt',
    number,
    dateISO: rigaDateISO(),
    recipientName,
    recipientEmail: don.email || undefined,
    items: [
      { description: 'Ziedojums biedrībai «Iespēju Sabiedrība»', qty: 1, unitPriceCents: don.amountCents, sumCents: don.amountCents },
    ],
    totalCents: don.amountCents,
    paidNote: 'Apmaksāts',
  };
  return generateInvoicePdf(data);
}

export async function GET(request: NextRequest) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: 'Nav autorizēts' }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Datu bāze nav konfigurēta.' }, { status: 503 });
  }

  const sp = request.nextUrl.searchParams;
  const fromStr = sp.get('from');
  const toStr = sp.get('to');
  const basisParam = sp.get('basis') ?? 'created';
  if (basisParam !== 'created' && basisParam !== 'paid') {
    return NextResponse.json({ error: 'Nederīgs atlases veids.' }, { status: 400 });
  }
  const basis = basisParam;
  const dateColumn = basis === 'paid' ? schema.payments.paidAt : schema.payments.createdAt;
  // Period days are Riga calendar days (the server runs in UTC).
  const fromDate = fromStr ? rigaDayStart(fromStr) : new Date(0);
  const toExclusive = toStr ? rigaNextDayStart(toStr) : new Date(Date.now() + 1);
  if (!fromDate || !toExclusive) {
    return NextResponse.json({ error: 'Nederīgs datums.' }, { status: 400 });
  }

  try {
    const db = getDb();
    const pays = await db
      .select()
      .from(schema.payments)
      .where(
        and(
          eq(schema.payments.status, 'paid'),
          gte(dateColumn, fromDate),
          lt(dateColumn, toExclusive)
        )
      )
      .orderBy(asc(dateColumn), asc(schema.payments.createdAt));

    const merged = await PDFDocument.create();
    let count = 0;
    for (const pay of pays) {
      let bytes: Uint8Array | null = null;
      if (pay.registrationId) {
        const [reg] = await db
          .select()
          .from(schema.registrations)
          .where(eq(schema.registrations.id, pay.registrationId))
          .limit(1);
        if (reg) bytes = await receiptForReg(reg);
      } else if (pay.memberId) {
        const [mem] = await db.select().from(schema.members).where(eq(schema.members.id, pay.memberId)).limit(1);
        if (mem) bytes = await receiptForMember(mem, pay);
      } else if (pay.donationId) {
        const [don] = await db.select().from(schema.donations).where(eq(schema.donations.id, pay.donationId)).limit(1);
        if (don) bytes = await receiptForDonation(don);
      }
      if (bytes) {
        const src = await PDFDocument.load(bytes);
        const pages = await merged.copyPages(src, src.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
        count++;
      }
    }

    if (count === 0) {
      return NextResponse.json({ error: 'Šajā periodā nav apmaksātu rēķinu.' }, { status: 404 });
    }

    const out = await merged.save();
    const basisLabel = basis === 'paid' ? 'pec-apmaksas' : 'pec-izveides';
    const fname = `apmaksatie-rekini-${basisLabel}-${fromStr || 'sakums'}_${toStr || 'beigas'}.pdf`;
    return new NextResponse(Buffer.from(out), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${fname}"`,
        'Cache-Control': 'no-store',
        'X-Invoice-Count': String(count),
        'X-Export-Basis': basis,
      },
    });
  } catch (err) {
    return NextResponse.json({ error: 'Neizdevās izveidot PDF: ' + String(err) }, { status: 500 });
  }
}
