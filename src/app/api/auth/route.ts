import { NextResponse } from "next/server";
import {
  clearAdminSession,
  getAdminAuthConfig,
  hasSameOriginForAdminMutation,
  isAdminAuthenticated,
  matchesAdminPassword,
  setAdminSession,
} from "@/lib/adminAccess";
import { HttpInputError, readJson } from "@/lib/read-json";
import {
  ADMIN_LOGIN_LIMIT,
  clientIp,
  rateLimitRetryAfter,
  recordRateLimitHit,
  tooManyRequests,
} from "@/lib/rateLimit";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!hasSameOriginForAdminMutation(request)) {
    return NextResponse.json({ error: "Pieprasījums nav atļauts." }, { status: 403, headers });
  }
  const config = getAdminAuthConfig();
  if (!config) {
    return NextResponse.json(
      { error: "Administratora pieteikšanās pašlaik nav pieejama." },
      { status: 503, headers }
    );
  }

  const ip = clientIp(request);
  const retryAfter = rateLimitRetryAfter(ADMIN_LOGIN_LIMIT, ip);
  if (retryAfter) return tooManyRequests(retryAfter);

  try {
    const expectedBytes = Buffer.byteLength(JSON.stringify({ password: config.password }));
    const body = await readJson(request, Math.max(4096, expectedBytes));
    if (
      typeof body !== "object" ||
      body === null ||
      !("password" in body) ||
      typeof body.password !== "string"
    ) {
      throw new HttpInputError(400);
    }
    if (!matchesAdminPassword(body.password, config.password)) {
      recordRateLimitHit(ADMIN_LOGIN_LIMIT, ip);
      return NextResponse.json(
        { error: "Nepareiza parole." },
        { status: 401, headers }
      );
    }

    await setAdminSession(config.secret);
    return NextResponse.json({ success: true }, { headers });
  } catch (error) {
    if (error instanceof HttpInputError) {
      return NextResponse.json(
        { error: "Nederīgs pieteikšanās pieprasījums." },
        { status: error.status, headers }
      );
    }
    return NextResponse.json(
      { error: "Neizdevās pieteikties." },
      { status: 500, headers }
    );
  }
}

export async function DELETE(request: Request) {
  if (!hasSameOriginForAdminMutation(request)) {
    return NextResponse.json({ error: "Pieprasījums nav atļauts." }, { status: 403, headers });
  }
  await clearAdminSession();
  return NextResponse.json({ success: true }, { headers });
}

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json(
    { authenticated },
    { status: authenticated ? 200 : 401, headers }
  );
}
