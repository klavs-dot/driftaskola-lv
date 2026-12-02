export class HttpInputError extends Error {
  constructor(readonly status: 400 | 413 | 415) {
    super("Invalid JSON request");
  }
}

export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  const mediaType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (mediaType !== "application/json") {
    throw new HttpInputError(415);
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > maxBytes) {
    throw new HttpInputError(413);
  }

  const reader = request.body?.getReader();
  if (!reader) {
    throw new HttpInputError(400);
  }

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let json = "";

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      size += value.byteLength;
      if (size > maxBytes) {
        throw new HttpInputError(413);
      }
      json += decoder.decode(value, { stream: true });
    }

    return JSON.parse(json + decoder.decode()) as unknown;
  } catch (error) {
    void reader.cancel().catch(() => undefined);
    throw error instanceof HttpInputError ? error : new HttpInputError(400);
  } finally {
    reader.releaseLock();
  }
}
