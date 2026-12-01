import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { MAX_CONTENT_BYTES, normalizeContent } from "@/lib/content-schema";
import { canWriteContent, readContent, saveContent } from "@/lib/content-store";
import { HttpInputError, readJson } from "@/lib/read-json";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await readContent(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Neizdevās ielādēt saturu" },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Nav autorizēts" }, { status: 401 });
  }

  try {
    if (!canWriteContent()) {
      return NextResponse.json(
        { error: "Satura glabātuve nav konfigurēta" },
        { status: 503 },
      );
    }

    const input = await readJson(request, MAX_CONTENT_BYTES);
    let content;
    try {
      content = normalizeContent(input);
    } catch {
      return NextResponse.json(
        { error: "Satura lauki vai e-pasta adrese ir nederīgi" },
        { status: 400 },
      );
    }

    await saveContent(content);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof HttpInputError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Neizdevās saglabāt saturu" },
      { status: 503 },
    );
  }
}
