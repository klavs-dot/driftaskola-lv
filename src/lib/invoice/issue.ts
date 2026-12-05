import { eq, desc } from 'drizzle-orm';
import { getDb, schema } from '@/lib/db';
import { getOrCreateInvoiceNumber, getOrCreateCreditNoteNumber } from './numbering';
import { generateInvoicePdf } from './generateInvoice';
import { generateTicketPdf } from './generateTicket';
import type { InvoiceLineItem } from './types';
import { isEmailConfigured, sendEmail, type EmailAttachment } from '@/lib/email';
import content from '@/data/content.json';

/**
 * Generate + e-mail the documents for a training registration or a member:
 *  - the invoice number is recorded/reused (DDMMGG-N, persisted),
 *  - a RĒĶINS (unpaid) or KVĪTS (paid) PDF is generated, with both header logos,
 *  - for trainings a ticket PDF with QR is attached,
 *  - the e-mail is sent from biedriba@driftaskola.lv (no-op if SMTP unconfigured).
 *
 * Used by BOTH the SEB webhook (auto, after a successful payment) and the LOCAL
 * admin "send by e-mail" action.
 */

const SITE_URL = (process.env.SITE_URL || 'https://www.driftaskola.lv').replace(/\/$/, '');
const MEMBER_FEE_EUR =
  Number((content as { members?: { membershipFee?: number } }).members?.membershipFee ?? 0) || 10;
const ORG_SIGNATURE =
  'Ar cieņu,\nBiedrība «Iespēju Sabiedrība» / Drifta Skola\nwww.driftaskola.lv';

type Registration = typeof schema.registrations.$inferSelect;
type Member = typeof schema.members.$inferSelect;

export type EmailDocsResult = { sent: boolean; number?: string; error?: string };

