import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { getDb, isDbConfigured } from '@/lib/db';
import { members, payments } from '@/lib/db/schema';
import { isSebConfigured, createSebPayment } from '@/lib/seb';
import content from '@/data/content.json';
import {
  FIELD_LIMITS,
  FormInputError,
  HONEYPOT_ERROR,
  isHoneypotFilled,
  isSingleEmail,
  readFormBody,
  textField,
} from '@/lib/formInput';
import { paymentReturnUrl, requestLocale } from '@/lib/paymentReturn';
import { MEMBERSHIP_LIMIT, clientIp, consumeRateLimit, tooManyRequests } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

// Membership fee comes from content.json (source of truth). 0 = no online fee
// yet → the application is just saved as `pending` (admin approves it later).
const membersContent = (content as Record<string, unknown>).members as
  | { membershipFee?: number }
  | undefined;
const MEMBERSHIP_FEE = membersContent?.membershipFee ?? 0;

export async function POST(request: NextRequest) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Datu bāze vēl nav pieslēgta — pieteikumus pagaidām nevar saglabāt.' },
      { status: 503 }
    );
  }

  const retryAfter = consumeRateLimit(MEMBERSHIP_LIMIT, clientIp(request));
  if (retryAfter) return tooManyRequests(retryAfter, { ok: false });

  // Public endpoint: bounded body, typed fields and length limits.
  let body: Record<string, unknown>;
  let f: Record<
    | 'vards'
    | 'uzvards'
    | 'deklaretaAdrese'
    | 'personasKods'
    | 'organizacija'
    | 'regNumurs'
    | 'juridiskaAdrese'
    | 'parstavjaVards'
    | 'parstavjaUzvards'
    | 'parstavjaPersonasKods'
    | 'epasts'
    | 'telefons',
    string
  >;
  try {
    body = await readFormBody(request);
    if (isHoneypotFilled(body)) {
      return NextResponse.json({ ok: false, error: HONEYPOT_ERROR }, { status: 400 });
    }
    f = {
      vards: textField(body.vards, FIELD_LIMITS.name),
      uzvards: textField(body.uzvards, FIELD_LIMITS.name),
      deklaretaAdrese: textField(body.deklaretaAdrese, FIELD_LIMITS.address),
      personasKods: textField(body.personasKods, FIELD_LIMITS.code),
      organizacija: textField(body.organizacija, FIELD_LIMITS.name),
      regNumurs: textField(body.regNumurs, FIELD_LIMITS.code),
      juridiskaAdrese: textField(body.juridiskaAdrese, FIELD_LIMITS.address),
      parstavjaVards: textField(body.parstavjaVards, FIELD_LIMITS.name),
      parstavjaUzvards: textField(body.parstavjaUzvards, FIELD_LIMITS.name),
      parstavjaPersonasKods: textField(body.parstavjaPersonasKods, FIELD_LIMITS.code),
      epasts: textField(body.epasts, FIELD_LIMITS.email),
      telefons: textField(body.telefons, FIELD_LIMITS.phone),
    };
  } catch (error) {
    if (error instanceof FormInputError) {
      return NextResponse.json({ ok: false, error: error.message }, { status: error.status });
    }
    throw error;
  }

  const type: 'fiziska' | 'juridiska' = body.type === 'juridiska' ? 'juridiska' : 'fiziska';
  const email = f.epasts;
  const phone = f.telefons;

  if (!isSingleEmail(email)) {
    return NextResponse.json({ ok: false, error: 'Norādiet derīgu e-pastu.' }, { status: 400 });
  }
  if (!phone) {
    return NextResponse.json({ ok: false, error: 'Norādiet telefona numuru.' }, { status: 400 });
  }
  if (body.consent !== true || body.consentLegal !== true) {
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
    if (!f.vards || !f.uzvards || !f.deklaretaAdrese || !f.personasKods) {
      return NextResponse.json(
        { ok: false, error: 'Aizpildiet visus obligātos laukus.' },
        { status: 400 }
      );
    }
    fullName = `${f.vards} ${f.uzvards}`.trim();
    personalCode = f.personasKods;
    declaredAddress = f.deklaretaAdrese;
  } else {
    if (
      !f.organizacija ||
      !f.regNumurs ||
      !f.juridiskaAdrese ||
      !f.parstavjaVards ||
      !f.parstavjaUzvards ||
      !f.parstavjaPersonasKods
    ) {
      return NextResponse.json(
        { ok: false, error: 'Aizpildiet visus obligātos laukus.' },
        { status: 400 }
      );
    }
    orgName = f.organizacija;
    regNumber = f.regNumurs;
    legalAddress = f.juridiskaAdrese;
    repName = `${f.parstavjaVards} ${f.parstavjaUzvards}`.trim();
    repPersonalCode = f.parstavjaPersonasKods;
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
          customerUrl: paymentReturnUrl('/biedri', requestLocale(body.locale)),
          customerIp,
          locale: requestLocale(body.locale),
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
