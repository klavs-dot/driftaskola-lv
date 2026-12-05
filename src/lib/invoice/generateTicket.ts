/**
 * Branded event-ticket PDF (A4) with an embedded QR code. Same font-loading
 * approach as generateInvoice.ts (DejaVu Sans for LV diacritics). No DB/network.
 */

import fs from 'fs';
import path from 'path';
import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import QRCode from 'qrcode';

const ORG_NAME = 'Biedrība «Iespēju Sabiedrība»';
const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 48;

export type TicketData = {
  name: string;
  eventLabel?: string | null;
  typeLabel: string; // "Ar automašīnu" / "Līdzbraucējs"
  partySize: number;
  statusLabel: string; // "Apmaksāts" / "Gaida apmaksu" / "Atcelts"
  paid: boolean;
  ticketToken: string;
  ticketUrl: string;
};

function readFontBytes(file: string): Buffer {
  return fs.readFileSync(path.join(process.cwd(), 'src/lib/invoice/fonts', file));
}

export async function generateTicketPdf(d: TicketData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const regular = await doc.embedFont(readFontBytes('DejaVuSans.ttf'), { subset: true });
  const bold = await doc.embedFont(readFontBytes('DejaVuSans-Bold.ttf'), { subset: true });
  const page = doc.addPage([PAGE_W, PAGE_H]);

  const left = MARGIN;
  const right = PAGE_W - MARGIN;
  const text = rgb(0.13, 0.13, 0.13);
  const muted = rgb(0.45, 0.45, 0.45);
  const accent = rgb(0.9, 0.36, 0.0);
  let y = PAGE_H - MARGIN;

  // Header
  page.drawText(ORG_NAME, { x: left, y: y - 4, size: 14, font: bold, color: text });
  const title = 'BIĻETE';
  const tw = bold.widthOfTextAtSize(title, 22);
  page.drawText(title, { x: right - tw, y: y - 2, size: 22, font: bold, color: accent });
  y -= 30;
  page.drawLine({ start: { x: left, y }, end: { x: right, y }, thickness: 1.5, color: accent });
  y -= 34;

  // Details
  const rows: [string, string][] = [
    ['Dalībnieks:', d.name || '—'],
    ['Veids:', d.typeLabel],
    ['Pasākums:', d.eventLabel || '—'],
    ['Personu skaits:', String(d.partySize)],
    ['Statuss:', d.statusLabel],
  ];
  for (const [k, v] of rows) {
    page.drawText(k, { x: left, y, size: 11, font: bold, color: muted });
    page.drawText(v, { x: left + 130, y, size: 11, font: regular, color: text });
    y -= 20;
  }
  y -= 16;

  // QR code (centered)
  const pngBuf = await QRCode.toBuffer(d.ticketUrl, {
    width: 600,
    margin: 1,
    color: { dark: '#0a0a0f', light: '#ffffff' },
  });
  const png = await doc.embedPng(pngBuf);
  const qrSize = 230;
  page.drawImage(png, { x: (PAGE_W - qrSize) / 2, y: y - qrSize, width: qrSize, height: qrSize });
  y -= qrSize + 22;

  const hint = d.paid
    ? 'Uzrādi šo QR kodu pasākumā ieejā.'
    : 'Biļete kļūs derīga pēc apmaksas.';
  const hw = regular.widthOfTextAtSize(hint, 11);
  page.drawText(hint, { x: (PAGE_W - hw) / 2, y, size: 11, font: regular, color: d.paid ? text : accent });
  y -= 22;
  const code = `Kods: ${d.ticketToken}`;
  const cw = regular.widthOfTextAtSize(code, 8);
  page.drawText(code, { x: (PAGE_W - cw) / 2, y, size: 8, font: regular, color: muted });

  // Footer
  page.drawText('www.driftaskola.lv', { x: left, y: MARGIN, size: 8, font: regular, color: muted });

  return doc.save();
}
