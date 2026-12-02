import { NextResponse } from 'next/server';

/**
 * Small per-IP sliding-window rate limiter for the public forms and the
 * administrator login. The ticket scanner is deliberately not limited: its
 * password is long and random, and an IP lockout at the gate (scanners often
 * share a mobile-network IP) would stop check-in during an event.
 *
 * State is kept in the memory of the server instance. On Vercel requests can
 * be served by several instances, so this throttles a single client hammering
 * the site but is not a global quota; a Vercel Firewall rate-limit rule is the
 * platform-wide layer. Nothing is stored in the database.
 */

export type RateLimitRule = {
  name: string;
  limit: number;
  windowMs: number;
};

const MINUTE = 60 * 1000;

/** Training sign-ups: generous enough for a family or a shared mobile IP. */
export const SIGNUP_LIMIT: RateLimitRule = { name: 'signup', limit: 12, windowMs: 10 * MINUTE };
/** Membership applications (they carry personal codes). */
export const MEMBERSHIP_LIMIT: RateLimitRule = { name: 'membership', limit: 8, windowMs: 60 * MINUTE };
/** Donation checkouts. */
export const DONATION_LIMIT: RateLimitRule = { name: 'donation', limit: 12, windowMs: 10 * MINUTE };
/** Wrong administrator passwords. */
export const ADMIN_LOGIN_LIMIT: RateLimitRule = { name: 'admin-login', limit: 10, windowMs: 15 * MINUTE };

const MAX_KEYS = 10_000;
const hitsByKey = new Map<string, number[]>();

/**
 * Client address. Vercel overwrites `x-forwarded-for` with the real client IP;
 * a self-hosted server must run behind a proxy that does the same.
 */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || request.headers.get('x-real-ip')?.trim() || 'unknown';
}

function recentHits(key: string, windowMs: number, now: number): number[] {
  const hits = (hitsByKey.get(key) ?? []).filter((t) => t > now - windowMs);
  if (hits.length) hitsByKey.set(key, hits);
  else hitsByKey.delete(key);
  return hits;
}

function prune(now: number) {
  if (hitsByKey.size <= MAX_KEYS) return;
  const longestWindow = 60 * MINUTE;
  for (const [key, hits] of hitsByKey) {
    if (hits[hits.length - 1] <= now - longestWindow) hitsByKey.delete(key);
  }
  // Still too many distinct clients: drop the oldest entries.
  for (const key of hitsByKey.keys()) {
    if (hitsByKey.size <= MAX_KEYS) break;
    hitsByKey.delete(key);
  }
}

/** Seconds until another attempt is allowed, or 0 when the client is under the limit. */
export function rateLimitRetryAfter(rule: RateLimitRule, ip: string, now = Date.now()): number {
  const hits = recentHits(`${rule.name}:${ip}`, rule.windowMs, now);
  if (hits.length < rule.limit) return 0;
  return Math.max(1, Math.ceil((hits[0] + rule.windowMs - now) / 1000));
}

/** Count one attempt against the rule. */
export function recordRateLimitHit(rule: RateLimitRule, ip: string, now = Date.now()): void {
  const key = `${rule.name}:${ip}`;
  const hits = recentHits(key, rule.windowMs, now);
  hits.push(now);
  hitsByKey.delete(key);
  hitsByKey.set(key, hits);
  prune(now);
}

/** Check and count in one step; returns the retry delay when the request must be refused. */
export function consumeRateLimit(rule: RateLimitRule, ip: string, now = Date.now()): number {
  const retryAfter = rateLimitRetryAfter(rule, ip, now);
  if (retryAfter > 0) return retryAfter;
  recordRateLimitHit(rule, ip, now);
  return 0;
}

export function tooManyRequests(retryAfterSeconds: number, body: Record<string, unknown> = {}) {
  return NextResponse.json(
    {
      ...body,
      error: 'Pārāk daudz mēģinājumu. Lūdzu, mēģini vēlreiz pēc dažām minūtēm.',
    },
    {
      status: 429,
      headers: { 'Retry-After': String(retryAfterSeconds), 'Cache-Control': 'no-store' },
    }
  );
}
