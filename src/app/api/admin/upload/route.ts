import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAccess";
import { HttpInputError } from "@/lib/read-json";

export const dynamic = "force-dynamic";

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_REQUEST_BYTES = MAX_IMAGE_BYTES + 64 * 1024;

function getImageExtension(type: string, bytes: Buffer): string | undefined {
  switch (type) {
    case "image/jpeg":
      return bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? ".jpg" : undefined;
    case "image/png":
      return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
        ? ".png" : undefined;
    case "image/webp":
      return bytes.subarray(0, 4).equals(Buffer.from("RIFF")) &&
        bytes.subarray(8, 12).equals(Buffer.from("WEBP")) ? ".webp" : undefined;
    case "image/gif":
      return bytes.subarray(0, 6).equals(Buffer.from("GIF87a")) ||
        bytes.subarray(0, 6).equals(Buffer.from("GIF89a")) ? ".gif" : undefined;
  }
}

async function readUpload(request: Request): Promise<FormData> {
  const contentType = request.headers.get("content-type");
  if (!contentType || !/^multipart\/form-data(?:\s*;|$)/i.test(contentType)) {
    throw new HttpInputError(415);
  }

  if (Number(request.headers.get("content-length")) > MAX_REQUEST_BYTES) {
    throw new HttpInputError(413);
  }
  if (!request.body) {
    throw new HttpInputError(400);
  }

  let byteCount = 0;
  const body = request.body.pipeThrough(
    new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
      transform(chunk, controller) {
        byteCount += chunk.byteLength;
        if (byteCount > MAX_REQUEST_BYTES) {
          throw new HttpInputError(413);
        }
        controller.enqueue(chunk);
      },
    })
  );

  try {
    return await new Response(body, {
      headers: { "Content-Type": contentType },
    }).formData();
  } catch {
    throw new HttpInputError(byteCount > MAX_REQUEST_BYTES ? 413 : 400);
  }
}

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "augsupielade"
  );
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated(request))) {
    return NextResponse.json(
      { error: "Nav autorizēts — lūdzu ielogojieties vēlreiz" },
      { status: 401 }
    );
  }

  // The Vercel deployment serves a read-only public directory.
  if (process.env.VERCEL) {
    return NextResponse.json(
      { error: "Attēlu augšupielāde darbojas tikai lokāli. Palaidiet admin paneli savā datorā." },
      { status: 403 }
    );
  }

  try {
    const form = await readUpload(request);
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Nav atrasts fails" }, { status: 400 });
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new HttpInputError(413);
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const extension = getImageExtension(file.type, bytes);
    if (!extension) {
      return NextResponse.json(
        { error: "Neatbalstīts vai nederīgs attēls (atļauts JPG, PNG, WEBP, GIF)" },
        { status: 415 }
      );
    }

    const base = slugify(file.name.replace(/\.[^.]+$/, ""));
    const filename = base + "-" + randomUUID() + extension;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, filename), bytes, { flag: "wx" });

    return NextResponse.json({ path: "/uploads/" + filename });
  } catch (error) {
    if (error instanceof HttpInputError) {
      return NextResponse.json(
        { error: error.status === 413 ? "Fails pārāk liels (maksimums 8 MB)" : "Nederīgs augšupielādes pieprasījums" },
        { status: error.status }
      );
    }
    return NextResponse.json({ error: "Augšupielāde neizdevās" }, { status: 500 });
  }
}