function buildRegistrationItems(reg: Registration): InvoiceLineItem[] {
  const eventSuffix = reg.eventLabel ? ` (${reg.eventLabel})` : '';
  if (reg.type === 'car') {
    const items: InvoiceLineItem[] = [
      {
        description: `Drifta treniņš${eventSuffix}`,
        qty: 1,
        unitPriceCents: reg.basePriceCents,
        sumCents: reg.basePriceCents,
      },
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
  return [
    {
      description: `Līdzbraucēji${eventSuffix}`,
      qty: reg.visitorCount || 1,
      unitPriceCents: unit,
      sumCents: reg.totalCents,
    },
  ];
}

/** Generate + e-mail invoice/receipt (+ ticket) for a TRAINING registration. */
export async function emailRegistrationDocs(reg: Registration): Promise<EmailDocsResult> {
  const dateISO = new Date().toISOString().slice(0, 10);
  const isPaid = reg.status === 'paid';
  const number = await getOrCreateInvoiceNumber({
    registrationId: reg.id,
    recipientName: reg.driverName || reg.email || null,
    recipientEmail: reg.email || null,
    amountCents: reg.totalCents,
    paid: isPaid,
  });
  if (!reg.email) return { sent: false, number, error: 'Pieteikumam nav e-pasta adreses.' };
  if (!isEmailConfigured()) {
    console.log(`[issue] ${isPaid ? 'kvīts' : 'rēķins'} ${number} sagatavots reg ${reg.id} (e-pasts nav konfigurēts)`);
    return { sent: false, number };
  }

  const invoicePdf = await generateInvoicePdf({
    docType: isPaid ? 'receipt' : 'invoice',
    number,
    dateISO,
    recipientName: reg.driverName || reg.email || '—',
    recipientEmail: reg.email || undefined,
    items: buildRegistrationItems(reg),
    totalCents: reg.totalCents,
    paidNote: isPaid ? 'Apmaksāts' : undefined,
  });
  const prefix = isPaid ? 'kvits' : 'rekins';
  const docWord = isPaid ? 'kvīts' : 'rēķins';
  const attachments: EmailAttachment[] = [
    { filename: `${prefix}-${number}.pdf`, content: invoicePdf, contentType: 'application/pdf' },
  ];

  if (reg.ticketToken) {
    const partySize = reg.type === 'car' ? 1 + reg.visitorCount : reg.visitorCount;
    const ticketPdf = await generateTicketPdf({
      name: reg.driverName || reg.email || '—',
      eventLabel: reg.eventLabel,
      typeLabel: reg.type === 'car' ? 'Ar automašīnu' : 'Līdzbraucējs',
      partySize,
      statusLabel: isPaid ? 'Apmaksāts' : 'Gaida apmaksu',
      paid: isPaid,
      ticketToken: reg.ticketToken,
      ticketUrl: `${SITE_URL}/bilete/${reg.ticketToken}`,
    });
    attachments.push({
      filename: `bilete-${reg.ticketToken.slice(0, 8)}.pdf`,
      content: ticketPdf,
      contentType: 'application/pdf',
    });
  }

  const ticketLine = reg.ticketToken
    ? isPaid
      ? ' un biļete ar QR kodu (uzrādi to pasākumā ieejā)'
      : ' un biļete (kļūs derīga pēc apmaksas)'
    : '';
  const res = await sendEmail({
    to: reg.email,
    subject: `Drifta Skola — ${docWord} ${number}${reg.ticketToken ? ' un biļete' : ''}`,
    text: `Sveiki!\n\nPielikumā ${docWord} (${number})${ticketLine}.\n\n${ORG_SIGNATURE}`,
    attachments,
  });
  return { sent: res.sent, number, error: res.error };
}

/** Generate + e-mail invoice/receipt for a MEMBER (biedra nauda). */
export async function emailMemberDocs(mem: Member): Promise<EmailDocsResult> {
  const db = getDb();
  const dateISO = new Date().toISOString().slice(0, 10);
  const prows = await db
    .select()
    .from(schema.payments)
    .where(eq(schema.payments.memberId, mem.id))
    .orderBy(desc(schema.payments.createdAt))
    .limit(1);
  const pay = prows[0];
  const feeCents = pay?.amountCents ?? Math.round(MEMBER_FEE_EUR * 100);
  const isPaid = pay?.status === 'paid';
  const recipientName =
    (mem.type === 'juridiska' ? mem.orgName || mem.fullName : mem.fullName || mem.orgName) ||
    mem.email ||
    '—';
  const number = await getOrCreateInvoiceNumber({
    memberId: mem.id,
    paymentId: pay?.id ?? null,
    recipientName,
    recipientEmail: mem.email || null,
    amountCents: feeCents,
    paid: isPaid,
  });
  if (!mem.email) return { sent: false, number, error: 'Biedram nav e-pasta adreses.' };
  if (!isEmailConfigured()) {
    console.log(`[issue] biedra ${isPaid ? 'kvīts' : 'rēķins'} ${number} sagatavots mem ${mem.id} (e-pasts nav konfigurēts)`);
    return { sent: false, number };
  }

  const year = new Date().getFullYear();
  const invoicePdf = await generateInvoicePdf({
    docType: isPaid ? 'receipt' : 'invoice',
    number,
    dateISO,
    recipientName,
    recipientEmail: mem.email || undefined,
    items: [
      { description: `Biedra nauda par ${year}. gadu`, qty: 1, unitPriceCents: feeCents, sumCents: feeCents },
    ],
    totalCents: feeCents,
    paidNote: isPaid ? 'Apmaksāts' : undefined,
  });
  const prefix = isPaid ? 'kvits' : 'rekins';
  const docWord = isPaid ? 'kvīts' : 'rēķins';
  const res = await sendEmail({
    to: mem.email,
    subject: `Drifta Skola — biedra naudas ${docWord} ${number}`,
    text: `Sveiki!\n\nPielikumā ${docWord} par biedra naudu (${number}).\n\n${ORG_SIGNATURE}`,
    attachments: [
      { filename: `${prefix}-biedrs-${number}.pdf`, content: invoicePdf, contentType: 'application/pdf' },
    ],
  });
  return { sent: res.sent, number, error: res.error };
}

/** Generate + e-mail a receipt (ziedojuma kvīts) for a DONATION. */
export async function emailDonationDocs(
  donation: typeof schema.donations.$inferSelect
): Promise<EmailDocsResult> {
  const dateISO = new Date().toISOString().slice(0, 10);
  const recipientName = donation.donorName || donation.email || 'Ziedotājs';
  const isPaid = donation.status === 'paid';
  const number = await getOrCreateInvoiceNumber({
    donationId: donation.id,
    recipientName,
    recipientEmail: donation.email || null,
    amountCents: donation.amountCents,
    paid: isPaid,
  });
  if (!donation.email) return { sent: false, number, error: 'Ziedojumam nav e-pasta adreses.' };
  if (!isEmailConfigured()) {
    console.log(`[issue] ziedojuma kvīts ${number} sagatavota (e-pasts nav konfigurēts)`);
    return { sent: false, number };
  }
  const pdf = await generateInvoicePdf({
    docType: 'receipt',
    number,
    dateISO,
    recipientName,
    recipientEmail: donation.email || undefined,
    items: [
      {
        description: 'Ziedojums biedrībai «Iespēju Sabiedrība»',
        qty: 1,
        unitPriceCents: donation.amountCents,
        sumCents: donation.amountCents,
      },
    ],
    totalCents: donation.amountCents,
    paidNote: isPaid ? 'Apmaksāts' : undefined,
  });
  const res = await sendEmail({
    to: donation.email,
    subject: `Drifta Skola — ziedojuma kvīts ${number}`,
    text: `Sveiki!\n\nLiels paldies par Jūsu ziedojumu! Tas palīdz mums veidot iekļaujošāku vidi caur driftu un autosportu. Pielikumā ziedojuma kvīts (${number}).\n\n${ORG_SIGNATURE}`,
    attachments: [
      { filename: `ziedojuma-kvits-${number}.pdf`, content: pdf, contentType: 'application/pdf' },
    ],
  });
  return { sent: res.sent, number, error: res.error };
}

/**
 * Called by the SEB webhook on a SUCCESSFUL payment: e-mail the receipt
 * (+ ticket for trainings, or a donation receipt). Best-effort — caller wraps
 * in try/catch.
 */
export async function issueDocumentsForPaidPayment(pay: typeof schema.payments.$inferSelect): Promise<void> {
  const db = getDb();
  if (pay.registrationId) {
    const [reg] = await db
      .select()
      .from(schema.registrations)
      .where(eq(schema.registrations.id, pay.registrationId))
      .limit(1);
    if (reg) await emailRegistrationDocs(reg);
  } else if (pay.memberId) {
    const [mem] = await db
      .select()
      .from(schema.members)
      .where(eq(schema.members.id, pay.memberId))
      .limit(1);
    if (mem) await emailMemberDocs(mem);
  } else if (pay.donationId) {
    const [don] = await db
      .select()
      .from(schema.donations)
      .where(eq(schema.donations.id, pay.donationId))
      .limit(1);
    if (don) await emailDonationDocs(don);
  }
}

/**
 * Generate + e-mail a CREDIT NOTE (naudas atgriešanas / kredītrēķins) for a
 * training registration OR a member, referencing the original document number.
 * Used by the admin "Kredītrēķins" button. The actual money refund is done
 * separately in the SEB merchant portal.
 */
export async function emailCreditNote(opts: {
  registration?: Registration;
  member?: Member;
}): Promise<EmailDocsResult> {
  const dateISO = new Date().toISOString().slice(0, 10);

  if (opts.registration) {
    const reg = opts.registration;
    if (!reg.email) return { sent: false, error: 'Pieteikumam nav e-pasta adreses.' };
    const recipientName = reg.driverName || reg.email || '—';
    const originalNumber = await getOrCreateInvoiceNumber({
      registrationId: reg.id,
      recipientName,
      recipientEmail: reg.email || null,
      amountCents: reg.totalCents,
      paid: reg.status === 'paid',
    });
    const creditNumber = await getOrCreateCreditNoteNumber({
      registrationId: reg.id,
      recipientName,
      recipientEmail: reg.email || null,
      amountCents: reg.totalCents,
    });
    if (!isEmailConfigured()) return { sent: false, number: creditNumber };
    const pdf = await generateInvoicePdf({
      docType: 'credit',
      number: creditNumber,
      referenceNumber: originalNumber,
      dateISO,
      recipientName,
      recipientEmail: reg.email || undefined,
      items: buildRegistrationItems(reg),
      totalCents: reg.totalCents,
    });
    const res = await sendEmail({
      to: reg.email,
      subject: `Drifta Skola — kredītrēķins ${creditNumber}`,
      text: `Sveiki!\n\nPielikumā kredītrēķins (naudas atgriešanas rēķins) Nr. ${creditNumber} par dokumentu Nr. ${originalNumber}. Samaksātā summa tiek atgriezta.\n\n${ORG_SIGNATURE}`,
      attachments: [
        { filename: `kreditrekins-${creditNumber}.pdf`, content: pdf, contentType: 'application/pdf' },
      ],
    });
    return { sent: res.sent, number: creditNumber, error: res.error };
  }

  if (opts.member) {
    const mem = opts.member;
    if (!mem.email) return { sent: false, error: 'Biedram nav e-pasta adreses.' };
    const db = getDb();
    const prows = await db
      .select()
      .from(schema.payments)
      .where(eq(schema.payments.memberId, mem.id))
      .orderBy(desc(schema.payments.createdAt))
      .limit(1);
    const pay = prows[0];
    const feeCents = pay?.amountCents ?? Math.round(MEMBER_FEE_EUR * 100);
    const recipientName =
      (mem.type === 'juridiska' ? mem.orgName || mem.fullName : mem.fullName || mem.orgName) ||
      mem.email ||
      '—';
    const originalNumber = await getOrCreateInvoiceNumber({
      memberId: mem.id,
      paymentId: pay?.id ?? null,
      recipientName,
      recipientEmail: mem.email || null,
      amountCents: feeCents,
      paid: pay?.status === 'paid',
    });
    const creditNumber = await getOrCreateCreditNoteNumber({
      memberId: mem.id,
      recipientName,
      recipientEmail: mem.email || null,
      amountCents: feeCents,
    });
    if (!isEmailConfigured()) return { sent: false, number: creditNumber };
    const year = new Date().getFullYear();
    const pdf = await generateInvoicePdf({
      docType: 'credit',
      number: creditNumber,
      referenceNumber: originalNumber,
      dateISO,
      recipientName,
      recipientEmail: mem.email || undefined,
      items: [
        { description: `Biedra nauda par ${year}. gadu`, qty: 1, unitPriceCents: feeCents, sumCents: feeCents },
      ],
      totalCents: feeCents,
    });
    const res = await sendEmail({
      to: mem.email,
      subject: `Drifta Skola — kredītrēķins ${creditNumber}`,
      text: `Sveiki!\n\nPielikumā kredītrēķins (naudas atgriešanas rēķins) Nr. ${creditNumber} par dokumentu Nr. ${originalNumber}. Samaksātā summa tiek atgriezta.\n\n${ORG_SIGNATURE}`,
      attachments: [
        { filename: `kreditrekins-biedrs-${creditNumber}.pdf`, content: pdf, contentType: 'application/pdf' },
      ],
    });
    return { sent: res.sent, number: creditNumber, error: res.error };
  }

  return { sent: false, error: 'Nav norādīts pieteikums vai biedrs.' };
}
