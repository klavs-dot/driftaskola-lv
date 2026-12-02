import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { eq, inArray } from 'drizzle-orm';
import { getDb, isDbConfigured } from '@/lib/db';
import { registrations, participants, payments, members, trainingEvents } from '@/lib/db/schema';
import { isSebConfigured, createSebPayment } from '@/lib/seb';
import { namesMatch, emailsMatch, phonesMatch } from '@/lib/members';
import {
  FIELD_LIMITS,
  FormInputError,
  HONEYPOT_ERROR,
  MAX_VISITORS,
  isHoneypotFilled,
  isSingleEmail,
  isUuid,
  readFormBody,
  textField,
  textList,
} from '@/lib/formInput';
import { isTrainingFull, isTrainingUpcoming, paidCarPlaces } from '@/lib/trainingEvents';
import { paymentReturnUrl, requestLocale } from '@/lib/paymentReturn';
import { SIGNUP_LIMIT, clientIp, consumeRateLimit, tooManyRequests } from '@/lib/rateLimit';
import content from '@/data/content.json';

export const dynamic = 'force-dynamic';

// Public origin used for the SEB (EveryPay) customer return URL.
const SITE_URL = (process.env.SITE_URL || 'https://www.driftaskola.lv').replace(/\/$/, '');

// Prices come from content.json so the server is the source of truth — the
// client-side total is never trusted.
const ts = (content as Record<string, unknown>).trainingSignup as
  | {
      withCar?: { memberPrice?: number; nonMemberPrice?: number; addVisitorPrice?: number };
      asVisitor?: { price?: number };
    }
  | undefined;

const MEMBER_PRICE = ts?.withCar?.memberPrice ?? 50;
const NON_MEMBER_PRICE = ts?.withCar?.nonMemberPrice ?? 70;
const ADD_VISITOR_PRICE = ts?.withCar?.addVisitorPrice ?? 5;
const VISITOR_PRICE = ts?.asVisitor?.price ?? 5;

function eur(n: number) {
  return Math.round(n * 100); // → cents
}

