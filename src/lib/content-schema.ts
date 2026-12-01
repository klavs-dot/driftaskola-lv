import defaultContent from "@/data/content.json";

export type SiteContent = typeof defaultContent;
type ContentValue = string | ContentValue[] | { [key: string]: ContentValue };

export { defaultContent };
export const MAX_CONTENT_BYTES = 128 * 1024;

function isContentObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeValue(
  value: unknown,
  example: ContentValue,
  fillMissing: boolean,
): ContentValue {
  if (typeof example === "string" && typeof value === "string") {
    return value;
  }

  if (Array.isArray(example) && Array.isArray(value)) {
    return value.map((item) => normalizeValue(item, example[0], fillMissing));
  }

  if (isContentObject(example) && isContentObject(value)) {
    const expected = Object.keys(example);
    if (Object.keys(value).some((key) => !Object.hasOwn(example, key))) {
      throw new Error("Unrecognized content field");
    }

    return Object.fromEntries(
      expected.map((key) => {
        if (fillMissing && !Object.hasOwn(value, key)) {
          return [key, example[key]];
        }
        return [key, normalizeValue(value[key], example[key], fillMissing)];
      }),
    );
  }

  throw new Error("Invalid content field");
}

export function normalizeContent(value: unknown, fillMissing = false): SiteContent {
  const result = normalizeValue(value, defaultContent, fillMissing) as SiteContent;
  const email = result.contact.email;
  if (email && !/^[a-z0-9.!#$&'*+\-/=^_`{|}~]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(email)) {
    throw new Error("Invalid contact email");
  }
  return result;
}

export function defaultArrayItem(path: string[]): ContentValue {
  let example: ContentValue = defaultContent;
  for (const key of path) {
    example = Array.isArray(example) ? example[0] : (example as Record<string, ContentValue>)[key];
  }
  if (!Array.isArray(example) || !example.length) {
    throw new Error("No default array item at this content path");
  }
  return blankValue(example[0]);
}

function blankValue(example: ContentValue): ContentValue {
  if (typeof example === "string") return "";
  if (Array.isArray(example)) return [];
  return Object.fromEntries(Object.entries(example).map(([key, value]) => [key, blankValue(value)]));
}
