import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAccess";
import { MAX_CONTENT_BYTES, normalizeContent } from "@/lib/content-schema";
import { canWriteContent, getContent, saveContent } from "@/lib/content";
import { HttpInputError, readJson } from "@/lib/read-json";

export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    return NextResponse.json(await getContent(), { headers: noStore });
  } catch {
    return NextResponse.json(
      { error: "Neizdevās ielādēt saturu" },
      { status: 503, headers: noStore },
    );
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json({ error: "Nav autorizēts" }, { status: 401 });
  }

  try {
    if (!canWriteContent()) {
      return NextResponse.json(
        { error: "Satura rediģēšanai vajadzīga konfigurēta noturīga glabātuve." },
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
      const messages = {
        400: "Nederīgs JSON pieprasījums",
        413: "Satura pieprasījums pārsniedz atļauto izmēru",
        415: "Saturam jābūt JSON formātā",
      };
      return NextResponse.json({ error: messages[error.status] }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Neizdevās saglabāt saturu" },
      { status: 503 },
    );
  }
}
