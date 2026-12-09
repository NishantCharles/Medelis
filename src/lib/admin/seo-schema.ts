import { z } from "zod";
import { optionalText, optionalUrl } from "./form-schema";
import {
  ROBOTS_DIRECTIVES,
  SEO_ENTITY_TYPES,
  isSeoEntityType,
  type SeoEntityType,
} from "@/lib/seo";

/**
 * The one definition of a valid SEO override, shared by `SeoForm` and the
 * server action.
 *
 * The tenth module, and the fourth that is not CRUD. Enquiries has records the
 * panel cannot create; Contact details has one record that always exists;
 * Pages has five. This has **one row per record that already exists somewhere
 * else** — a product, a range, an article or a policy page — so there is no
 * create, no delete of a record, no publish gate and no slug. What an operator
 * owns here is five fields that sit on top of a record they cannot reach from
 * this screen.
 *
 * Every field is optional, and that is the module's defining rule rather than
 * laxity: an absent field falls back to the tag the page derives today, so
 * clearing one box gives that one tag its old value back. A form that made
 * them required would force an operator rewriting a title to restate a
 * description that was already correct — and a restated description is a
 * second copy of it, drifting from the first the next time the record changes.
 */

export { flattenIssues, ID_PATTERN, slugify, type FieldErrors } from "./form-schema";
export {
  ROBOTS_DIRECTIVES,
  SEO_ENTITY_TYPES,
  isRobotsDirective,
  isSeoEntityType,
  renderedTitle,
  type RobotsDirective,
  type SeoEntityType,
} from "@/lib/seo";

/** What each entity type is called on screen. */
export const ENTITY_TYPE_LABELS: Record<SeoEntityType, string> = {
  product: "Product",
  range: "Therapeutic range",
  insight: "Insight",
  page: "Static page",
};

/** The module each record is actually edited in, for the "edit the record" link. */
export const ENTITY_TYPE_MODULE: Record<SeoEntityType, string> = {
  product: "/admin/products",
  range: "/admin/ranges",
  insight: "/admin/insights",
  page: "/admin/pages",
};

/**
 * The record's own edit form, not its module's list. `entityId` is the
 * record's primary key in all four tables, and every one of those modules
 * addresses its form as `<module>/<id>/edit`.
 */
export function entityEditHref(entityType: SeoEntityType, entityId: string): string {
  return `${ENTITY_TYPE_MODULE[entityType]}/${entityId}/edit`;
}

/**
 * Where a result listing truncates, and the band a description wants to be in.
 *
 * **Advisory, not enforced.** The schema's limits are the column's; these drive
 * the counter under each field and the "needs attention" filter on the list.
 * Refusing a 64-character title would be the panel overruling an operator on a
 * question of judgement — search engines truncate by pixel width, not by
 * character count, and a short brand name buys a few more. Saying so and
 * letting them decide is the honest version.
 *
 * `SEO_DESCRIPTION_IDEAL_MAX` is 155 because that is what `toDescription()`
 * clamps a derived description to; a different number here would have the
 * panel flagging the site's own defaults.
 */
export const SEO_TITLE_IDEAL_MAX = 60;
export const SEO_DESCRIPTION_IDEAL_MIN = 70;
export const SEO_DESCRIPTION_IDEAL_MAX = 155;

/** The column widths on `seo_meta`. A save past one of these is a truncation. */
export const MAX_META_TITLE = 300;
export const MAX_META_DESCRIPTION = 500;
export const MAX_URL = 500;

export function parseEntityType(value: unknown): SeoEntityType | undefined {
  return isSeoEntityType(value) ? value : undefined;
}

/** The type filter on the list, as a URL parameter. */
export const ENTITY_TYPE_OPTIONS = SEO_ENTITY_TYPES.map((type) => ({
  value: type,
  label: ENTITY_TYPE_LABELS[type],
}));

export const seoSchema = z.object({
  /**
   * The `<title>` and the blue line of a search result.
   *
   * Empty means "use the derived title", which is the state every record is in
   * today. A minimum exists only to catch the save nobody meant — a two-
   * character title is a stray keystroke, not an editorial decision — and it
   * applies to a *typed* value, never to an empty box.
   */
  metaTitle: z
    .string()
    .trim()
    .max(MAX_META_TITLE, `Keep the title under ${MAX_META_TITLE} characters.`)
    .refine((value) => value === "" || value.length >= 5, {
      message:
        "A title that short is almost certainly a slip. Write the full title, or clear the box to go back to the one this page works out for itself.",
    })
    .transform((value) => (value === "" ? undefined : value))
    .optional(),

  /**
   * The grey paragraph under the title in a result.
   *
   * Same rule: empty is a finished state and means the derived description
   * stands. The minimum is higher than the title's because a 20-character
   * description is not a sentence.
   */
  metaDescription: z
    .string()
    .trim()
    .max(MAX_META_DESCRIPTION, `Keep the description under ${MAX_META_DESCRIPTION} characters.`)
    .refine((value) => value === "" || value.length >= 20, {
      message:
        "Write a full sentence, or clear the box to go back to the description this page works out for itself.",
    })
    .transform((value) => (value === "" ? undefined : value))
    .optional(),

  /**
   * The share card image. A bare `/uploads/seo/...` path from `ImageField`,
   * not a typed address — so `optionalText`, and the upload route is what
   * validates the file.
   */
  ogImageUrl: optionalText(MAX_URL),

  /**
   * The canonical address, when this page should credit another one.
   *
   * `optionalUrl()` rather than a free string, for the reason it exists: this
   * value is rendered into a `<link rel="canonical" href>` and `javascript:`
   * in an `href` executes. It also refuses a bare domain rather than guessing
   * a scheme — and here that matters twice over, because a canonical that does
   * not resolve is not a dead link an operator can see, it is a page quietly
   * dropping out of an index.
   */
  canonicalUrl: optionalUrl(MAX_URL),

  /**
   * Whether search engines may index and follow this page.
   *
   * A closed list, because the value becomes a `robots` meta tag where a typo
   * is silent: "no-index" for "noindex" is a page that stays indexed while
   * this panel says it does not. Empty means the site-wide rule stands.
   */
  robotsDirective: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || (ROBOTS_DIRECTIVES as readonly string[]).includes(value),
      { message: "Pick one of the listed options." },
    )
    .transform((value) => (value === "" ? undefined : value))
    .optional(),
});

export type SeoInput = z.output<typeof seoSchema>;

/** How many of the five an override actually sets. Zero means it is not one. */
export function countSetFields(input: {
  metaTitle?: string | null;
  metaDescription?: string | null;
  ogImageUrl?: string | null;
  canonicalUrl?: string | null;
  robotsDirective?: string | null;
}): number {
  return [
    input.metaTitle,
    input.metaDescription,
    input.ogImageUrl,
    input.canonicalUrl,
    input.robotsDirective,
  ].filter((value) => typeof value === "string" && value.trim() !== "").length;
}
