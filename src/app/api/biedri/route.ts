import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb, isDbConfigured } from '@/lib/db';
import { members, payments } from '@/lib/db/schema';
import { isSebConfigured, createSebPayment } from '@/lib/seb';
import content from '@/data/content.json';

export const dynamic = 'force-dynamic';

// Public origin used for the SEB (EveryPay) customer return URL.
const SITE_URL = (process.env.SITE_URL || 'https://www.driftaskola.lv').replace(/\/$/, '');

// Membership fee comes from content.json (source of truth). 0 = no online fee
// yet → the application is just saved as `pending` (admin approves it later).
const membersContent = (content as Record<string, unknown>).members as
  | { membershipFee?: number }
  | undefined;
const MEMBERSHIP_FEE = membersContent?.membershipFee ?? 0;

type Body = {
  type?: 'fiziska' | 'juridiska';
  vards?: string;
  uzvards?: string;
  deklaretaAdrese?: string;
  personasKods?: string;
  organizacija?: string;
  regNumurs?: string;
  juridiskaAdrese?: string;
  parstavjaVards?: string;
  parstavjaUzvards?: string;
  parstavjaPersonasKods?: string;
  epasts?: string;
  telefons?: string;
  publicity?: 'publicet' | 'cenzet';
  consent?: boolean;
  consentLegal?: boolean;
};

const s = (v: string | undefined) => (v || '').trim();

export async function POST(request: NextRequest) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Datu bāze vēl nav pieslēgta — pieteikumus pagaidām nevar saglabāt.' },
      { status: 503 }
    );
  }

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: 'Nederīgs pieprasījums.' }, { status: 400 });
  }

  const type: 'fiziska' | 'juridiska' = body.type === 'juridiska' ? 'juridiska' : 'fiziska';
  const email = s(body.epasts);
  const phone = s(body.telefons);

  if (!email || !email.includes('@')) {
    return NextResponse.json({ ok: false, error: 'Norādiet derīgu e-pastu.' }, { status: 400 });
  }
  if (!phone) {
    return NextResponse.json({ ok: false, error: 'Norādiet telefona numuru.' }, { status: 400 });
  }
  if (!body.consent || !body.consentLegal) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Jāapliecina piekrišana datu apstrādei un lietošanas noteikumiem / privātuma politikai / norēķinu kārtībai.',
      },
      { status: 400 }
    );
  }
  const publicityMode: 'publicet' | 'cenzet' = body.publicity === 'publicet' ? 'publicet' : 'cenzet';

  // Build the member record, validating that every required field per type is
  // present (the form marks them all required, this is the server-side guard).
  let fullName = '';
  let orgName: string | null = null;
  let regNumber: string | null = null;
  let legalAddress: string | null = null;
  let repName: string | null = null;
  let repPersonalCode: string | null = null;
  let personalCode: string | null = null;
  let declaredAddress: string | null = null;

  if (type === 'fiziska') {
    const vards = s(body.vards);
    const uzvards = s(body.uzvards);
    const adrese = s(body.deklaretaAdrese);
    const kods = s(body.personasKods);
    if (!vards || !uzvards || !adrese || !kods) {
      return NextResponse.json(
        { ok: false, error: 'Aizpildiet visus obligātos laukus.' },
        { status: 400 }
      );
    }
    fullName = `${vards} ${uzvards}`.trim();
    personalCode = kods;
    declaredAddress = adrese;
  } else {
    const org = s(body.organizacija);
    const reg = s(body.regNumurs);
    const jadr = s(body.juridiskaAdrese);
    const pv = s(body.parstavjaVards);
    const pu = s(body.parstavjaUzvards);
    const pk = s(body.parstavjaPersonasKods);
    if (!org || !reg || !jadr || !pv || !pu || !pk) {
      return NextResponse.json(
        { ok: false, error: 'Aizpildiet visus obligātos laukus.' },
        { status: 400 }
      );
    }
    orgName = org;
    regNumber = reg;
    legalAddress = jadr;
    repName = `${pv} ${pu}`.trim();
    repPersonalCode = pk;
    fullName = repName;
  }

  try {
    const db = getDb();
    const [mem] = await db
      .insert(members)
      .values({
        type,
        fullName,
        email,
        phone,
        personalCode,
        declaredAddress,
        orgName,
        regNumber,
        legalAddress,
        repName,
        repPersonalCode,
        status: 'pending',
        publicityConsent: true,
        publicityMode,
      })
      .returning({ id: members.id });

    // --- Optional online membership payment --------------------------------
    // Only when a fee is configured (members.membershipFee > 0) AND SEB is live.
    // Mirrors the training flow: create a payment row, a SEB hosted payment, and
    // return its checkout URL. The /api/seb-webhook flips the member to
    // 'supporter' once the payment settles.
    if (MEMBERSHIP_FEE > 0 && isSebConfigured()) {
      try {
        const amountCents = Math.round(MEMBERSHIP_FEE * 100);
        const [pay] = await db
          .insert(payments)
          .values({
            memberId: mem.id,
            provider: 'seb',
            amountCents,
            currency: 'EUR',
            status: 'pending',
            reference: mem.id,
          })
          .returning({ id: payments.id });

        const fwd = request.headers.get('x-forwarded-for');
        const customerIp = fwd ? fwd.split(',')[0].trim() : undefined;

        const payment = await createSebPayment({
          reference: pay.id,
          amountCents,
          email,
          customerUrl: `${SITE_URL}/biedri?status=return`,
          customerIp,
          locale: 'lv',
        });

        await db
          .update(payments)
          .set({
            providerPurchaseId: payment.payment_reference,
            checkoutUrl: payment.payment_link,
            updatedAt: new Date(),
          })
          .where(eq(payments.id, pay.id));

        return NextResponse.json({ ok: true, memberId: mem.id, checkoutUrl: payment.payment_link });
      } catch (payErr) {
        console.error('SEB membership payment creation failed:', payErr);
        return NextResponse.json(
          { ok: false, error: 'Neizdevās izveidot maksājumu. Mēģiniet vēlreiz vai sazinieties ar mums.' },
          { status: 502 }
        );
      }
    }

    // Interim flow (no fee set or SEB not live): saved as `pending`. The admin
    // approves/marks it paid, which makes it appear in the public list.
    return NextResponse.json({ ok: true, memberId: mem.id });
  } catch (err) {
    console.error('biedri insert failed:', err);
    return NextResponse.json(
      { ok: false, error: 'Neizdevās saglabāt pieteikumu. Mēģiniet vēlreiz.' },
      { status: 500 }
    );
  }
}
