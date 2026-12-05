/**
 * Pure, framework-agnostic invoice / receipt PDF generator.
 *
 * No Next.js, DB or network access. Given InvoiceData it returns PDF bytes.
 * Uses pdf-lib with an embedded Unicode TTF (DejaVu Sans) so Latvian
 * diacritics (ā č ē ģ ī ķ ļ ņ š ū ž) render correctly.
 *
 * The only environmental assumption: the bundled fonts live next to this
 * module under ./fonts and are read from disk at call time. process.cwd() is
 * the Next.js app root at runtime.
 */

import fs from 'fs';
import path from 'path';
import { PDFDocument, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import type { InvoiceData, InvoiceLineItem } from './types';

/* -------------------------------------------------------------------------- */
/* Organisation details — edit here if the registration data changes.         */
/* -------------------------------------------------------------------------- */

const ORG = {
  name: 'Biedrība «Iespēju Sabiedrība»',
  regNr: 'Reģ. Nr. 40008341122',
  address: 'Juridiskā adrese: Ganību iela 197/205, Liepāja, LV-3407',
  email: 'E-pasts: biedriba@driftaskola.lv',
  web: 'Web: www.driftaskola.lv',
  bank: 'Banka: SEB banka',
  iban: 'Konts: LV57UNLA0055004918525',
  publicBenefit:
    'Sabiedriskā labuma organizācijas statuss: spēkā esošs (03.03.2025.)',
} as const;

const DEFAULT_VAT_NOTE = 'Biedrība nav PVN maksātāja.';
const DEFAULT_CURRENCY = 'EUR';

/* -------------------------------------------------------------------------- */
/* Layout constants (A4, points).                                             */
/* -------------------------------------------------------------------------- */

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 48;
const CONTENT_W = PAGE_W - MARGIN * 2;

const COLOR = {
  text: rgb(0.13, 0.13, 0.13),
  muted: rgb(0.45, 0.45, 0.45),
  rule: rgb(0.8, 0.8, 0.8),
  ruleStrong: rgb(0.3, 0.3, 0.3),
  headerBand: rgb(0.95, 0.95, 0.96),
  accent: rgb(0.9, 0.36, 0.0), // Drifta Skola orange
  paidBg: rgb(0.9, 0.96, 0.9),
  paidText: rgb(0.1, 0.45, 0.15),
} as const;

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** 3000 -> "30,00". Latvian comma decimal separator. */
export function formatCents(cents: number): string {
  const safe = Math.round(Number.isFinite(cents) ? cents : 0);
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const euros = Math.floor(abs / 100);
  const rem = abs % 100;
  return `${sign}${euros},${rem.toString().padStart(2, '0')}`;
}

/** "30,00 EUR" */
function formatMoney(cents: number, currency: string): string {
  return `${formatCents(cents)} ${currency}`;
}

/** Load a bundled font file relative to the app root. */
function readFontBytes(file: string): Buffer {
  const p = path.join(process.cwd(), 'src/lib/invoice/fonts', file);
  return fs.readFileSync(p);
}

/** Optional logo file from public/ (transparent PNG). Returns null if missing. */
function readPublicBytes(file: string): Buffer | null {
  try {
    return fs.readFileSync(path.join(process.cwd(), 'public', file));
  } catch {
    return null;
  }
}

/**
 * Truncate a string with an ellipsis so it fits within maxWidth at the given
 * size/font. Keeps the table from overflowing for very long descriptions.
 */
function fitText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string {
  if (font.widthOfTextAtSize(text, size) <= maxWidth) return text;
  const ellipsis = '…';
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    const candidate = text.slice(0, mid) + ellipsis;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) lo = mid;
    else hi = mid - 1;
  }
  return text.slice(0, lo) + ellipsis;
}

type Ctx = {
  page: PDFPage;
  regular: PDFFont;
  bold: PDFFont;
};

