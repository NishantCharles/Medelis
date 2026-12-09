import { z } from "zod";
import { optionalText, slugify, sortOrderField } from "./form-schema";

/**
 * The one definition of a valid site FAQ, shared by `FaqForm` and the server
 * action.
 *
 * The smallest record in the panel — five fields, no image, no child rows, no
 * slug of its own. Two things about it are nevertheless new, and both are
 * about *ordering* rather than content:
 *
 * - **Sort order is the whole interface.** The accordion is ordered by it, and
 *   the homepage band shows the first `HOMEPAGE_FAQ_LIMIT` of them — so the
 *   number is not metadata, it decides which questions a visitor sees at all.
 *   This is the first module to put `sortOrderField()` in front of an operator.
 * - **The group is a plain column, not a lookup table.** An insight's topic is
 *   a row in `insight_categories` and needs `ensureCategory` to bring one into
 *   being; a group is just the string on the row. So there is nothing to
 *   create, and one field with a `<datalist>` of the groups already in use is
 *   the honest control — a picker plus an "or a new one" box would be two
 *   inputs for a value that has no identity of its own.
 *
 * What the string column costs instead is **casing**: typed freely, "Ordering"
 * and "ordering" are two headings on the site that read as one. `normaliseGroup`
 * is the answer, and the action applies it — client-side normalisation would
 * only be a suggestion.
 */

export {
  flattenIssues,
  ID_PATTERN,
  slugify,
  type FieldErrors,
} from "./form-schema";

/**
 * Longest an answer may be. `answer` is `TEXT`, so the column takes far more —
 * this is an editorial limit, not a storage one: the accordion renders the
 * answer as a single block, and past roughly this length it stops being an
 * answer and becomes the article that belongs in Insights.
 */
const MAX_ANSWER = 4000;

/**
 * The spelling of `name` to store, given the groups already in use.
 *
 * A group heading is derived from whatever strings happen to be on the rows,
 * so two spellings of one group are two headings on the public page with the
 * same meaning — and no screen anywhere would show them as a problem. Matching
 * on the slug rather than the lowercase text catches "PCD Partnership" against
 * "PCD  partnership" and "pcd-partnership" too.
 *
 * The **existing** spelling wins, deliberately. The alternative is to rewrite
 * every sibling row to the newest spelling, which is a bulk edit nobody asked
 * for, made invisibly, from a form about one record.
 */
export function normaliseGroup(
  name: string | undefined,
  existing: readonly string[],
): string | undefined {
  if (!name) return undefined;
  const key = slugify(name, 120);
  if (!key) return undefined;
  return existing.find((candidate) => slugify(candidate, 120) === key) ?? name;
}

export const faqSchema = z.object({
  /**
   * The question, as a visitor reads it.
   *
   * A minimum of 8 characters rather than 1: this is the accordion's summary
   * row and its only label, and "Cost?" is not a question a distributor can
   * act on. It is not a title — the `?` is expected, and the form says so.
   */
  question: z
    .string()
    .trim()
    .min(8, "Write the question out in full, as a visitor would ask it.")
    .max(400, "Keep the question under 400 characters."),

  /**
   * Required, unlike most fields in the panel: the column is `NOT NULL` and a
   * question that opens onto nothing is worse than one that is not published.
   */
  answer: z
    .string()
    .trim()
    .min(8, "An answer is required — an empty panel is worse than no question.")
    .max(MAX_ANSWER, `Keep the answer under ${MAX_ANSWER} characters.`),

  /**
   * Optional. Left empty on every row the accordion is one flat list, which is
   * the right shape for a short set; filled in on some but not all, the
   * ungrouped ones are gathered under "Other questions" rather than dropped.
   */
  groupName: optionalText(120),

  /** Low numbers first. Ties fall back to insertion order. */
  sortOrder: sortOrderField(),

  isPublished: z.coerce.boolean().default(true),
});

export type FaqInput = z.output<typeof faqSchema>;
