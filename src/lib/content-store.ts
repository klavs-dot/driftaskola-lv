import { randomUUID } from "node:crypto";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { isAbsolute } from "node:path";
import { defaultContent, normalizeContent, type SiteContent } from "@/lib/content-schema";

function getContentPath(): string | undefined {
  const file = process.env.CONTENT_FILE_PATH;
  if (file && !isAbsolute(file)) {
    throw new Error("CONTENT_FILE_PATH must be absolute");
  }
  return file;
}

function isMissing(error: unknown): boolean {
  return (error as NodeJS.ErrnoException).code === "ENOENT";
}

export async function readContent(): Promise<SiteContent> {
  const file = getContentPath();
  if (!file) return defaultContent;

  try {
    return normalizeContent(JSON.parse(await readFile(file, "utf8")), true);
  } catch (error) {
    if (isMissing(error)) return defaultContent;
    throw error;
  }
}

export function canWriteContent(): boolean {
  return Boolean(getContentPath());
}

let previousSave = Promise.resolve();

export async function saveContent(content: SiteContent): Promise<void> {
  const file = getContentPath();
  if (!file) throw new Error("No editable content path configured");

  const save = previousSave.then(async () => {
    const id = randomUUID();
    const temporaryFile = file + "." + id + ".tmp";
    const temporaryBackup = file + "." + id + ".bak.tmp";

    try {
      await writeFile(temporaryFile, JSON.stringify(content), { flag: "wx", mode: 0o600 });

      const previous = await readFile(file).catch((error: unknown) => {
        if (!isMissing(error)) throw error;
        return undefined;
      });
      if (previous) {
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
