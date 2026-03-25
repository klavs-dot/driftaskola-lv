import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import fs from "fs/promises";
import path from "path";

const CONTENT_FILE = path.join(process.cwd(), "src/data/content.json");

async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_token");
  return !!token?.value;
}

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await fs.readFile(CONTENT_FILE, "utf-8");
    return NextResponse.json(JSON.parse(data), {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Neizdevās ielādēt saturu" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json(
        { error: "Nav autorizēts" },
        { status: 401 }
      );
    }

    const content = await request.json();

    // Create backup
    try {
      const existing = await fs.readFile(CONTENT_FILE, "utf-8");
      const backupPath = CONTENT_FILE.replace(".json", `.backup-${Date.now()}.json`);
      await fs.writeFile(backupPath, existing, "utf-8");
    } catch {
      // No backup needed if file doesn't exist
    }

    await fs.writeFile(CONTENT_FILE, JSON.stringify(content, null, 2), "utf-8");

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Neizdevās saglabāt saturu" },
      { status: 500 }
    );
  }
}
