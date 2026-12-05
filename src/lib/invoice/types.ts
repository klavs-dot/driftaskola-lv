/**
 * Types for the invoice / receipt / credit-note PDF generator.
 *
 * Money is always represented as INTEGER cents to avoid floating-point
 * rounding errors. Formatting to "12,34 EUR" (Latvian comma decimal) happens
 * only at render time inside generateInvoice.ts.
 */

/** A single line in the invoice/receipt table. */
export type InvoiceLineItem = {
  /** Human-readable description, e.g. "Drifta treniņš (14.06.2026)". */
  description: string;
  /** Quantity (whole or fractional units). */
  qty: number;
  /** Price per unit, in integer cents (e.g. 3000 = 30,00 EUR). */
  unitPriceCents: number;
  /**
   * Line total in integer cents. The caller normally computes this as
   * qty * unitPriceCents, but the generator recomputes defensively and will
   * prefer the computed value if they disagree.
   */
  sumCents: number;
};

/** Full data needed to render one invoice, receipt or credit-note document. */
export type InvoiceData = {
  /**
   * Document kind:
   *  - 'invoice' renders the title "RĒĶINS"
   *  - 'receipt' renders the title "KVĪTS"
   *  - 'credit'  renders the title "KREDĪTRĒĶINS" (naudas atgriešanas rēķins)
   */
  docType: 'invoice' | 'receipt' | 'credit';

  /** Document number, e.g. "090626-1" (or "K090626-1" for a credit note). */
  number: string;

  /**
   * For a credit note: the original invoice/receipt number this document
   * reverses (printed as "Atsauce uz rēķinu Nr.: …").
   */
  referenceNumber?: string;

  /** Issue date in ISO format "YYYY-MM-DD", e.g. "2026-06-03". */
  dateISO: string;

  /** Payer / recipient full name (person or organisation). */
  recipientName: string;

  /** Optional payer e-mail address. */
  recipientEmail?: string;

  /** Line items. At least one is expected. */
  items: InvoiceLineItem[];

  /** Grand total in integer cents. Recomputed defensively from items. */
  totalCents: number;

  /** ISO currency code shown next to amounts. Defaults to "EUR". */
  currency?: string;

  /**
   * VAT / tax note printed near the bottom. Fully parameterised so an
   * accountant can adjust the wording. Defaults to
   * "Biedrība nav PVN maksātāja."
   */
  vatNote?: string;

  /**
   * Optional "paid" note, e.g. "Apmaksāts ar SEB (tiešsaistē)".
   * When present it is rendered as a highlighted line under the total.
   */
  paidNote?: string;
};
