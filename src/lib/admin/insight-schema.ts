import { z } from "zod";
import { ID_PATTERN, optionalText, SLUG_PATTERN } from "./form-schema";

/**
 * The one definition of a valid insight article, shared by `InsightForm` and
 * the server action.
 *
 * An insight sits between the two modules already built. Like a product it is
 * a leaf — deleting one takes its own page away and strands nothing — so there
 * is no refusal path here. Unlike either, it carries a **date** that orders the
 * whole index and prints on every card, and a **category** that is a row in
 * another table rather than a column on this one.
 */

export {
  flattenIssues,
  ID_PATTERN,
  SLUG_PATTERN,
  slugify,
  type FieldErrors,
} from "./form-schema";

/** Longest a body may be. Ten times the longest seeded article. */
const MAX_BODY = 40000;

/**
 * A calendar date as an `<input type="date">` submits it.
 *
 * Parsed into UTC midnight, exactly as `scripts/seed.ts` does, because
 * `formatDisplayDate()` reads it back in UTC — build the Date from local parts
 * instead and an article filed on the 1st prints as the 31st for anyone west
 * of Greenwich.
 */
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function parseDateInput(value: string): Date | null {
  if (!DATE_PATTERN.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  // Rejects the dates the pattern lets through — 2026-02-31 rolls forward to
  // 3 March rather than failing, and a silently moved date is worse than an
  // error message.
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
}

/** A stored date, back in the form the date input wants. */
export function toDateInput(date: Date | null): string {
  return date ? date.toISOString().slice(0, 10) : "";
}

/**
 * Minutes to read, from the body.
 *
 * 200 words a minute is the usual figure for prose of this kind. Derived
 * rather than asked for, because an operator pasting an article has no way to
 * know the number and a blank one prints as "10 AUG 2026 · " on the card —
 * a dangling separator that reads as a broken template.
 */
export function estimateReadMinutes(body: string | undefined | null): number | null {
  const words = (body ?? "").trim().split(/\s+/).filter(Boolean).length;
  return words === 0 ? null : Math.max(1, Math.round(words / 200));
}

export const insightSchema = z.object({
  /** The URL segment under `/insights/`. Longer than a range's: it is a title. */
  slug: z
    .string()
    .trim()
    .min(2, "A slug is required.")
    .max(200, "Keep the slug under 200 characters.")
    .regex(SLUG_PATTERN, "Lowercase letters, numbers and single hyphens only."),

  title: z
    .string()
    .trim()
    .min(4, "A title is required.")
    .max(300, "Keep the title under 300 characters."),

  /**
   * An existing category, by id. Optional: an uncategorised article still
   * renders — the public loader falls back to the word "Insight" on the badge.
   */
  categoryId: z
    .string()
    .trim()
    .refine((v) => v === "" || ID_PATTERN.test(v), { message: "Pick a topic from the list." })
    .transform((v) => (v === "" ? undefined : v))
    .optional(),

  /**
   * A topic that does not exist yet, typed rather than picked.
   *
   * Categories are a table with a slug and a sort order, and there is no
   * screen for them — so without this an operator is limited for ever to the
   * topics the seed happened to create. The action creates the row and files
   * the article under it; a name that matches an existing topic reuses it
   * rather than making a second one with the same slug.
   */
  newCategory: optionalText(160),

  /** Card summary and meta description. The first paragraph if left empty. */
  excerpt: optionalText(400),

  /** Paragraph breaks are stored as blank lines and split at render. */
  body: optionalText(MAX_BODY),

  imageUrl: optionalText(500),
  imageAlt: optionalText(300),

  /**
   * Left empty it is worked out from the body, so the field is a correction
   * rather than a chore.
   */
  readTimeMinutes: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{1,3}$/.test(v), {
      message: "Give the reading time in whole minutes, or leave it empty.",
    })
    .transform((v) => (v === "" ? undefined : Number(v)))
    .refine((v) => v === undefined || (v >= 1 && v <= 240), {
      message: "A reading time between 1 and 240 minutes.",
    })
    .optional(),

  /**
   * Required, unlike the nullable column behind it.
   *
   * The date orders the whole index and prints on every card, so an article
   * without one sorts last and shows a blank where a date belongs. The new
   * article form fills in today, so this costs an operator nothing.
   */
  publishedAt: z
    .string()
    .trim()
    .min(1, "Pick a publication date. It orders the index and prints on the card.")
    .refine((v) => parseDateInput(v) !== null, { message: "Use a real date, as YYYY-MM-DD." })
    .transform((v) => parseDateInput(v) as Date),

  isPublished: z.coerce.boolean().default(true),
});

export type InsightInput = z.output<typeof insightSchema>;
