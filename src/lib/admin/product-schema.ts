import { z } from "zod";
import {
  ID_PATTERN,
  linesToArray,
  optionalText,
  SLUG_PATTERN,
  sortOrderField,
} from "./form-schema";

/**
 * The one definition of a valid product, shared by the form and the server
 * action so client and server validation cannot drift.
 *
 * Everything past the four required fields is optional, matching the content
 * model: the client will fill a handful of products completely and the rest
 * minimally, and a product carrying only a composition must still be valid.
 *
 * The generic pieces — the text transforms, the patterns, `flattenIssues`,
 * `slugify` — live in `./form-schema` and are re-exported here, so the import
 * sites that predate the split still resolve.
 */
export {
  flattenIssues,
  ID_PATTERN,
  SLUG_PATTERN,
  slugify,
  type FieldErrors,
} from "./form-schema";

export const productSchema = z.object({
  /**
   * Locked after publish by convention, not by the schema — the panel disables
   * the field on edit and a change would need a redirect row.
   */
  slug: z
    .string()
    .trim()
    .min(2, "A slug is required.")
    .max(160, "Keep the slug under 160 characters.")
    .regex(SLUG_PATTERN, "Lowercase letters, numbers and single hyphens only."),

  brandName: z
    .string()
    .trim()
    .min(1, "A brand name is required.")
    .max(200, "Keep the brand name under 200 characters."),

  /** The primary search key for this audience. */
  composition: z
    .string()
    .trim()
    .min(2, "A composition is required.")
    .max(500, "Keep the composition under 500 characters."),

  dosageForm: z
    .string()
    .trim()
    .min(1, "A dosage form is required.")
    .max(120, "Keep the dosage form under 120 characters."),
  packing: z
    .string()
    .trim()
    .min(1, "A pack format is required.")
    .max(160, "Keep the pack format under 160 characters."),

  productCode: optionalText(60),
  strength: optionalText(120),

  /**
   * Left blank unless the client has classified it. Blank falls back to the
   * stricter prescription disclaimer on the public page, never the looser one.
   */
  prescriptionType: z
    .enum(["", "rx", "otc"])
    .transform((v) => (v === "" ? undefined : v))
    .optional(),

  shortDescription: optionalText(300),
  introduction: optionalText(8000),
  uses: optionalText(8000),
  howItWorks: optionalText(8000),
  dosage: optionalText(8000),
  sideEffects: optionalText(8000),
  precautions: optionalText(8000),
  storage: optionalText(2000),

  indications: linesToArray(40),
  benefits: linesToArray(40),

  /** At least one range, because the breadcrumb and canonical URL need one. */
  rangeIds: z
    .array(z.string().regex(ID_PATTERN, "That is not a valid range."))
    .min(1, "Pick at least one therapeutic range."),

  /**
   * Which of `rangeIds` drives the breadcrumb and canonical URL.
   *
   * An unmade choice arrives as "", which fails the pattern — so the pattern's
   * message is what the operator actually reads, and it says "pick one" rather
   * than describing the format.
   */
  primaryRangeId: z.string().regex(ID_PATTERN, "Pick a primary range."),

  imageUrl: optionalText(500),
  imageAlt: optionalText(300),

  isFeatured: z.coerce.boolean().default(false),
  isNew: z.coerce.boolean().default(false),
  isPublished: z.coerce.boolean().default(true),
  sortOrder: sortOrderField(),
});

export type ProductInput = z.output<typeof productSchema>;

/** The primary range has to be one of the selected ranges. */
export const productSchemaWithRefinements = productSchema.refine(
  (v) => v.rangeIds.includes(v.primaryRangeId),
  { message: "The primary range must be one of the selected ranges.", path: ["primaryRangeId"] },
);
