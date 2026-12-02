import { HttpInputError, readJson } from '@/lib/read-json';

/**
 * Input bounds for the public forms (training signup, membership, donations).
 * The forms are unauthenticated, so the server caps request size, field
 * lengths and list sizes before anything is written to the database.
 */

export const MAX_FORM_BYTES = 32 * 1024;

export const FIELD_LIMITS = {
  name: 200,
  email: 254,
  phone: 40,
  carModel: 200,
  address: 300,
  code: 40,
  message: 2000,
} as const;

/** Most companions a single training registration may list. */
export const MAX_VISITORS = 30;

export class FormInputError extends Error {
  constructor(readonly status: 400 | 413 | 415, message: string) {
    super(message);
  }
}

const requestErrors = {
  400: 'Nederīgs pieprasījums.',
  413: 'Pieprasījums ir pārāk liels.',
  415: 'Pieprasījumam jābūt JSON formātā.',
} as const;

/** Read a bounded JSON object body or throw a FormInputError. */
export async function readFormBody(request: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await readJson(request, MAX_FORM_BYTES);
  } catch (error) {
    const status = error instanceof HttpInputError ? error.status : 400;
    throw new FormInputError(status, requestErrors[status]);
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new FormInputError(400, requestErrors[400]);
  }
  return body as Record<string, unknown>;
}

const fieldTooLong = 'Kāds no laukiem ir pārāk garš vai nederīgs.';

/** Trimmed string value ('' when absent); rejects non-strings and over-long values. */
export function textField(value: unknown, maxLength: number): string {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') throw new FormInputError(400, fieldTooLong);
  const trimmed = value.trim();
  if (trimmed.length > maxLength) throw new FormInputError(400, fieldTooLong);
  return trimmed;
}

/** Trimmed, non-empty list entries; rejects non-arrays, too many or over-long items. */
export function textList(
  value: unknown,
  maxItems: number,
  maxLength: number,
  tooManyMessage: string = fieldTooLong
): string[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new FormInputError(400, fieldTooLong);
  if (value.length > maxItems) throw new FormInputError(400, tooManyMessage);
  return value.map((item) => textField(item, maxLength)).filter((item) => item.length > 0);
}

/**
 * A single mailbox address. Rejects lists and display names ("a@b.lv, c@d.lv",
 * "Name <a@b.lv>") so a receipt can only ever go to one recipient.
 */
export function isSingleEmail(value: string): boolean {
  return value.length <= FIELD_LIMITS.email && /^[^\s@,;:<>()"[\]\\]+@[^\s@,;:<>()"[\]\\]+\.[^\s@,;:<>()"[\]\\]+$/.test(value);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID.test(value);
}

/**
 * Honeypot: the public forms render a hidden `hp` text field that people never
 * see or fill in. Automated form fillers usually do, and such a request is
 * refused before anything is stored.
 */
export function isHoneypotFilled(body: Record<string, unknown>): boolean {
  return typeof body.hp === 'string' && body.hp.trim().length > 0;
}

export const HONEYPOT_ERROR = 'Pieprasījumu neizdevās apstrādāt. Pārlādē lapu un mēģini vēlreiz.';
