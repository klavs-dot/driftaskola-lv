import { NextResponse } from 'next/server';
import { inArray, asc } from 'drizzle-orm';
import { getDb, isDbConfigured } from '@/lib/db';
import { members } from '@/lib/db/schema';
import { memberDisplayName } from '@/lib/members';

export const dynamic = 'force-dynamic';

/**
 * Public list of approved support members for the "Atbalsta biedri" section.
 *
 * PRIVACY: only the already-formatted DISPLAY name leaves the server. For
 * members who chose "cenzēt" the name is censored here (first 2 letters + '*'),
 * so a full name never reaches the browser. No e-mails / phones / personal codes
 * are ever returned.
 */
export async function GET() {
  if (!isDbConfigured()) {
    return NextResponse.json({ members: [] });
  }
  try {
    const db = getDb();
    const rows = await db
      .select({
        type: members.type,
        fullName: members.fullName,
        orgName: members.orgName,
        publicityMode: members.publicityMode,
      })
      .from(members)
      .where(inArray(members.status, ['active', 'supporter']))
      .orderBy(asc(members.createdAt));

    const list = rows
      .map((m) => ({ name: memberDisplayName(m), type: m.type }))
      .filter((m) => m.name.length > 0);

    return NextResponse.json({ members: list }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('biedri/public failed:', err);
    return NextResponse.json({ members: [] });
  }
}
