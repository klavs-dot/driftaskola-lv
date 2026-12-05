import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "drifta_admin_session";
const SESSION_DURATION_SECONDS = 4 * 60 * 60;

export function getAdminAuthConfig() {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!password || password.length < 16 || !secret || secret.length < 32 || password === secret) {
    return null;
  }

  return { password, secret };
}

export function matchesAdminPassword(candidate: string, password: string): boolean {
  const candidateHash = createHash("sha256").update(candidate, "utf16le").digest();
  const passwordHash = createHash("sha256").update(password, "utf16le").digest();
  return timingSafeEqual(candidateHash, passwordHash);
}

function signSession(value: string, secret: string): Buffer {
  return createHmac("sha256", secret).update("drifta-skola/admin-session/v1:").update(value).digest();
}

function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    maxAge,
    path: "/",
  };
}

export async function setAdminSession(secret: string): Promise<void> {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS;
  const nonce = randomBytes(16).toString("hex");
  const value = [expiresAt, nonce].join(".");
  const signature = signSession(value, secret).toString("hex");

  (await cookies()).set(
    COOKIE_NAME,
    [value, signature].join("."),
    sessionCookieOptions(SESSION_DURATION_SECONDS)
  );
}

export async function clearAdminSession(): Promise<void> {
  (await cookies()).set(COOKIE_NAME, "", sessionCookieOptions(0));
}

export function hasSameOriginForAdminMutation(request: Request): boolean {
  if (request.method === "GET" || request.method === "HEAD" || request.method === "OPTIONS") {
    return true;
  }

  const site = request.headers.get("sec-fetch-site");
  if (site !== null) {
    // The browser compares public origins even when a proxy rewrites request.url.
    return site === "same-origin";
  }

  const origin = request.headers.get("origin");
  return origin === null || origin === new URL(request.url).origin;
}

export async function isAdminAuthenticated(request?: Request): Promise<boolean> {
  if (request && !hasSameOriginForAdminMutation(request)) {
    return false;
  }
  const config = getAdminAuthConfig();
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!config || !token) {
    return false;
  }

  const match = /^([0-9]{1,13})\.([0-9a-f]{32})\.([0-9a-f]{64})$/.exec(token);
  if (!match || match[0] !== token) {
    return false;
  }

  const [, expiresAt, nonce, signature] = match;
  const expected = signSession([expiresAt, nonce].join("."), config.secret);
  return (
    Number(expiresAt) > Math.floor(Date.now() / 1000) &&
    timingSafeEqual(Buffer.from(signature, "hex"), expected)
  );
}