export async function POST(request: NextRequest) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Datu bāze vēl nav pieslēgta — pieteikumus pagaidām nevar saglabāt.' },
      { status: 503 }
    );
  }

  const retryAfter = consumeRateLimit(SIGNUP_LIMIT, clientIp(request));
  if (retryAfter) return tooManyRequests(retryAfter, { ok: false });

  // Public endpoint: bounded body, typed fields and length limits.
  let type: 'car' | 'visitor';
  let email: string;
  let phone: string;
  let visitorNames: string[];
  let driverNameInput: string;
  let carModelInput: string;
  let companionOfInput: string;
  let body: Record<string, unknown>;
  try {
    body = await readFormBody(request);
    if (isHoneypotFilled(body)) {
      return NextResponse.json({ ok: false, error: HONEYPOT_ERROR }, { status: 400 });
    }
    if (body.type !== 'car' && body.type !== 'visitor') {
      return NextResponse.json({ ok: false, error: 'Nederīgs pieteikuma veids.' }, { status: 400 });
    }
    type = body.type;
    email = textField(body.email, FIELD_LIMITS.email);
    phone = textField(body.phone, FIELD_LIMITS.phone);
    driverNameInput = textField(body.driverName, FIELD_LIMITS.name);
    carModelInput = textField(body.carModel, FIELD_LIMITS.carModel);
    companionOfInput = textField(body.companionOf, FIELD_LIMITS.name);
    // Normalise visitor names (non-empty, trimmed, bounded).
    visitorNames = textList(
      body.visitors,
      MAX_VISITORS,
      FIELD_LIMITS.name,
      `Vienā pieteikumā var norādīt ne vairāk kā ${MAX_VISITORS} līdzbraucējus.`
    );
  } catch (error) {
    if (error instanceof FormInputError) {
      return NextResponse.json({ ok: false, error: error.message }, { status: error.status });
    }
    throw error;
  }

  if (!isSingleEmail(email)) {
    return NextResponse.json({ ok: false, error: 'Norādi derīgu e-pastu.' }, { status: 400 });
  }

  // Phone is now mandatory for every registration.
  if (!phone) {
    return NextResponse.json({ ok: false, error: 'Norādi telefona numuru.' }, { status: 400 });
  }

  if (body.agreeRules !== true || body.agreeData !== true || body.agreeLegal !== true) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Jāpiekrīt noteikumiem, datu apstrādei un lietošanas noteikumiem / privātuma politikai / norēķinu kārtībai.',
      },
      { status: 400 }
    );
  }

  // --- Server-side price computation -------------------------------------
  let basePriceCents = 0;
  let visitorCount = 0;
  let driverName: string | null = null;
  let carModel: string | null = null;
  const isMember = body.isMember === true;
  const locale = requestLocale(body.locale);

  if (type === 'car') {
    driverName = driverNameInput;
    carModel = carModelInput;
    if (!driverName) {
      return NextResponse.json({ ok: false, error: 'Norādi vārdu un uzvārdu.' }, { status: 400 });
    }
    if (!carModel) {
      return NextResponse.json(
        { ok: false, error: 'Norādi auto marku un modeli.' },
        { status: 400 }
      );
    }
    basePriceCents = eur(isMember ? MEMBER_PRICE : NON_MEMBER_PRICE);
    visitorCount = visitorNames.length;
  } else {
    // companion-only: at least one companion, and the participant they belong
    // to is mandatory (there are no public events — every companion comes with
    // a participant). Stored in driverName, which is otherwise unused here.
    if (visitorNames.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'Pievieno vismaz vienu līdzbraucēju.' },
        { status: 400 }
      );
    }
    driverName = companionOfInput || null;
    if (!driverName) {
      return NextResponse.json(
        { ok: false, error: 'Norādi dalībnieku, kuram esi līdzbraucējs (vārds, uzvārds).' },
        { status: 400 }
      );
    }
    visitorCount = visitorNames.length;
  }

  const perVisitor = type === 'car' ? ADD_VISITOR_PRICE : VISITOR_PRICE;
  const totalCents = basePriceCents + visitorCount * eur(perVisitor);

  try {
    const db = getDb();

    // --- Training-date resolution ------------------------------------------
    // Dates now live in the `training_events` table (managed from the admin).
    // A date is MANDATORY — without an upcoming training there is nothing to
    // sign up (or pay) for — and it must exist, be published and not be over.
    const dateId = body.dateId;
    if (!dateId) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Izvēlies treniņa datumu. Ja neviens datums nav pieejams, nākošais treniņš tiks izziņots drīzumā.',
        },
        { status: 400 }
      );
    }
    const [ev] = isUuid(dateId)
      ? await db.select().from(trainingEvents).where(eq(trainingEvents.id, dateId)).limit(1)
      : [];
    if (!ev || !ev.published || !isTrainingUpcoming(ev)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Izvēlētais treniņa datums vairs nav pieejams. Pārlādē lapu un izvēlies aktuālo datumu.',
        },
        { status: 400 }
      );
    }
    const eventId = ev.id;
    const eventLabel = ev.label;

    // --- Capacity ------------------------------------------------------------
    // Only PAID car registrations take a place. Pending sign-ups do not reserve
    // one, so several people may pay for the last place at the same time; a
    // completed payment is never rejected afterwards.
    if (type === 'car' && ev.capacity) {
      const taken = (await paidCarPlaces([eventId])).get(eventId) ?? 0;
      if (isTrainingFull(ev.capacity, taken)) {
        return NextResponse.json(
          {
            ok: false,
            error:
              'Visas vietas ar automašīnu šim treniņam jau ir aizņemtas. Vari pieteikties kā līdzbraucējs vai izvēlēties citu datumu.',
          },
          { status: 409 }
        );
      }
    }

    // --- Member-price verification -----------------------------------------
    // If the "Esmu biedrs" box is ticked, the discounted price only applies
    // when the entered name + e-mail + phone match an approved member in our
    // register. Names are matched diacritic- and order-insensitively; phone is
    // only enforced when we actually have one on file for that member.
    if (type === 'car' && isMember) {
      const approved = await db
        .select()
        .from(members)
        .where(inArray(members.status, ['active', 'supporter']));
      const matched = approved.find(
        (m) =>
          namesMatch(driverName, m.fullName) &&
          emailsMatch(email, m.email) &&
          (!m.phone || phonesMatch(phone, m.phone))
      );
      if (!matched) {
        return NextResponse.json(
          {
            ok: false,
            error:
              'Norādītie dati (vārds, uzvārds, e-pasts vai telefons) nesakrīt ar mūsu biedru reģistru. Pārbaudi datus vai noņem atzīmi «Esmu biedrs».',
          },
          { status: 400 }
        );
      }
    }

    // QR ticket token — unguessable, encoded into the customer's QR code.
    const ticketToken = randomUUID();
    const ticketUrl = `${SITE_URL}/bilete/${ticketToken}`;
    const registrationId = await db.transaction(async (tx) => {
      const [reg] = await tx
        .insert(registrations)
        .values({
          type,
          eventId,
          eventLabel,
          driverName,
          carModel,
          email,
          phone,
          isMemberClaimed: type === 'car' ? isMember : false,
          basePriceCents,
          visitorCount,
          totalCents,
          status: 'pending',
          consentRules: true,
          consentData: true,
          ticketToken,
        })
        .returning({ id: registrations.id });

      if (visitorNames.length > 0) {
        await tx.insert(participants).values(
          visitorNames.map((name) => ({ registrationId: reg.id, name }))
        );
      }
      return reg.id;
    });

    // --- Online payment (SEB / EveryPay) -----------------------------------
    // Only when SEB is configured (SEB_EVERYPAY_API_USERNAME / _API_SECRET /
    // _ACCOUNT_NAME). Create a payment row, then a SEB hosted one-off payment,
    // and return its checkout URL so the client can redirect. The registration
    // stays `pending` until the EveryPay callback (/api/seb-webhook) confirms it
    // is actually paid.
    // NOTE: the Callback URL must be set in the SEB / EveryPay merchant portal
    // (E-shop settings) to `${SITE_URL}/api/seb-webhook`.
    if (isSebConfigured()) {
      try {
        const [pay] = await db
          .insert(payments)
          .values({
            registrationId,
            provider: 'seb',
            amountCents: totalCents,
            currency: 'EUR',
            status: 'pending',
            reference: registrationId,
          })
          .returning({ id: payments.id });

        // Customer IP improves EveryPay's fraud checks (optional).
        const fwd = request.headers.get('x-forwarded-for');
        const customerIp = fwd ? fwd.split(',')[0].trim() : undefined;

        const payment = await createSebPayment({
          // order_reference = our payment-row id (unique per attempt, so retries
          // never clash). The webhook still matches by payment_reference.
          reference: pay.id,
          amountCents: totalCents,
          email,
          customerUrl: paymentReturnUrl('/pieteikties-treninam', locale),
          customerIp,
          locale,
        });

        await db
          .update(payments)
          .set({
            providerPurchaseId: payment.payment_reference,
            checkoutUrl: payment.payment_link,
            updatedAt: new Date(),
          })
          .where(eq(payments.id, pay.id));

        return NextResponse.json({
          ok: true,
          registrationId,
          totalCents,
          checkoutUrl: payment.payment_link,
          ticketToken,
          ticketUrl,
        });
      } catch (payErr) {
        console.error('SEB payment creation failed:', payErr);
        return NextResponse.json(
          { ok: false, error: 'Neizdevās izveidot maksājumu. Mēģini vēlreiz vai sazinies ar mums.' },
          { status: 502 }
        );
      }
    }

    // Interim flow (SEB not configured): registration stored as `pending`,
    // no online payment — the client shows an honest "we'll contact you" notice.
    return NextResponse.json({ ok: true, registrationId, totalCents, ticketToken, ticketUrl });
  } catch (err) {
    console.error('treninu-pieteikums insert failed:', err);
    return NextResponse.json(
      { ok: false, error: 'Neizdevās saglabāt pieteikumu. Mēģini vēlreiz.' },
      { status: 500 }
    );
  }
}
