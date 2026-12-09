import { z } from "zod";
import { optionalText, sortOrderField } from "./form-schema";

/**
 * The one definition of a valid testimonial, shared by `TestimonialForm` and
 * the server action.
 *
 * Shaped like the FAQ schema — a small record, no slug, sort order as content
 * — with one difference that changes how the whole module behaves:
 *
 * **The gate is `isApproved`, and it defaults to false.** Every other module
 * in the panel calls its gate `isPublished` and starts it on, because a draft
 * product is an inconvenience. A quote published without its author's written
 * permission is the client's legal exposure, so this one starts off and the
 * form says why. The column agrees — `is_approved` is `DEFAULT false` in the
 * schema for the same reason.
 *
 * That is also why nothing here tries to make approval convenient. There is no
 * "approve and save" shortcut and no bulk approve: the act of ticking the box
 * is the record that someone decided the permission exists.
 */

export {
  flattenIssues,
  ID_PATTERN,
  slugify,
  type FieldErrors,
} from "./form-schema";

/**
 * The longest each field may be, read by the schema **and** by the form's
 * `maxLength` attributes, so the browser stops typing at the same number the
 * server refuses at. Written into the form by hand, the two would agree the
 * day they were written and drift the first time one changed.
 *
 * These are editorial limits, deliberately below the columns (`varchar(200)`
 * for the three names, `TEXT` for the quote): the caption is one truncated
 * line under a card, and the card is a cell in a two-column grid beside
 * another quote — past roughly 600 characters one card runs to twice the
 * height of its neighbour. Tightening them needs no migration; loosening them
 * past a column's length would.
 */
export const TESTIMONIAL_LIMITS = {
  authorName: 80,
  designation: 100,
  company: 120,
  photoUrl: 500,
  quote: 600,
} as const;

const MAX_QUOTE = TESTIMONIAL_LIMITS.quote;

export const testimonialSchema = z.object({
  /**
   * The person being quoted. Required, and the record's only name — the grid
   * has no photo on a record without one, so this is what the caption reads
   * and what the avatar initial is taken from.
   */
  authorName: z
    .string()
    .trim()
    .min(2, "Name the person being quoted — an anonymous quote is not a testimonial.")
    .max(
      TESTIMONIAL_LIMITS.authorName,
      `Keep the name to ${TESTIMONIAL_LIMITS.authorName} characters or fewer.`,
    ),

  /** Both optional, and rendered as "Designation, Company" when either exists. */
  designation: optionalText(TESTIMONIAL_LIMITS.designation),
  company: optionalText(TESTIMONIAL_LIMITS.company),

  photoUrl: optionalText(TESTIMONIAL_LIMITS.photoUrl),

  /**
   * Required: an empty card is worse than no card, and the column is
   * `NOT NULL`.
   */
  quote: z
    .string()
    .trim()
    .min(20, "A quote needs to say something — twenty characters at the very least.")
    .max(MAX_QUOTE, `Keep the quote to ${MAX_QUOTE} characters or fewer so the cards stay even.`),

  /** Low numbers first. Ties fall back to insertion order. */
  sortOrder: sortOrderField(),

  /**
   * Off unless explicitly ticked. Note there is no `.default(true)` here and
   * no `defaultChecked` on the form — see the header.
   */
  isApproved: z.coerce.boolean().default(false),
});

export type TestimonialInput = z.output<typeof testimonialSchema>;
