// SEB e-commerce gateway client — powered by the EveryPay API v4.
// SEB docs:  https://support.ecommerce.sebgroup.com/lv/collections/16471151-pielagota-integracija
// EveryPay:  https://support.every-pay.com/downloads/everypay_apiv4_integration_documentation.pdf
//
// Auth:  HTTP Basic  ->  Authorization: Basic base64(api_username:api_secret)
// Create a hosted one-off payment:  POST {base}/payments/oneoff
// Check status:                     GET  {base}/payments/{payment_reference}?api_username=...
// amount is a DECIMAL EUR STRING ("30.00"); our DB stores integer cents -> convert.
//
// Fully optional, exactly like the old Klix module: when the SEB_EVERYPAY_*
// credentials are not set, isSebConfigured() returns false and callers fall back
// to the interim flow (registration saved as `pending`, no online payment).
// Nothing here runs at import time, so the app builds/deploys without SEB set.
//
// IMPORTANT: EveryPay sends payment status notifications (the server-to-server
// callback) to the Callback URL configured in the SEB / EveryPay *merchant
// portal* (E-shop settings) — NOT to a URL passed in the request. Set it to
// `${SITE_URL}/api/seb-webhook`.

import { randomUUID, createHmac, timingSafeEqual } from 'crypto';

// Demo/test base. For go-live, set SEB_EVERYPAY_API_BASE=https://pay.every-pay.eu/api/v4
const DEMO_BASE = 'https://igw-demo.every-pay.com/api/v4';

// Default to the DEMO endpoint so a half-configured deploy can never accidentally
// hit production. Override with SEB_EVERYPAY_API_BASE for go-live.
const API_BASE = (process.env.SEB_EVERYPAY_API_BASE || DEMO_BASE).replace(/\/$/, '');

export function isSebConfigured(): boolean {
  return Boolean(
    process.env.SEB_EVERYPAY_API_USERNAME &&
      process.env.SEB_EVERYPAY_API_SECRET &&
      process.env.SEB_EVERYPAY_ACCOUNT_NAME
  );
}

function apiUsername(): string {
  const v = process.env.SEB_EVERYPAY_API_USERNAME;
  if (!v) throw new Error('SEB_EVERYPAY_API_USERNAME nav konfigurēts.');
  return v;
}

function apiSecret(): string {
  const v = process.env.SEB_EVERYPAY_API_SECRET;
  if (!v) throw new Error('SEB_EVERYPAY_API_SECRET nav konfigurēts.');
  return v;
}

function accountName(): string {
  const v = process.env.SEB_EVERYPAY_ACCOUNT_NAME;
  if (!v) throw new Error('SEB_EVERYPAY_ACCOUNT_NAME nav konfigurēts.');
  return v;
}

function authHeader(): string {
  return 'Basic ' + Buffer.from(`${apiUsername()}:${apiSecret()}`).toString('base64');
}

export interface CreateSebPaymentInput {
  reference: string; // our payment-row id (unique per attempt) -> order_reference
  amountCents: number; // integer cents
  customerUrl: string; // return URL (must be a public FQDN, not localhost/IP)
  email?: string;
  customerIp?: string;
  locale?: string; // 'lv' | 'en' | 'lt' | 'et' | 'ru'
}

export interface SebPayment {
  payment_reference: string; // gateway reference -> stored as providerPurchaseId
  payment_link: string; // hosted checkout URL to redirect the customer to
  payment_state: string;
  order_reference?: string;
}

// EveryPay payment states (see PaymentState in the API docs).
const PAID_STATES = ['settled', 'authorised'];
const FAILED_STATES = ['failed'];
const CANCELLED_STATES = ['abandoned', 'voided'];

export function isSebPaid(state: string): boolean {
  return PAID_STATES.includes(state);
}

export function isSebFailed(state: string): boolean {
  return FAILED_STATES.includes(state);
}

export function isSebCancelled(state: string): boolean {
  return CANCELLED_STATES.includes(state);
}

function nonce(): string {
  return `${Date.now()}-${randomUUID()}`;
}

export async function createSebPayment(input: CreateSebPaymentInput): Promise<SebPayment> {
  const body: Record<string, unknown> = {
    api_username: apiUsername(),
    account_name: accountName(),
    amount: (input.amountCents / 100).toFixed(2),
    order_reference: input.reference,
    nonce: nonce(),
    timestamp: new Date().toISOString(),
    customer_url: input.customerUrl,
    locale: input.locale || 'lv',
  };
  if (input.email) body.email = input.email;
  if (input.customerIp) body.customer_ip = input.customerIp;

  const res = await fetch(`${API_BASE}/payments/oneoff`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: authHeader(),
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });

  const text = await res.text();
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new Error(`SEB payment create: invalid response (${res.status}): ${text.slice(0, 300)}`);
  }
  if (!res.ok || (data as { error?: unknown }).error) {
    throw new Error(`SEB payment create failed (${res.status}): ${text.slice(0, 300)}`);
  }

  const payment = data as unknown as SebPayment;
  if (!payment.payment_reference || !payment.payment_link) {
    throw new Error('SEB payment response missing payment_reference/payment_link.');
  }
  return payment;
}

// Re-verify a payment server-side. Per the EveryPay docs we treat a payment as
// paid ONLY after fetching its authoritative status here — never trust a callback
// payload alone.
export async function getSebPaymentStatus(paymentReference: string): Promise<string> {
  const url = `${API_BASE}/payments/${encodeURIComponent(
    paymentReference
  )}?api_username=${encodeURIComponent(apiUsername())}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json', Authorization: authHeader() },
    cache: 'no-store',
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`SEB payment status failed (${res.status}): ${text.slice(0, 300)}`);
  }

  const data = (await res.json()) as { payment_state?: string };
  return data.payment_state || 'unknown';
}

// Optional defense-in-depth: verify EveryPay's signed callback/redirect payload.
// EveryPay signs with HMAC-SHA1 over `field=value` pairs (the field list is in
// `hmac_fields`, comma-separated), keyed by the api_secret. We still re-fetch the
// authoritative status via getSebPaymentStatus() before trusting anything.
export function verifySebCallbackHmac(params: Record<string, string>): boolean {
  const fields = params.hmac_fields;
  const hmac = params.hmac;
  if (!fields || !hmac) return false;
  const payload = fields
    .split(',')
    .map((f) => `${f}=${params[f] ?? ''}`)
    .join('&');
  const expected = createHmac('sha1', apiSecret()).update(payload).digest('hex');
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(hmac, 'hex');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
