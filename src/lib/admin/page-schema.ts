import { z } from "zod";
import { optionalText } from "./form-schema";

/**
 * The one definition of a valid static page, shared by `PageForm` and the
 * server action.
 *
 * The eighth module, and the second whose record is not a thing an operator
 * creates. Contact details is one record that always exists; this is **five**
 * records that always exist — one per route under `src/app/(public)/` — so the
 * schema has no `slug` field at all. The address is not the operator's to
 * change: it is a folder in the repo, it is linked from the footer of every
 * page, and it is a fixed entry in `sitemap.ts`. A form that let it be typed
 * would let a legal page be moved out from under five footer links and a
 * search engine's index, silently, with a 200 on the way out.
 *
 * `isPublished` is absent for the same reason. Nothing in the chrome hides
 * itself when a policy page is missing — the footer renders all five links
 * unconditionally — so "unpublished" here is not a draft state, it is five dead
 * links on every page of the site. That is the Contact details rule ("nothing
 * in the chrome hides itself, so blanks are refused") applied to a whole
 * record rather than a field.
 *
 * What is left is what the client actually owns: the title, the lead
 * paragraph, and the sections.
 */

export { flattenIssues, ID_PATTERN, slugify, type FieldErrors } from "./form-schema";
export { parseProse, sectionKeyFor } from "@/lib/content/prose";
export type { ProseBlock, ProseSpan, ProseToken } from "@/lib/content/prose";

/**
 * Longest a section body may be. `body` is `TEXT`, so the column takes far
 * more — this is an editorial limit. The longest section shipped is under
 * 1,200 characters; 8,000 is room to grow into without being room to paste a
 * whole second document into one heading.
 */
export const MAX_SECTION_BODY = 8000;

/** Most sections on a page today is fourteen, on the shipping policy. */
export const MAX_SECTIONS = 40;

export const pageSectionSchema = z.object({
  /**
   * Required, and it is the `<h2>` — a section with no heading renders an
   * empty one, which is a defect no reader can explain and no test would see.
   */
  heading: z
    .string()
    .trim()
    .min(2, "Give this section a heading — it is the line a reader scans for.")
    .max(300, "Keep the heading under 300 characters."),

  /**
   * Required too. A heading with nothing under it is the same empty promise as
   * an FAQ question that opens onto nothing.
   */
  body: z
    .string()
    .trim()
    .min(2, "Write the text for this section, or remove the section.")
    .max(MAX_SECTION_BODY, `Keep this section under ${MAX_SECTION_BODY} characters.`),
});

export const pageSchema = z.object({
  /**
   * The `<h1>`, the breadcrumb's last crumb and the browser tab.
   *
   * Required rather than optional-with-a-fallback: the fallback would have to
   * be the slug, and "return-policy" is not a heading.
   */
  title: z
    .string()
    .trim()
    .min(3, "The page needs a title — it is the heading and the browser tab.")
    .max(300, "Keep the title under 300 characters."),

  /** The lead paragraph. Two of the five have none, and that is finished. */
  intro: optionalText(4000),

  /**
   * At least one. A page with a title, a date and nothing else is not a
   * published document — and unlike every other module here, there is no
   * "unpublished" state to leave it in while it is being written.
   */
  sections: z
    .array(pageSectionSchema)
    .min(1, "A page needs at least one section. Add one before saving.")
    .max(MAX_SECTIONS, `Up to ${MAX_SECTIONS} sections.`),
});

export type PageInput = z.output<typeof pageSchema>;
export type PageSectionInput = z.output<typeof pageSectionSchema>;
