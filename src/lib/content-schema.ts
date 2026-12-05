import initialContent from "@/data/content.json";

export const MAX_CONTENT_BYTES = 256 * 1024;

export type SiteContent = Record<string, unknown>;

const legalPages = Object.values(initialContent.ui.legal);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeValue(
  value: unknown,
  examples: unknown[],
  path: string[],
  fillMissing: boolean,
): unknown {
  const arrays = examples.filter((example): example is unknown[] => Array.isArray(example));
  if (Array.isArray(value) && arrays.length) {
    const items = arrays.flat();
    return value.map((item) => normalizeValue(item, items, [...path, "[]"], fillMissing));
  }

  // Legal pages share the same optional date and section fields. Keep this
  // page's example first so an older file receives its own missing defaults.
  const isLegalPage = path.length === 3 && path[0] === "ui" && path[1] === "legal";
  const objects = (isLegalPage ? [...examples, ...legalPages] : examples).filter(isObject);
  if (isObject(value) && objects.length) {
    const keys = new Set(objects.flatMap((object) => Object.keys(object)));
    if (Object.keys(value).some((key) => !keys.has(key))) {
      throw new Error("Unrecognized content field");
    }

    const entries: [string, unknown][] = [];
    for (const key of keys) {
      const fieldExamples = objects
        .filter((object) => Object.hasOwn(object, key))
        .map((object) => object[key]);
      if (Object.hasOwn(value, key)) {
        entries.push([key, normalizeValue(value[key], fieldExamples, [...path, key], fillMissing)]);
      } else if (fieldExamples.length === objects.length) {
        if (!fillMissing) throw new Error("Missing required content field");
        entries.push([key, fieldExamples[0]]);
      }
    }
    return Object.fromEntries(entries);
  }

  if (typeof value === "string" && examples.some((example) => typeof example === "string")) {
    return value;
  }
  if (typeof value === "boolean" && examples.some((example) => typeof example === "boolean")) {
    return value;
  }
  if (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    examples.some((example) => typeof example === "number")
  ) {
    return value;
  }

  throw new Error("Invalid content field");
}

export function normalizeContent(value: unknown, fillMissing = false): SiteContent {
  const result = normalizeValue(value, [initialContent], [], fillMissing) as typeof initialContent;
  const email = result.contact.email;
  if (email && !/^[a-z0-9.!#$&'*+\-/=^_`{|}~]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(email)) {
    throw new Error("Invalid contact email");
  }
  return result;
}
