import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { eq, and } from 'drizzle-orm';
import { PDFDocument, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { getDb, isDbConfigured, schema } from '@/lib/db';
import { isAdminAuthenticated } from '@/lib/adminAccess';

/**
 * Admin: branded PDF list of the PAID drivers or companions of one training
 * event — for printing / the gate checklist.
 *   POST { eventId, kind: 'drivers' | 'companions' }
 */


export const dynamic = 'force-dynamic';

const C = {
  text: rgb(0.13, 0.13, 0.13),
  muted: rgb(0.45, 0.45, 0.45),
  accent: rgb(0.9, 0.36, 0.0),
  rule: rgb(0.85, 0.85, 0.85),
  band: rgb(0.97, 0.97, 0.98),
};

function readFontBytes(file: string): Buffer {
  return fs.readFileSync(path.join(process.cwd(), 'src/lib/invoice/fonts', file));
}
function readPublicBytes(file: string): Buffer | null {
  try {
    return fs.readFileSync(path.join(process.cwd(), 'public', file));
  } catch {
    return null;
  }
}

type Row = { main: string; sub?: string; extra?: string };

async function buildListPdf(opts: {
  title: string;
  eventLine: string;
  countLine: string;
  rows: Row[];
}): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const regular = await doc.embedFont(readFontBytes('DejaVuSans.ttf'), { subset: true });
  const bold = await doc.embedFont(readFontBytes('DejaVuSans-Bold.ttf'), { subset: true });

  const logos: import('pdf-lib').PDFImage[] = [];
  for (const f of ['logo.png', 'iespeju-sabiedriba-logo.png']) {
    const bytes = readPublicBytes(f);
    if (bytes) {
      try {
        logos.push(await doc.embedPng(bytes));
      } catch {
        /* skip */
      }
    }
  }

  const W = 595.28, H = 841.89, M = 52;
  const CW = W - 2 * M;
  let page!: import('pdf-lib').PDFPage;
  let y = 0;

  const footer = (p: import('pdf-lib').PDFPage) => {
    p.drawLine({ start: { x: M, y: 46 }, end: { x: W - M, y: 46 }, thickness: 0.5, color: C.rule });
    const t = 'DRIFTA SKOLA — biedrība «Iespēju Sabiedrība» · www.driftaskola.lv';
    p.drawText(t, { x: (W - regular.widthOfTextAtSize(t, 8)) / 2, y: 34, size: 8, font: regular, color: C.muted });
  };
  const newPage = () => {
    page = doc.addPage([W, H]);
    footer(page);
    y = H - M;
  };
  const need = (h: number) => {
    if (y - h < 64) newPage();
  };

  newPage();

  let lx = M;
  for (const lg of logos) {
    const w = (30 * lg.width) / lg.height;
    page.drawImage(lg, { x: lx, y: y - 30, width: w, height: 30 });
    lx += w + 14;
  }
  y -= 48;
  page.drawRectangle({ x: M, y, width: CW, height: 3, color: C.accent });
  y -= 26;

  page.drawText(opts.title, { x: M, y, size: 16, font: bold, color: C.text });
  y -= 16;
  page.drawText(opts.eventLine, { x: M, y, size: 10, font: regular, color: C.muted });
  y -= 14;
  page.drawText(opts.countLine, { x: M, y, size: 10, font: bold, color: C.accent });
  y -= 24;

  if (opts.rows.length === 0) {
    page.drawText('Nav neviena apmaksāta pieteikuma.', { x: M, y, size: 11, font: regular, color: C.muted });
  }

  opts.rows.forEach((row, i) => {
    need(30);
    if (i % 2 === 0) {
      page.drawRectangle({ x: M, y: y - 7, width: CW, height: 24, color: C.band });
    }
    page.drawText(String(i + 1) + '.', { x: M + 6, y, size: 10.5, font: bold, color: C.muted });
    page.drawText(row.main, { x: M + 32, y, size: 10.5, font: bold, color: C.text });
    let x2 = M + 32 + bold.widthOfTextAtSize(row.main, 10.5) + 10;
    if (row.sub) {
      page.drawText(row.sub, { x: x2, y, size: 9.5, font: regular, color: C.muted });
      x2 += regular.widthOfTextAtSize(row.sub, 9.5) + 10;
    }
    if (row.extra) {
      page.drawText(row.extra, { x: x2, y, size: 9.5, font: bold, color: C.accent });
    }
    y -= 24;
  });

  return doc.save();
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: 'Nav autorizēts' }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ error: 'Datu bāze nav konfigurēta.' }, { status: 503 });
  }

  let body: { eventId?: string; kind?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Nederīgs pieprasījums.' }, { status: 400 });
  }
  const { eventId } = body;
  const kind = body.kind === 'companions' ? 'companions' : 'drivers';
  if (!eventId) {
    return NextResponse.json({ error: 'Trūkst eventId.' }, { status: 400 });
  }

  try {
    const db = getDb();
    const [ev] = await db
      .select()
      .from(schema.trainingEvents)
      .where(eq(schema.trainingEvents.id, eventId))
      .limit(1);
    if (!ev) {
      return NextResponse.json({ error: 'Treniņš nav atrasts.' }, { status: 404 });
    }

    const regs = await db
      .select()
      .from(schema.registrations)
      .where(and(eq(schema.registrations.eventId, eventId), eq(schema.registrations.status, 'paid')));

    const rows: Row[] = [];
    if (kind === 'drivers') {
      for (const r of regs.filter((r) => r.type === 'car')) {
        rows.push({
          main: r.driverName || r.email || '—',
          sub: r.carModel || undefined,
          extra: r.visitorCount > 0 ? `+ ${r.visitorCount} līdzbraucēji` : undefined,
        });
      }
    } else {
      const parts = regs.length
        ? await db.select().from(schema.participants)
        : [];
      const regIds = new Set(regs.map((r) => r.id));
      const regById = new Map(regs.map((r) => [r.id, r]));
      for (const p of parts) {
        if (!regIds.has(p.registrationId)) continue;
        const r = regById.get(p.registrationId)!;
        rows.push({ main: p.name, sub: r.driverName ? `pie: ${r.driverName}` : undefined });
      }
    }
    rows.sort((a, b) => a.main.localeCompare(b.main, 'lv'));

    const title = kind === 'drivers' ? 'BRAUCĒJU SARAKSTS' : 'LĪDZBRAUCĒJU SARAKSTS';
    const eventLine = [ev.label, ev.timeText, ev.location].filter(Boolean).join(' · ');
    const countLine =
      (kind === 'drivers' ? 'Apmaksāti braucēji: ' : 'Apmaksāti līdzbraucēji: ') + rows.length;
    const pdf = await buildListPdf({ title, eventLine, countLine, rows });

    const fname = `${kind === 'drivers' ? 'brauceji' : 'lidzbrauceji'}-${(ev.eventDate || 'trenins')}.pdf`;
    return new NextResponse(Buffer.from(pdf), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${fname}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return NextResponse.json({ error: 'Neizdevās izveidot PDF: ' + String(err) }, { status: 500 });
  }
}
