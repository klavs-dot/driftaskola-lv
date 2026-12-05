import { NextRequest, NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb, isDbConfigured, schema } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/adminAccess";


export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  // Access to personal data requires a valid administrator session.
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json(
      { error: "Nav autorizēts — lūdzu ielogojieties vēlreiz" },
      { status: 401 }
    );
  }

  if (!isDbConfigured()) {
    return NextResponse.json({
      dbConfigured: false,
      registrations: [],
      payments: [],
      members: [],
    });
  }

  try {
    const db = getDb();
    const [registrations, payments, members, donations, trainings, participants] =
      await Promise.all([
        db
          .select()
          .from(schema.registrations)
          .orderBy(desc(schema.registrations.createdAt)),
        db.select().from(schema.payments).orderBy(desc(schema.payments.createdAt)),
        db.select().from(schema.members).orderBy(desc(schema.members.createdAt)),
        db.select().from(schema.donations).orderBy(desc(schema.donations.createdAt)),
        db
          .select()
          .from(schema.trainingEvents)
          .orderBy(desc(schema.trainingEvents.eventDate)),
        db.select().from(schema.participants),
      ]);

    // Attach companion names to each registration (for the per-event lists).
    const byReg = new Map<string, string[]>();
    for (const p of participants) {
      const list = byReg.get(p.registrationId) || [];
      list.push(p.name);
      byReg.set(p.registrationId, list);
    }
    const regsWithNames = registrations.map((r) => ({
      ...r,
      participantNames: byReg.get(r.id) || [],
    }));

    return NextResponse.json(
      { dbConfigured: true, registrations: regsWithNames, payments, members, donations, trainings },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Neizdevās ielādēt datus: " + String(err) },
      { status: 500 }
    );
  }
}
