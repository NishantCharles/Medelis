import { z } from "zod";
import { optionalText, SLUG_PATTERN, sortOrderField } from "./form-schema";

/**
 * The one definition of a valid therapeutic range, shared by `RangeForm` and
 * the server action.
 *
 * A range is thinner than a product but riskier: its slug is a **root-level**
 * URL segment, it is linked from the header and footer of every page, and it
 * is the thing a product's breadcrumb points at. The extra rules here are all
 * about that.
 */

export {
  flattenIssues,
  ID_PATTERN,
  SLUG_PATTERN,
  slugify,
  type FieldErrors,
} from "./form-schema";

/**
 * The icons a range badge can carry.
 *
 * A closed list, not free text: the public site renders these by name through
 * a chain of equality checks (`RangeGrid`, and `RangeIcon` on the range page),
 * so a name outside the set draws an empty circle with nothing in it and no
 * error anywhere. These seven are the ones **both** components know — an icon
 * only one of them handles would appear on the range page and vanish from the
 * homepage grid.
 */
export const RANGE_ICONS = [
  { value: "heart", label: "Heart — cardiovascular" },
  { value: "activity", label: "Pulse trace — vitals, metabolic" },
  { value: "brain", label: "Brain — neurological" },
  { value: "bone", label: "Bone — musculoskeletal" },
  { value: "pill", label: "Capsule — general oral" },
  { value: "droplet", label: "Droplet — blood, lipids" },
  { value: "plus-square", label: "Cross — general medicine" },
] as const;

/**
 * Category cards render only on the range page, through `RangeIcon`, so they
 * can use the three extra glyphs that component knows and the homepage grid
 * does not.
 */
export const CATEGORY_ICONS = [
  ...RANGE_ICONS,
  { value: "box", label: "Carton — packs, combinations" },
  { value: "zap", label: "Bolt — fast acting" },
  { value: "shield-check", label: "Shield — protective, preventive" },
] as const;

const RANGE_ICON_VALUES = RANGE_ICONS.map((icon) => icon.value);
const CATEGORY_ICON_VALUES = CATEGORY_ICONS.map((icon) => icon.value);

/**
 * Slugs a range may not take.
 *
 * A range page lives at `/<slug>` — the root dynamic segment — and Next
 * resolves a static route in preference to a dynamic one. So a range slugged
 * `products` does not collide loudly: it renders the catalogue index instead,
 * forever, with nothing logged. The range would exist, be published, be
 * counted on the dashboard, be linked from the nav, and lead somewhere else.
 *
 * Kept in step with the folders in `src/app/(public)/`, plus the two generated
 * files and the two directories `public/` serves from.
 */
export const RESERVED_SLUGS = new Set([
  "about",
  "admin",
  "api",
  "brand",
  "contact",
  "disclaimer",
  "faq",
  "franchise",
  "images",
  "insights",
  "privacy-policy",
  "products",
  "return-policy",
  "robots",
  "shipping-policy",
  "sitemap",
  "terms-and-conditions",
  "uploads",
  "why-us",
]);

/**
 * One "What's in this range" card.
 *
 * Unlike a product's indications, these carry four fields per row, so they
 * cannot be a one-per-line textarea — `CategoryRows` is a real row editor and
 * this is the shape it submits.
 */
export const rangeCategorySchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, "Give the card a label, or remove the row.")
    .max(160, "Keep the label under 160 characters."),
  note: optionalText(300),
  molecules: optionalText(400),
  iconName: z
    .string()
    .trim()
    .refine((v) => v === "" || CATEGORY_ICON_VALUES.includes(v as (typeof CATEGORY_ICON_VALUES)[number]), {
      message: "Pick an icon from the list.",
    })
    .transform((v) => (v === "" ? undefined : v))
    .optional(),
});

export type RangeCategoryInput = z.output<typeof rangeCategorySchema>;

export const rangeSchema = z.object({
  /**
   * The root-level URL segment: `/cardiology`, not `/ranges/cardiology`.
   *
   * Shorter than a product slug because it is the whole path, and checked
   * against `RESERVED_SLUGS` because a clash with a static route is silent.
   */
  slug: z
    .string()
    .trim()
    .min(2, "A slug is required.")
    .max(120, "Keep the slug under 120 characters.")
    .regex(SLUG_PATTERN, "Lowercase letters, numbers and single hyphens only.")
    .refine((v) => !RESERVED_SLUGS.has(v), {
      message: "That address already belongs to another page on the site. Choose another.",
    }),

  title: z
    .string()
    .trim()
    .min(2, "A title is required.")
    .max(160, "Keep the title under 160 characters."),

  /**
   * The badge form — "Cardiology" where the title is "Cardiology Range".
   * Falls back to the title, so leaving it blank is a valid choice rather than
   * an omission.
   */
  shortTitle: optionalText(120),

  /** Card copy and the page's meta description. Required: both need one. */
  description: z
    .string()
    .trim()
    .min(10, "Write a sentence describing the range. It is used on the card and in search results.")
    .max(400, "Keep the description under 400 characters."),

  longDescription: optionalText(8000),

  iconName: z
    .string()
    .trim()
    .refine((v) => v === "" || RANGE_ICON_VALUES.includes(v as (typeof RANGE_ICON_VALUES)[number]), {
      message: "Pick an icon from the list.",
    })
    .transform((v) => (v === "" ? undefined : v))
    .optional(),

  imageUrl: optionalText(500),

  sortOrder: sortOrderField(),
  isPublished: z.coerce.boolean().default(true),

  // Six cards is what the grid holds at three columns without a ragged last
  // row; the cap is there to stop a paste going wrong, not to ration them.
  categories: z.array(rangeCategorySchema).max(12, "Up to 12 cards.").default([]),
});

export type RangeInput = z.output<typeof rangeSchema>;
