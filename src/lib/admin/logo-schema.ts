import { z } from "zod";
import { optionalUrl, sortOrderField } from "./form-schema";

/**
 * The one definition of a valid client logo, shared by `LogoForm` and the
 * server action.
 *
 * The smallest record in the panel — a name, a file, an optional link and a
 * position — and the only one where **the image is mandatory**. Every other
 * module treats an image as an enhancement: a product with no pack shot still
 * has a page, a testimonial with no photograph falls back to an initial. A
 * logo *is* the image. `client_logos.logo_url` is `NOT NULL` for that reason,
 * and a wall entry without a file would render as a gap on two pages, so the
 * schema refuses it rather than the database.
 *
 * The gate here is the ordinary `isPublished`, defaulting **on**. That is not
 * an oversight after the testimonials: a logo is content someone chose to add,
 * not a claim about what a third party consented to, so it does not carry the
 * approval semantics — see `testimonial-schema.ts` for the one gate in this
 * panel that starts off. The permission question a partner's mark does raise
 * is a matter for the copy on the form, which says it plainly; it is not a
 * flag the software can answer.
 */

export {
  flattenIssues,
  ID_PATTERN,
  slugify,
  type FieldErrors,
} from "./form-schema";

export const logoSchema = z.object({
  /**
   * The firm the mark belongs to. Required, and it does real work beyond the
   * panel: it is the `alt` text on the wall, so it is the only thing a screen
   * reader or a broken image has to go on.
   */
  name: z
    .string()
    .trim()
    .min(2, "Name the firm this mark belongs to — it becomes the image's alt text.")
    .max(200, "Keep the name under 200 characters."),

  /**
   * The uploaded file's URL, carried in `ImageField`'s hidden input.
   *
   * Required, unlike every other image field in the panel. The message is
   * written for what the operator actually sees: an empty upload zone, not a
   * missing string.
   */
  logoUrl: z
    .string()
    .trim()
    .min(1, "Upload the logo file. A wall entry without a mark is an empty gap on two pages.")
    .max(500, "That file path is too long to store."),

  /** Optional, and the first outbound link the panel stores — see `optionalUrl`. */
  linkUrl: optionalUrl(500),

  /** Low numbers first. Ties fall back to insertion order. */
  sortOrder: sortOrderField(),

  /** On unless explicitly cleared, as in every module except Testimonials. */
  isPublished: z.coerce.boolean().default(true),
});

export type LogoInput = z.output<typeof logoSchema>;
