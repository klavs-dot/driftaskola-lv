import { randomUUID } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { isAbsolute } from "node:path";
import initialLv from "@/data/content.json";
import initialEn from "@/data/content.en.json";
import initialEt from "@/data/content.et.json";
import initialLt from "@/data/content.lt.json";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { normalizeContent, type SiteContent } from "@/lib/content-schema";

const initialContent: Record<Locale, SiteContent> = {
  lv: initialLv,
  en: initialEn,
  et: initialEt,
  lt: initialLt,
};

function editableContentPath(): string | undefined {
  // A Vercel function filesystem cannot hold durable administrator edits.
  if (process.env.VERCEL === "1") return undefined;

  const file = process.env.CONTENT_FILE_PATH;
  if (file && !isAbsolute(file)) {
    throw new Error("CONTENT_FILE_PATH must be absolute");
  }
  return file;
}

function isMissing(error: unknown): boolean {
  return error instanceof Error && (error as NodeJS.ErrnoException).code === "ENOENT";
}

export async function getContent(locale: string = defaultLocale): Promise<SiteContent> {
  const language = isLocale(locale) ? locale : defaultLocale;
  const seed = initialContent[language];
  if (language !== defaultLocale) return seed;

  const file = editableContentPath();
  if (!file) return seed;

  try {
    return normalizeContent(JSON.parse(await readFile(/*turbopackIgnore: true*/ file, "utf8")), true);
  } catch (error) {
    if (isMissing(error)) return seed;
    throw error;
  }
}

export function canWriteContent(): boolean {
  return Boolean(editableContentPath());
}

let previousSave = Promise.resolve();

export async function saveContent(content: SiteContent): Promise<void> {
  const file = editableContentPath();
  if (!file) throw new Error("No editable content path configured");

  const save = previousSave.then(async () => {
    const id = randomUUID();
    const temporaryFile = file + "." + id + ".tmp";
    const temporaryBackup = file + "." + id + ".bak.tmp";

    try {
      await writeFile(temporaryFile, JSON.stringify(content), { flag: "wx", mode: 0o600 });

      const previous = await readFile(/*turbopackIgnore: true*/ file).catch((error: unknown) => {
        if (!isMissing(error)) throw error;
        return undefined;
      });
      if (previous !== undefined) {
        await writeFile(temporaryBackup, previous, { flag: "wx", mode: 0o600 });
        await rename(temporaryBackup, file + ".bak");
      }
      await rename(temporaryFile, file);
    } finally {
      await Promise.allSettled([
        rm(temporaryFile, { force: true }),
        rm(temporaryBackup, { force: true }),
      ]);
    }
  });

  previousSave = save.catch(() => {});
  await save;
}