function drawText(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  opts: { size?: number; bold?: boolean; color?: ReturnType<typeof rgb> } = {},
) {
  const { size = 10, bold = false, color = COLOR.text } = opts;
  ctx.page.drawText(text, {
    x,
    y,
    size,
    font: bold ? ctx.bold : ctx.regular,
    color,
  });
}

/** Right-align text so its right edge sits at xRight. */
function drawTextRight(
  ctx: Ctx,
  text: string,
  xRight: number,
  y: number,
  opts: { size?: number; bold?: boolean; color?: ReturnType<typeof rgb> } = {},
) {
  const { size = 10, bold = false } = opts;
  const font = bold ? ctx.bold : ctx.regular;
  const w = font.widthOfTextAtSize(text, size);
  drawText(ctx, text, xRight - w, y, opts);
}

function hline(
  ctx: Ctx,
  x1: number,
  x2: number,
  y: number,
  color = COLOR.rule,
  thickness = 0.75,
) {
  ctx.page.drawLine({
    start: { x: x1, y },
    end: { x: x2, y },
    thickness,
    color,
  });
}

/* -------------------------------------------------------------------------- */
/* Main entry point                                                           */
/* -------------------------------------------------------------------------- */

export async function generateInvoicePdf(
  data: InvoiceData,
): Promise<Uint8Array> {
  const currency = data.currency?.trim() || DEFAULT_CURRENCY;
  const vatNote = data.vatNote?.trim() || DEFAULT_VAT_NOTE;
  const isReceipt = data.docType === 'receipt';
  const isCredit = data.docType === 'credit';
  const title = isCredit ? 'KREDĪTRĒĶINS' : isReceipt ? 'KVĪTS' : 'RĒĶINS';

  // Defensive recompute of line sums and grand total from integer cents.
  const items: InvoiceLineItem[] = (data.items ?? []).map((it) => {
    const computed = Math.round(it.qty * it.unitPriceCents);
    return { ...it, sumCents: computed };
  });
  const computedTotal = items.reduce((acc, it) => acc + it.sumCents, 0);
  // Prefer the recomputed total; fall back to provided if no items.
  const totalCents =
    items.length > 0
      ? computedTotal
      : Math.round(Number.isFinite(data.totalCents) ? data.totalCents : 0);

  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  const regular = await pdfDoc.embedFont(readFontBytes('DejaVuSans.ttf'), {
    subset: true,
  });
  const bold = await pdfDoc.embedFont(readFontBytes('DejaVuSans-Bold.ttf'), {
    subset: true,
  });

  // Header logos (optional, transparent PNGs from public/): Drifta Skola +
  // Iespēju Sabiedrība, shown side by side. Silently skipped if unavailable.
  const logoImages: Array<{ width: number; height: number; image: import('pdf-lib').PDFImage }> = [];
  for (const f of ['logo.png', 'iespeju-sabiedriba-logo.png']) {
    const bytes = readPublicBytes(f);
    if (!bytes) continue;
    try {
      const img = await pdfDoc.embedPng(bytes);
      logoImages.push({ width: img.width, height: img.height, image: img });
    } catch {
      /* skip a logo that can't be embedded */
    }
  }

  const page = pdfDoc.addPage([PAGE_W, PAGE_H]);
  const ctx: Ctx = { page, regular, bold };

  const left = MARGIN;
  const right = PAGE_W - MARGIN;
  let y = PAGE_H - MARGIN;

  /* ---- Header: logos (left) + doc title (right) ---- */
  const metaLabel = isCredit ? 'Kredītrēķina Nr.:' : isReceipt ? 'Kvīts Nr.:' : 'Rēķina Nr.:';
  const drawMeta = (startY: number) => {
    drawTextRight(ctx, `${metaLabel} ${data.number}`, right, startY, { size: 10, bold: true });
    drawTextRight(ctx, `Datums: ${formatDateLv(data.dateISO)}`, right, startY - 14, { size: 10 });
  };

  if (logoImages.length > 0) {
    // Both logos top-left, side by side, scaled to a common height.
    const logoH = 30;
    let lx = left;
    for (const lg of logoImages) {
      const w = (logoH * lg.width) / lg.height;
      page.drawImage(lg.image, { x: lx, y: y - logoH, width: w, height: logoH });
      lx += w + 16;
    }
    // Document title top-right, vertically centered against the logo band.
    drawTextRight(ctx, title, right, y - 21, { size: 22, bold: true, color: COLOR.accent });
    y -= logoH + 14;
    drawMeta(y);
    // Org name (left) above the requisites.
    drawText(ctx, ORG.name, left, y, { size: 11, bold: true, color: COLOR.text });
    y -= 14;
  } else {
    // Text-only fallback (logos unavailable).
    drawText(ctx, ORG.name, left, y - 4, { size: 15, bold: true, color: COLOR.text });
    drawTextRight(ctx, title, right, y - 2, { size: 22, bold: true, color: COLOR.accent });
    y -= 22;
    drawMeta(PAGE_H - MARGIN - 26);
  }

  // Org sub-lines (left).
  const orgLines = [ORG.regNr, ORG.address, ORG.email, ORG.web];
  for (const line of orgLines) {
    drawText(ctx, line, left, y, { size: 8.5, color: COLOR.muted });
    y -= 11.5;
  }

  // Accent separator under header.
  y -= 4;
  hline(ctx, left, right, y, COLOR.accent, 1.5);
  y -= 24;

  /* ---- Recipient block ---- */
  drawText(ctx, 'Maksātājs:', left, y, { size: 10, bold: true });
  y -= 15;
  drawText(ctx, data.recipientName || '—', left, y, { size: 11 });
  y -= 14;
  if (data.recipientEmail) {
    drawText(ctx, data.recipientEmail, left, y, {
      size: 9.5,
      color: COLOR.muted,
    });
    y -= 14;
  }
  y -= 12;

  // Credit-note reference to the original document.
  if (isCredit && data.referenceNumber) {
    drawText(
      ctx,
      `Naudas atgriešanas (kredīt)rēķins. Atsauce uz dokumentu Nr.: ${data.referenceNumber}`,
      left,
      y,
      { size: 9.5, bold: true, color: COLOR.accent }
    );
    y -= 20;
  }

  /* ---- Line-item table ---- */
  // Column x positions. Content width is ~499pt (left..right).
  // Numeric columns use their RIGHT edge; gaps are sized so the
  // "Cena (EUR)" / "Summa (EUR)" headers never collide.
  const colNrX = left + 4; // "Nr." left edge
  const colDescX = left + 30; // description left edge
  const colQtyRight = left + 320; // qty right edge
  const colPriceRight = left + 415; // price right edge
  const colSumRight = right; // sum right edge (~499)

  const rowH = 22;
  const headerH = 22;

  // Header band background.
  page.drawRectangle({
    x: left,
    y: y - headerH + 6,
    width: CONTENT_W,
    height: headerH,
    color: COLOR.headerBand,
  });

  const headTextY = y - headerH + 13;
  drawText(ctx, 'Nr.', colNrX, headTextY, { size: 9, bold: true });
  drawText(ctx, 'Apraksts', colDescX, headTextY, { size: 9, bold: true });
  drawTextRight(ctx, 'Daudz.', colQtyRight, headTextY, { size: 9, bold: true });
  drawTextRight(ctx, `Cena (${currency})`, colPriceRight, headTextY, {
    size: 9,
    bold: true,
  });
  drawTextRight(ctx, `Summa (${currency})`, colSumRight, headTextY, {
    size: 9,
    bold: true,
  });

  // Top rule of table.
  hline(ctx, left, right, y + 6, COLOR.ruleStrong, 0.75);
  y -= headerH;
  // Rule under header row.
  hline(ctx, left, right, y + 6, COLOR.rule, 0.75);

  const descMaxW = colQtyRight - colDescX - 60;

  if (items.length === 0) {
    drawText(ctx, '—', colDescX, y - 9, { size: 10, color: COLOR.muted });
    y -= rowH;
    hline(ctx, left, right, y + 6, COLOR.rule, 0.5);
  } else {
    items.forEach((it, i) => {
      const baseY = y - 9;
      drawText(ctx, String(i + 1), colNrX, baseY, { size: 9.5 });
      drawText(ctx, fitText(it.description, regular, 9.5, descMaxW), colDescX, baseY, {
        size: 9.5,
      });
      drawTextRight(ctx, formatQty(it.qty), colQtyRight, baseY, { size: 9.5 });
      drawTextRight(ctx, formatCents(it.unitPriceCents), colPriceRight, baseY, {
        size: 9.5,
      });
      drawTextRight(ctx, formatCents(it.sumCents), colSumRight, baseY, {
        size: 9.5,
      });
      y -= rowH;
      hline(ctx, left, right, y + 6, COLOR.rule, 0.5);
    });
  }

  /* ---- Total ---- */
  y -= 10;
  const totalLabel = isCredit ? 'Atgriežamā summa:' : isReceipt ? 'Kopā:' : 'Kopā apmaksai:';
  // Box the total on the right side.
  const totalBoxX = left + 300;
  page.drawRectangle({
    x: totalBoxX,
    y: y - 8,
    width: right - totalBoxX,
    height: 24,
    color: COLOR.headerBand,
  });
  drawText(ctx, totalLabel, totalBoxX + 8, y - 1, { size: 11, bold: true });
  drawTextRight(ctx, formatMoney(totalCents, currency), colSumRight, y - 1, {
    size: 12,
    bold: true,
  });
  y -= 34;

  /* ---- Paid note (optional) ---- */
  if (data.paidNote && data.paidNote.trim()) {
    const note = data.paidNote.trim();
    const noteW = regular.widthOfTextAtSize(note, 10) + 20;
    page.drawRectangle({
      x: left,
      y: y - 6,
      width: Math.min(noteW, CONTENT_W),
      height: 20,
      color: COLOR.paidBg,
    });
    drawText(ctx, note, left + 10, y, {
      size: 10,
      bold: true,
      color: COLOR.paidText,
    });
    y -= 30;
  }

  /* ---- VAT / legal note ---- */
  y -= 6;
  drawText(ctx, vatNote, left, y, { size: 9.5, color: COLOR.text });
  y -= 14;
  drawText(ctx, ORG.publicBenefit, left, y, {
    size: 8.5,
    color: COLOR.muted,
  });

  /* ---- Footer: bank details + separator, pinned near bottom ---- */
  const footerY = MARGIN + 28;
  hline(ctx, left, right, footerY + 22, COLOR.rule, 0.75);
  drawText(ctx, `${ORG.bank}    ${ORG.iban}`, left, footerY + 8, {
    size: 9,
    bold: true,
    color: COLOR.text,
  });
  drawText(
    ctx,
    `${ORG.name}  ·  ${ORG.regNr.replace('Reģ. Nr. ', 'Reģ. Nr. ')}`,
    left,
    footerY - 4,
    { size: 8, color: COLOR.muted },
  );
  drawTextRight(ctx, 'www.driftaskola.lv', right, footerY - 4, {
    size: 8,
    color: COLOR.muted,
  });

  return pdfDoc.save();
}

/* -------------------------------------------------------------------------- */
/* Small formatters                                                           */
/* -------------------------------------------------------------------------- */

/** "2026-06-03" -> "03.06.2026." (Latvian date style). Falls back to input. */
function formatDateLv(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  if (!m) return iso ?? '';
  const [, yyyy, mm, dd] = m;
  return `${dd}.${mm}.${yyyy}.`;
}

/** Quantity: integers as-is, fractionals with comma decimal. */
function formatQty(qty: number): string {
  if (!Number.isFinite(qty)) return '0';
  if (Number.isInteger(qty)) return String(qty);
  return qty.toFixed(2).replace('.', ',');
}
